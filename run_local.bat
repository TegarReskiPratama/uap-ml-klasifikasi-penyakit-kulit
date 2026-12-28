@echo off
setlocal
cd /d "%~dp0"
if not defined BRICKLAB_ENV set "BRICKLAB_ENV=%CD%\.venv"
if not exist "%BRICKLAB_ENV%\Scripts\python.exe" (
  powershell.exe -NoProfile -File "%CD%\setup_windows.ps1"
  if errorlevel 1 goto problem
)
set "BRICKLAB_LOCAL=1"
if not defined BRICKLAB_DEVICE set "BRICKLAB_DEVICE=auto"
if not defined BRICKLAB_PORT set "BRICKLAB_PORT=8590"
"%BRICKLAB_ENV%\Scripts\python.exe" -m streamlit run app.py --server.address 127.0.0.1 --server.port %BRICKLAB_PORT%
if not errorlevel 1 exit /b 0
:problem
echo Buka README.md untuk langkah instalasi manual.
pause
exit /b 1
