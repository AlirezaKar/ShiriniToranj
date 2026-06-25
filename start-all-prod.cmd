@echo off
setlocal EnableExtensions
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"

set "PY=%ROOT%\.venv\Scripts\python.exe"

if not exist "%PY%" (
  echo ERROR: Virtualenv not found at .venv\Scripts\python.exe
  pause
  exit /b 1
)

echo.
echo   Sweats PRODUCTION stack (no proxy)
echo   API                          http://127.0.0.1:8000/
echo   SPA                          http://127.0.0.1:3000/
echo.

echo Stopping any servers already using ports 3000/8000...
call "%ROOT%\scripts\stop-dev.cmd"
echo.

echo ==^> Building frontend...
call "%ROOT%\scripts\build-frontend.cmd" --site-url http://localhost:3000 --api-url http://127.0.0.1:8000
if errorlevel 1 exit /b 1

echo.
echo ==^> Starting production servers...
start "Ecommerce API prod (8000)" cmd /k call "%ROOT%\scripts\start-backend-prod.cmd" http://localhost:3000
start "Ecommerce SPA prod (3000)" cmd /k call "%ROOT%\scripts\start-frontend-prod.cmd" --port 3000 --site-url http://localhost:3000 --api-url http://127.0.0.1:8000

echo.
echo Production stack started. Open http://127.0.0.1:3000/
echo.
pause
endlocal
