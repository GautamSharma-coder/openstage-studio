@echo off
setlocal
title Create New Video Episode
cd /d "%~dp0"

echo.
echo === Create a New Episode from Video_Project_Template ===
echo.
set /p "EP_ID=Episode ID (e.g. EP001): "
if "%EP_ID%"=="" set "EP_ID=EP001"

set /p "EP_SLUG=Short title with underscores (e.g. How_Docker_Works): "
if "%EP_SLUG%"=="" (
    echo [ERROR] Please enter a short episode title.
    pause
    exit /b 1
)

set "TARGET=04_Active_Projects\%EP_ID%_%EP_SLUG%"
if exist "%TARGET%" (
    echo [WARN] Folder already exists: %TARGET%
    pause
    exit /b 1
)

xcopy "03_Templates\Video_Project_Template" "%TARGET%\" /E /I /Q >nul
copy "03_Templates\Script_Template.md" "%TARGET%\01_Script_Research\%EP_ID%_Script.md" >nul

echo.
echo [OK] Created: %TARGET%
echo      Script : %TARGET%\01_Script_Research\%EP_ID%_Script.md
echo.
pause
