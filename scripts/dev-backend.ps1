$ErrorActionPreference = "Stop";

$Root = Resolve-Path (Join-Path $PSScriptRoot "..");
$Backend = Join-Path $Root "backend";

if (-not (Test-Path (Join-Path $Backend "go.mod"))) {
  Write-Host "backend/go.mod not found.";
  exit 1;
}

$env:GOCACHE = Join-Path $Backend ".gocache";
$env:GOMODCACHE = Join-Path $Backend ".gomodcache";

Set-Location $Backend;
go run ./cmd/server;
