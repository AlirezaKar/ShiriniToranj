@echo off
setlocal EnableExtensions
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"

set "PY=%ROOT%\.venv\Scripts\python.exe"

if not exist "%PY%" (
  echo ERROR: Virtualenv not found at .venv\Scripts\python.exe
  echo Run from repo root:
  echo   python -m venv .venv
  echo   .venv\Scripts\python.exe -m pip install -r backend\requirements.txt
  pause
  exit /b 1
)

"%PY%" -c "import sys; print(sys.executable)" >nul 2>&1
if errorlevel 1 (
  echo ERROR: .venv Python is broken ^(project was moved?^).
  echo Recreate the virtualenv:
  echo   rmdir /s /q .venv
  echo   python -m venv .venv
  echo   .venv\Scripts\python.exe -m pip install -r backend\requirements.txt
  pause
  exit /b 1
)

echo.
echo   Sweats dev stack with Caddy proxy
echo   Site (Caddy)                 http://127.0.0.1:8080/
echo   API upstream                 http://127.0.0.1:8000/
echo   Next upstream                http://127.0.0.1:3000/
echo.

"%PY%" -c "import requests" >nul 2>&1
if errorlevel 1 (
  echo Installing missing Python dependencies into .venv ...
  "%PY%" -m pip install -r "%ROOT%\backend\requirements.txt"
  if errorlevel 1 (
    echo ERROR: pip install failed.
    pause
    exit /b 1
  )
)

where docker >nul 2>&1
if not errorlevel 1 (
  echo Starting Redis via Docker Compose...
  docker compose -f "%ROOT%\docker-compose.yml" up -d redis
)

set "CADDY_CMD="
where caddy >nul 2>&1
if not errorlevel 1 (
  set "CADDY_CMD=caddy"
) else if exist "%ROOT%\deploy\caddy\caddy.exe" (
  set "CADDY_CMD=%ROOT%\deploy\caddy\caddy.exe"
) else (
  call "%ROOT%\scripts\install-caddy.cmd"
  if errorlevel 1 (
    pause
    exit /b 1
  )
  if exist "%ROOT%\deploy\caddy\caddy.exe" (
    set "CADDY_CMD=%ROOT%\deploy\caddy\caddy.exe"
  ) else (
    set "CADDY_CMD=caddy"
  )
)

set "FRONTEND_URL=http://localhost:8080"
set "NEXT_PUBLIC_API_URL=http://localhost:8080"
set "NEXT_PUBLIC_SITE_URL=http://localhost:8080"
set "API_URL_INTERNAL=http://127.0.0.1:8000"

start "Ecommerce API (8000)" cmd /k call "%ROOT%\scripts\start-backend-dev.cmd" http://localhost:8080
start "Ecommerce SPA (3000)" cmd /k call "%ROOT%\scripts\start-frontend-dev.cmd"
timeout /t 3 /nobreak >nul
start "Caddy proxy (8080)" cmd /k ""%CADDY_CMD%" run --config "%ROOT%\deploy\caddy\Caddyfile.dev""

echo.
echo Dev stack started in separate windows.
echo.
echo If you see Turbopack errors or login keeps reloading:
echo   1. Close all dev terminal windows
echo   2. Run scripts\stop-dev.cmd
echo   3. Run start-all-dev-proxy.cmd again
echo.
echo If the Next window closes immediately, port 3000 may be in use — run stop-dev first.
echo.
pause
