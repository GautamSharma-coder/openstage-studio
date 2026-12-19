#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js 18+ is required but not installed."
  echo "Install it from: https://nodejs.org/ (or: brew install node)"
  exit 1
fi

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "[INFO] FFmpeg not found. All online packs will still download!"
  echo "       To also render 1080p motion overlays & 32 synth WAV SFX:"
  echo "       macOS: brew install ffmpeg | Ubuntu/Debian: sudo apt install ffmpeg"
  echo
fi

node "./download_all_assets.mjs" "$@"
