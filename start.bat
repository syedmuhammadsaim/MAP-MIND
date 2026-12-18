@echo off
setlocal EnableExtensions
title MAP-MIND Launcher
cd /d "%~dp0"

set "API_URL=http://localhost:5080/api/health"
set "APP_URL=http://127.0.0.1:4173/"
set "API_DLL=server\bin\Debug\net10.0\MapMind.Api.dll"

where dotnet >nul 2>&1
if errorlevel 1 (
  echo [ERROR] .NET SDK was not found. Install .NET 10 and try again.
  pause
  exit /b 1
)

where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js was not found. Install Node.js and try again.
  pause
  exit /b 1
)

if not exist "client\node_modules" (
  echo Installing client packages. This is only needed once...
  pushd client
  call npm install
  if errorlevel 1 (
    popd
    echo [ERROR] npm install failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
  popd
)

if not exist "client\dist\index.html" (
  echo Building the client. This is only needed once...
  pushd client
  call npm run build
  if errorlevel 1 (
    popd
    echo [ERROR] Client build failed. Check the error above and try again.
    pause
    exit /b 1
  )
  popd
)

echo Starting MAP-MIND...

rem Start the API only when it is not already responding.
curl.exe -s -m 1 "%API_URL%" >nul 2>&1
if errorlevel 1 (
  echo   Starting the API on port 5080...
  if exist "%API_DLL%" (
    start "MAP-MIND API" /min /d "%~dp0server" cmd /c "dotnet bin\Debug\net10.0\MapMind.Api.dll --urls http://localhost:5080 > server.log 2>&1"
  ) else (
    start "MAP-MIND API" /min /d "%~dp0server" cmd /c "dotnet run --project MapMind.Api.csproj --launch-profile http > server.log 2>&1"
  )
) else (
  echo   API is already running.
)

rem Start the client only when port 4173 is not already responding.
curl.exe -s -m 1 -o nul "%APP_URL%" >nul 2>&1
if errorlevel 1 (
  echo   Starting the client on port 4173...
  start "MAP-MIND Client" /min /d "%~dp0client" cmd /c "node node_modules\vite\bin\vite.js preview --host 127.0.0.1 > client.log 2>&1"
) else (
  echo   Client is already running.
)

rem Check quickly until the client responds, so Chrome opens without a fixed delay.
set /a TRIES=0
:wait_client
curl.exe -s -m 1 -o nul "%APP_URL%" >nul 2>&1
if not errorlevel 1 goto open_app
set /a TRIES+=1
if %TRIES% GEQ 200 goto open_app
ping -n 1 127.0.0.1 >nul
goto wait_client

:open_app
set "CHROME=C:\Program Files\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"
if not exist "%CHROME%" set "CHROME=%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe"

if exist "%CHROME%" (
  start "" "%CHROME%" --new-window "%APP_URL%"
  echo MAP-MIND is opening in Chrome: %APP_URL%
) else (
  echo Chrome was not found. Opening in your default browser...
  start "" "%APP_URL%"
)

echo.
echo API log: server\server.log    Client log: client\client.log
endlocal
exit /b 0
