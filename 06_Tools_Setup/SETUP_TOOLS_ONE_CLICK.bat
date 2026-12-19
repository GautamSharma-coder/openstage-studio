@echo off
setlocal
title OpenStage - Full-Stack Tooling Setup (Lemo-Opuscar / TTS / HyperFrames)
cd /d "%~dp0"

echo.
echo ====================================================================
echo   OpenStage - Tooling Setup (Fonts / Lemo-Opuscar / TTS / HyperFrames)
echo ====================================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js 18+ (22.19+ recommended for HyperFrames) is required.
    echo         Install from https://nodejs.org/ or run:
    echo         winget install OpenJS.NodeJS.LTS
    echo.
    pause
    exit /b 1
)

node "%~dp0setup_tools.mjs" %*

echo.
pause
