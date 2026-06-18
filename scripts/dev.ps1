$ErrorActionPreference = "Stop";

$Root = Resolve-Path (Join-Path $PSScriptRoot "..");
$Services = New-Object System.Collections.Generic.List[object];

function Ensure-WindowsServiceRunning {
  param([string] $Name)

  $Service = Get-Service -Name $Name -ErrorAction SilentlyContinue;
  if (-not $Service) {
    Write-Host "Windows service '$Name' was not found. Skipping.";
    return;
  }

  if ($Service.Status -eq "Running") {
    Write-Host "Windows service '$Name' is already running.";
    return;
  }

  Write-Host "Starting Windows service '$Name'...";
  try {
    Start-Process `
      -FilePath "cmd.exe" `
      -ArgumentList @("/c", "net start $Name") `
      -Verb RunAs `
      -PassThru `
      -Wait `
      -WindowStyle Hidden;

    $Service.WaitForStatus("Running", "00:00:30");
    Write-Host "Windows service '$Name' is running.";
  }
  catch {
    Write-Host "Failed to start Windows service '$Name'.";
    Write-Host "Try running this terminal as Administrator, or start it manually with:";
    Write-Host "  net start $Name";
    throw;
  }
}

function Get-CommandSource {
  param([string[]] $Names)

  foreach ($Name in $Names) {
    $Command = Get-Command $Name -ErrorAction SilentlyContinue;
    if ($Command) {
      return $Command.Source;
    }
  }

  return $null;
}

function Add-Service {
  param(
    [string] $Name,
    [string] $Workdir,
    [string] $Command,
    [string[]] $Arguments,
    [string[]] $Urls = @()
  )

  $Services.Add([pscustomobject]@{
    Name = $Name;
    Workdir = $Workdir;
    Command = $Command;
    Arguments = $Arguments;
    Urls = $Urls;
  });
}

function Receive-ServiceJob {
  param([object] $Job)

  $ReceiveErrors = @();
  Receive-Job $Job -ErrorAction SilentlyContinue -ErrorVariable ReceiveErrors | ForEach-Object {
    Write-Host "[$($Job.Name)] $_";
  }

  foreach ($ReceiveError in $ReceiveErrors) {
    Write-Host "[$($Job.Name)] $($ReceiveError.Exception.Message)";
  }
}

Ensure-WindowsServiceRunning -Name "MySQL80";

$Yarn = Get-CommandSource @("yarn.cmd", "yarn");
if ((Test-Path (Join-Path $Root "frontend/package.json")) -and $Yarn) {
  Add-Service `
    -Name "frontend" `
    -Workdir $Root `
    -Command $Yarn `
    -Arguments @("--cwd", "frontend", "dev") `
    -Urls @("http://localhost:5173/");
}

$Go = Get-CommandSource @("go.exe", "go");
if ((Test-Path (Join-Path $Root "backend/go.mod")) -and $Go) {
  Add-Service `
    -Name "backend" `
    -Workdir (Join-Path $Root "backend") `
    -Command $Go `
    -Arguments @("run", "./cmd/server") `
    -Urls @("http://localhost:8080/");
}

$Docker = Get-CommandSource @("docker.exe", "docker");
$ComposeFile = @(
  "docker-compose.yml",
  "docker-compose.yaml",
  "compose.yml",
  "compose.yaml"
) | ForEach-Object {
  Join-Path $Root $_
} | Where-Object {
  Test-Path $_
} | Select-Object -First 1;

if ($ComposeFile -and $Docker) {
  Add-Service `
    -Name "sql" `
    -Workdir $Root `
    -Command $Docker `
    -Arguments @("compose", "-f", $ComposeFile, "up");
}

if ($Services.Count -eq 0) {
  Write-Host "No runnable services found.";
  Write-Host "Expected frontend/package.json, backend/go.mod, or a compose file.";
  exit 1;
}

Write-Host "Starting services:";
foreach ($Service in $Services) {
  Write-Host " - $($Service.Name)";
}

$ServicesWithUrls = $Services | Where-Object { $_.Urls.Count -gt 0 };
if ($ServicesWithUrls) {
  Write-Host "";
  Write-Host "Links:";
  foreach ($Service in $ServicesWithUrls) {
    foreach ($Url in $Service.Urls) {
      Write-Host " - $($Service.Name): $Url";
    }
  }
}

Write-Host "";
Write-Host "Press Ctrl+C to stop all managed services.";
Write-Host "";

$Jobs = @();

try {
  foreach ($Service in $Services) {
    $Jobs += Start-Job -Name $Service.Name -ScriptBlock {
      param(
        [string] $Workdir,
        [string] $Command,
        [string[]] $Arguments
      )

      Set-Location $Workdir;

      if (Test-Path (Join-Path $Workdir "go.mod")) {
        $env:GOCACHE = Join-Path $Workdir ".gocache";
        $env:GOMODCACHE = Join-Path $Workdir ".gomodcache";
      }

      & $Command @Arguments;

      if ($null -ne $LASTEXITCODE -and $LASTEXITCODE -ne 0) {
        exit $LASTEXITCODE;
      }
    } -ArgumentList $Service.Workdir, $Service.Command, $Service.Arguments;
  }

  while ($true) {
    foreach ($Job in $Jobs) {
      Receive-ServiceJob $Job;
    }

    $RunningJobs = $Jobs | Where-Object { $_.State -eq "Running" };
    if (-not $RunningJobs) {
      break;
    }

    Start-Sleep -Milliseconds 500;
  }
}
finally {
  foreach ($Job in $Jobs) {
    Receive-ServiceJob $Job;

    if ($Job.State -eq "Running") {
      Stop-Job $Job;
    }

    Remove-Job $Job -Force;
  }
}
