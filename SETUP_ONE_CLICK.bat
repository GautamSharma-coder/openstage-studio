@echo off
setlocal
title OpenStage - Full One-Click Open-Source Studio Setup
cd /d "%~dp0"

echo.
echo ====================================================================
echo   OpenStage - One-Click Open-Source Video Studio Setup
echo ====================================================================
echo.
echo   Step 1: Open-Source Assets (02_Shared_Assets\)
echo     [1] Tech Icons ^& SVGs   (~11,750 icons, AI/LLM, K8s, doodles)
echo     [2] 3D LUTs             (247 open-source + 6 custom brand LUTs)
echo     [3] Motion Overlays     (1080p@24fps grids, leaks, grain, glitch)
echo     [4] Stock B-Roll        (Verified PD / CC0 / CC-BY HD clips)
echo     [5] Sound Effects       (2,023 CC0 UI cues + 32 synth WAVs)
echo.
echo   Step 2: Creator Toolchain (06_Tools_Setup\)
echo     [6] Brand Fonts         (Space Grotesk, Inter, JetBrains Mono, Anton)
echo     [7] Lemo-Opuscar        (Code-driven film ^& style library + Chromium)
echo     [8] TTS ^& Captions      (edge-tts, kokoro-onnx, faster-whisper)
echo     [9] HyperFrames CLI     (HTML-to-video CLI + Chromium + doctor)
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

echo --- Running Step 1/2: Media Assets ---
node "%~dp002_Shared_Assets\One_Click_Downloader\download_all_assets.mjs" %*

echo.
echo --- Running Step 2/2: Fonts, Lemo-Opuscar, TTS ^& HyperFrames ---
node "%~dp006_Tools_Setup\setup_tools.mjs" --all

echo.
echo ====================================================================
echo   OpenStage Setup Complete!
echo   Next step: Double-click NEW_EPISODE.bat to create your first video.
echo ====================================================================
echo.
pause
