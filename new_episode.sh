#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

echo
echo "=== Create a New Episode from Video_Project_Template ==="
echo
read -rp "Episode ID (e.g. EP001): " EP_ID
EP_ID="${EP_ID:-EP001}"

read -rp "Short title with underscores (e.g. How_Docker_Works): " EP_SLUG
if [[ -z "${EP_SLUG// }" ]]; then
  echo "[ERROR] Please enter a short episode title."
  exit 1
fi

TARGET="04_Active_Projects/${EP_ID}_${EP_SLUG}"
if [[ -e "$TARGET" ]]; then
  echo "[WARN] Folder already exists: $TARGET"
  exit 1
fi

cp -r "03_Templates/Video_Project_Template" "$TARGET"
cp "03_Templates/Script_Template.md" "$TARGET/01_Script_Research/${EP_ID}_Script.md"

echo
echo "[OK] Created: $TARGET"
echo "     Script : $TARGET/01_Script_Research/${EP_ID}_Script.md"
