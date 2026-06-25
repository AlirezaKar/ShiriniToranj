@echo off
setlocal
set "ROOT=%~dp0..\"

echo Stopping dev servers on ports 3000, 5173, 8000, 8080...

for %%P in (3000 5173 8000 8080) do (
  for /f "tokens=5" %%A in ('netstat -ano ^| findstr /R /C:":%%P .*LISTENING"') do (
    echo   Killing PID %%A on port %%P
    taskkill /F /PID %%A >nul 2>&1
  )
)

timeout /t 2 /nobreak >nul

if exist "%ROOT%frontend\.next" (
  echo Removing frontend\.next cache...
  rmdir /s /q "%ROOT%frontend\.next" 2>nul
)

echo Done. Restart with start-all-dev-proxy.cmd or start-all-prod-proxy.cmd
endlocal
