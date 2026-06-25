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
  pause
  exit /b 1
)

echo.
echo   Sweats PRODUCTION stack with Caddy proxy
echo   Site (Caddy)                 http://127.0.0.1:8080/
echo   API upstream                 http://127.0.0.1:8000/
echo   Next upstream                http://127.0.0.1:3000/
echo.

echo Stopping any servers already using ports 3000/8000/8080...
call "%ROOT%\scripts\stop-dev.cmd"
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

echo ==^> Building frontend (this may take a minute)...
call "%ROOT%\scripts\build-frontend.cmd"
if errorlevel 1 exit /b 1

echo.
echo ==^> Starting production servers...
start "Ecommerce API prod (8000)" cmd /k call "%ROOT%\scripts\start-backend-prod.cmd" http://localhost:8080
start "Ecommerce SPA prod (3000)" cmd /k call "%ROOT%\scripts\start-frontend-prod.cmd"
timeout /t 5 /nobreak >nul
start "Caddy proxy (8080)" cmd /k ""%CADDY_CMD%" run --config "%ROOT%\deploy\caddy\Caddyfile.dev""

echo.
echo Production stack started in separate windows.
echo Open http://127.0.0.1:8080/
echo.
echo To stop: close each window, or run scripts\stop-dev.cmd
echo To rebuild after code changes: run this script again.
echo.
pause
endlocal
