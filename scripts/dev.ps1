$ErrorActionPreference = "Stop";

$Root = Resolve-Path (Join-Path $PSScriptRoot "..");
$Services = New-Object System.Collections.Generic.List[object];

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
    [string[]] $Arguments
  )

  $Services.Add([pscustomobject]@{
    Name = $Name;
    Workdir = $Workdir;
    Command = $Command;
    Arguments = $Arguments;
  });
}

$Yarn = Get-CommandSource @("yarn.cmd", "yarn");
if ((Test-Path (Join-Path $Root "frontend/package.json")) -and $Yarn) {
  Add-Service `
    -Name "frontend" `
    -Workdir $Root `
    -Command $Yarn `
    -Arguments @("--cwd", "frontend", "dev");
}

$Go = Get-CommandSource @("go.exe", "go");
if ((Test-Path (Join-Path $Root "backend/go.mod")) -and $Go) {
  Add-Service `
    -Name "backend" `
    -Workdir (Join-Path $Root "backend") `
    -Command $Go `
    -Arguments @("run", "./cmd/server");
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
      & $Command @Arguments;

      if ($null -ne $LASTEXITCODE -and $LASTEXITCODE -ne 0) {
        exit $LASTEXITCODE;
      }
    } -ArgumentList $Service.Workdir, $Service.Command, $Service.Arguments;
  }

  while ($true) {
    foreach ($Job in $Jobs) {
      Receive-Job $Job | ForEach-Object {
        Write-Host "[$($Job.Name)] $_";
      }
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
    Receive-Job $Job | ForEach-Object {
      Write-Host "[$($Job.Name)] $_";
    }

    if ($Job.State -eq "Running") {
      Stop-Job $Job;
    }

    Remove-Job $Job -Force;
  }
}
