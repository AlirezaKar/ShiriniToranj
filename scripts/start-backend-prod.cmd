@echo off
setlocal EnableExtensions
set "ROOT=%~dp0.."
set "PY=%ROOT%\.venv\Scripts\python.exe"

cd /d "%ROOT%\backend" || (
  echo ERROR: Could not cd to backend: "%ROOT%\backend"
  pause
  exit /b 1
)

if not exist "%PY%" (
  echo ERROR: Virtualenv not found at "%PY%"
  pause
  exit /b 1
)

set "FRONTEND_URL=%~1"
if not defined FRONTEND_URL set "FRONTEND_URL=http://localhost:8080"
set "DJANGO_DEBUG=false"
set "DJANGO_USE_LOCMEM_CACHE=true"

echo.
echo   Django production mode (local)
echo   Directory: %CD%
echo   URL:       http://127.0.0.1:8000/
echo.

echo Collecting static files...
"%PY%" manage.py collectstatic --noinput
if errorlevel 1 (
  echo ERROR: collectstatic failed.
  pause
  exit /b 1
)

echo.
echo NOTE: Gunicorn is for Linux VPS. Using runserver locally with DEBUG=false.
echo.

"%PY%" manage.py runserver 8000 --noreload
if errorlevel 1 pause
endlocal
