@echo off
setlocal EnableExtensions
set "ROOT=%~dp0.."
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"

set "CADDY_EXE=%ROOT%\deploy\caddy\caddy.exe"
set "CADDY_DIR=%ROOT%\deploy\caddy"

if exist "%CADDY_EXE%" (
  exit /b 0
)

where caddy >nul 2>&1
if not errorlevel 1 (
  exit /b 0
)

echo.
echo Caddy not found. Downloading portable binary to deploy\caddy\caddy.exe ...
echo.

set "CADDY_VERSION=2.9.1"
set "ZIP_URL=https://github.com/caddyserver/caddy/releases/download/v%CADDY_VERSION%/caddy_%CADDY_VERSION%_windows_amd64.zip"
set "ZIP_FILE=%TEMP%\caddy_%CADDY_VERSION%_windows_amd64.zip"
set "EXTRACT_DIR=%TEMP%\caddy_%CADDY_VERSION%_extract"

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ErrorActionPreference = 'Stop';" ^
  "if (Test-Path '%EXTRACT_DIR%') { Remove-Item '%EXTRACT_DIR%' -Recurse -Force };" ^
  "Invoke-WebRequest -Uri '%ZIP_URL%' -OutFile '%ZIP_FILE%';" ^
  "Expand-Archive -Path '%ZIP_FILE%' -DestinationPath '%EXTRACT_DIR%' -Force;" ^
  "Copy-Item '%EXTRACT_DIR%\caddy.exe' '%CADDY_EXE%' -Force;" ^
  "Remove-Item '%ZIP_FILE%' -Force;" ^
  "Remove-Item '%EXTRACT_DIR%' -Recurse -Force"

if not exist "%CADDY_EXE%" (
  echo ERROR: Caddy download failed.
  echo Install manually: winget install CaddyServer.Caddy
  exit /b 1
)

echo Caddy installed at %CADDY_EXE%
exit /b 0
