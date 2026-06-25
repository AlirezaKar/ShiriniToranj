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

set "NEXT_PUBLIC_API_URL=http://localhost:8080"
set "NEXT_PUBLIC_SITE_URL=http://localhost:8080"
set "API_URL_INTERNAL=http://127.0.0.1:8000"
set "NODE_ENV=production"

:parse_args
if "%~1"=="" goto args_done
if /i "%~1"=="--api-url" (
  set "NEXT_PUBLIC_API_URL=%~2"
  shift
  shift
  goto parse_args
)
if /i "%~1"=="--site-url" (
  set "NEXT_PUBLIC_SITE_URL=%~2"
  shift
  shift
  goto parse_args
)
shift
goto parse_args

:args_done

echo.
echo   Building Next.js for production
echo   Directory: %CD%
echo.

call npm run build
if errorlevel 1 (
  echo.
  echo ERROR: npm run build failed.
  pause
  exit /b 1
)

echo.
echo   Build complete.
endlocal
