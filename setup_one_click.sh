#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

echo
echo "===================================================================="
echo "  OpenStage - One-Click Open-Source Video Studio Setup"
echo "===================================================================="
echo

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js 18+ (22.19+ recommended for HyperFrames) is required."
  echo "        Install from https://nodejs.org/ or: brew install node"
  exit 1
fi

echo "--- Running Step 1/2: Media Assets ---"
node "./02_Shared_Assets/One_Click_Downloader/download_all_assets.mjs" "$@"

echo
echo "--- Running Step 2/2: Fonts, Lemo-Opuscar, TTS & HyperFrames ---"
node "./06_Tools_Setup/setup_tools.mjs" --all

echo
echo "OpenStage setup complete! Run ./new_episode.sh to create your first episode."
