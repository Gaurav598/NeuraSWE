# Build the Docker sandbox image that NeuraSWE runs agent code inside.
$ErrorActionPreference = "Stop"
$RepoRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
Push-Location $RepoRoot
try {
    docker build -t neuraswe-sandbox:latest -f server/Dockerfile.sandbox server
    if ($LASTEXITCODE -ne 0) {
        throw "Sandbox image build failed with exit code $LASTEXITCODE"
    }
    Write-Host "Built neuraswe-sandbox:latest" -ForegroundColor Green
} finally {
    Pop-Location
}
