param([string]$Environment = $env:BRICKLAB_ENV)
$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot
if (!$Environment) { $Environment = Join-Path $PSScriptRoot ".venv" }
$python = Join-Path $Environment "Scripts\python.exe"
if (!(Test-Path -LiteralPath $python)) {
    if (Get-Command py -ErrorAction SilentlyContinue) { py -3.12 -m venv $Environment }
    else { python -m venv $Environment }
    if ($LASTEXITCODE) { throw 'Pasang Python 3.12 64-bit.' }
}
& $python -m pip install --disable-pip-version-check -r requirements-dev.txt
if ($LASTEXITCODE) { throw 'Pemasangan gagal. Periksa koneksi dan versi Python.' }
& $python -m pip check
if ($LASTEXITCODE) { throw 'Periksa paket di environment.' }
& $python tools/verify_project.py
if ($LASTEXITCODE) { throw 'Periksa kelengkapan paket.' }
Write-Host 'Siap. Buka run_local.bat.'
