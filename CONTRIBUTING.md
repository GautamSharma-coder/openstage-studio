# Contributing to OpenStage

Thank you for helping improve **OpenStage** for creators across every niche!

## What You Can Contribute
- **Open-source asset packs** (`02_Shared_Assets/One_Click_Downloader/config.json`) — **must** be `CC0`, `MIT`, `ISC`, `Apache-2.0`, `SIL OFL`, or clearly credited `CC BY`
- **New brand LUT presets or FFmpeg motion overlays** (`download_all_assets.mjs`)
- **Cross-platform fixes** for Windows, macOS, and Linux scripts (keep `.sh` files using `LF` line endings!)
- **New style guides or script templates** (`03_Templates/`)
- **TTS / transcription improvements** (`06_Tools_Setup/tts_generate.py`)

## Pull Request Rules
1. Keep the repo **lightweight** — never commit large downloaded media (`.mp4`, `.webm`, `.wav`, `.mp3`, `.cube`, `.onnx`, `.ttf`).
2. Never include personal API keys, avatars, or private project files.
3. Verify syntax before opening a PR:
   ```bash
   node --check 02_Shared_Assets/One_Click_Downloader/download_all_assets.mjs
   node --check 06_Tools_Setup/setup_tools.mjs
   ```
4. Document upstream license & source URL for any newly added asset pack.

## Reporting Bugs or Suggesting Packs
Use the GitHub Issue templates (`Bug Report` or `Suggest Asset / Feature`).
