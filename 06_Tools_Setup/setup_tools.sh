#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js 18+ (22.19+ recommended for HyperFrames) is required."
  echo "        Install from https://nodejs.org/ or: brew install node"
  exit 1
fi

node "./setup_tools.mjs" "$@"
