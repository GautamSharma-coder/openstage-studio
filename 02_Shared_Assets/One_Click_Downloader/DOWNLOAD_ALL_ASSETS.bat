@echo off
setlocal
title OpenStage - One-Click Open-Source Asset Downloader
cd /d "%~dp0"

echo.
echo ==============================================================
echo   OpenStage - One-Click Asset Downloader
echo ==============================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js 18+ is required but was not found in PATH.
    echo Install it from: https://nodejs.org/
    echo Or run: winget install OpenJS.NodeJS.LTS
    echo.
    pause
    exit /b 1
)

where ffmpeg >nul 2>nul
if errorlevel 1 (
    echo [INFO] FFmpeg was not found. All online packs will still download!
    echo        To also render 1080p motion overlays ^& 32 synth WAV SFX:
    echo        winget install Gyan.FFmpeg
    echo.
)

node "%~dp0download_all_assets.mjs" %*

echo.
pause
