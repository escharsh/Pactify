@echo off
setlocal
title Pactify Launcher

set "ROOT_DIR=%~dp0"
set "APP_DIR=%ROOT_DIR%app"
set "SERVER_DIR=%APP_DIR%\server"

echo ========================================
echo    Starting Pactify
echo ========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js from https://nodejs.org/ and try again.
    pause
    exit /b 1
)

if not exist "%APP_DIR%\package.json" (
    echo [ERROR] Could not find "%APP_DIR%\package.json".
    pause
    exit /b 1
)

if not exist "%SERVER_DIR%\node_modules" (
    echo [1/4] Installing backend dependencies...
    pushd "%SERVER_DIR%"
    call npm install
    if errorlevel 1 (
        popd
        echo [ERROR] Failed to install backend dependencies.
        pause
        exit /b 1
    )
    popd
)

if not exist "%APP_DIR%\node_modules" (
    echo [2/4] Installing frontend dependencies...
    pushd "%APP_DIR%"
    call npm install
    if errorlevel 1 (
        popd
        echo [ERROR] Failed to install frontend dependencies.
        pause
        exit /b 1
    )
    popd
)

if not exist "%SERVER_DIR%\.env" (
    if exist "%SERVER_DIR%\.env.example" (
        copy /Y "%SERVER_DIR%\.env.example" "%SERVER_DIR%\.env" >nul
        echo [INFO] Created app\server\.env from .env.example.
        echo [INFO] Add your GEMINI_API_KEY in app\server\.env to enable AI generation.
    )
)

echo [3/4] Starting backend server on http://localhost:5000 ...
netstat -ano | findstr ":5000 " | findstr "LISTENING" >nul
if errorlevel 1 (
    start "Pactify Backend" /D "%SERVER_DIR%" cmd /k npm start
) else (
    echo [INFO] Backend server is already running on port 5000.
)

echo [4/4] Starting frontend dev server on http://localhost:5173 ...
netstat -ano | findstr ":5173 " | findstr "LISTENING" >nul
if errorlevel 1 (
    start "Pactify Frontend" /D "%APP_DIR%" cmd /k npm run dev
) else (
    echo [INFO] Frontend dev server is already running on port 5173.
)

echo.
echo Waiting for Pactify to become ready...
powershell -NoProfile -Command "$ready = $false; for ($i = 0; $i -lt 30; $i++) { try { $r = Invoke-WebRequest -Uri 'http://localhost:5173' -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -ge 200) { $ready = $true; break } } catch {}; Start-Sleep -Milliseconds 500 }; if ($ready) { exit 0 } else { exit 1 }"

start "" "http://localhost:5173"

echo.
echo Pactify is running at http://localhost:5173
echo Backend API is at     http://localhost:5000
echo.
echo To stop Pactify, close the "Pactify Backend" and "Pactify Frontend" windows.
timeout /t 4 >nul
exit /b 0
