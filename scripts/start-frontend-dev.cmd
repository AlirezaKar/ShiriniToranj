@echo off
setlocal EnableExtensions
set "ROOT=%~dp0.."
cd /d "%ROOT%\frontend" || (
  echo ERROR: Could not cd to frontend: "%ROOT%\frontend"
  pause
  exit /b 1
)

if not exist package.json (
  echo ERROR: package.json not found in "%CD%"
  pause
  exit /b 1
)

set "API_URL_INTERNAL=http://127.0.0.1:8000"
set "NEXT_PUBLIC_API_URL=http://localhost:8080"
set "NEXT_PUBLIC_SITE_URL=http://localhost:8080"
set "DEV_PORT=3000"

:parse_args
if "%~1"=="" goto args_done
if /i "%~1"=="--clean" (
  if exist .next (
    echo Clearing .next cache...
    rmdir /s /q .next 2>nul
  )
  shift
  goto parse_args
)
if /i "%~1"=="--port" (
  set "DEV_PORT=%~2"
  shift
  shift
  goto parse_args
)
shift
goto parse_args

:args_done
if "%DEV_PORT%"=="5173" (
  set "NEXT_PUBLIC_API_URL=http://localhost:5173"
  set "NEXT_PUBLIC_SITE_URL=http://localhost:5173"
)

echo.
echo   Next.js dev server (webpack)
echo   Directory: %CD%
echo   URL:       http://127.0.0.1:%DEV_PORT%/
echo.

call npm run dev -- -p %DEV_PORT%
if errorlevel 1 (
  echo.
  echo ERROR: npm run dev failed. Is port %DEV_PORT% already in use?
  echo Run scripts\stop-dev.cmd then try again.
  pause
)
endlocal
