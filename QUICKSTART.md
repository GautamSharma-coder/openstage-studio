# OpenStage — Quick Start Guide (4 Steps)

Go from downloading **OpenStage** to producing your first video in minutes — works for any niche.

---

## Step 1: Get the Kit & Check Prerequisites
Clone the repo (or click **Code → Download ZIP** on GitHub and unzip it):
```bash
git clone https://github.com/GautamSharma-coder/openstage-studio.git
cd openstage-studio
```

Install prerequisites if you don't have them yet:
- **Required:** [Node.js 22.19+](https://nodejs.org/) *(18+ works for assets/Lemo; HyperFrames needs 22.19+)*
- **Recommended:** [Git](https://git-scm.com/), [FFmpeg 7+](https://ffmpeg.org/), and [uv](https://docs.astral.sh/uv/) (auto-installs Python 3.12 for Kokoro TTS)

```bash
# Windows (PowerShell)
winget install OpenJS.NodeJS.LTS Git.Git Gyan.FFmpeg

# macOS (Homebrew)
brew install node git ffmpeg uv
```

---

## Step 2: Set Everything Up (Pick Either Way)

### Option A — One-Click Launcher
- **Windows:** Double-click **[`SETUP_ONE_CLICK.bat`](./SETUP_ONE_CLICK.bat)**
- **macOS / Linux:**
  ```bash
  chmod +x setup_one_click.sh new_episode.sh 06_Tools_Setup/setup_tools.sh
  ./setup_one_click.sh
  ```

### Option B — One-Prompt AI Agent Setup
Open this folder in your AI coding agent (Claude Code, Antigravity, Cursor, Codex, etc.) and paste the prompt from **[`AGENT_SETUP_PROMPT.md`](./AGENT_SETUP_PROMPT.md)**.

### What Gets Installed
1. **`02_Shared_Assets/`** — `~11,750` SVGs, `253` `.cube` LUTs (including 6 brand LUTs), `11` FFmpeg `1080p @ 24 fps` overlays/grids, Public Domain/CC0 B-roll, and `2,055` CC0/synth SFX.
2. **`01_Brand_Kit/Fonts/`** — `Space Grotesk`, `Inter`, `JetBrains Mono`, and `Anton` (`SIL OFL 1.1`).
3. **`~/lemo-opuscar/`** — Lemo-Opuscar code-driven film library + Playwright Chromium + Python `.venv`.
4. **TTS & Captions** — `edge-tts` (free online neural voices), `kokoro-onnx` (offline TTS + voice models), and `faster-whisper` (local `.srt` captions).
5. **HyperFrames CLI** — global `hyperframes` CLI + headless Chromium browser.

> *Already downloaded part of it?* Everything skips existing folders automatically. Run `node 06_Tools_Setup/setup_tools.mjs --doctor` anytime to check your setup health.

---

## Step 3: Start Your First Video (One Click)
- **Windows:** Double-click **[`NEW_EPISODE.bat`](./NEW_EPISODE.bat)**
- **macOS / Linux:** `./new_episode.sh`

Enter an Episode ID (e.g. `EP001`) and title with underscores (e.g. `How_Docker_Works`). It creates:
- `04_Active_Projects/EP001_How_Docker_Works/` (full 8-stage production folder)
- `04_Active_Projects/EP001_How_Docker_Works/01_Script_Research/EP001_Script.md`

---

## Step 4: Produce, Export & Archive
1. **Write the script** in `01_Script_Research/EP001_Script.md` using [`01_Brand_Kit/Brand_Design_System.md`](./01_Brand_Kit/Brand_Design_System.md) and [`03_Templates/Style_Guides/viral_tech_explainer/SKILL.md`](./03_Templates/Style_Guides/viral_tech_explainer/SKILL.md).
2. **Generate voiceover + `.srt` captions** (zero API key) using the Python venv created by setup (`~/lemo-opuscar/.venv/...` or `06_Tools_Setup/.venv_tts/...`):
   ```bash
   # Windows PowerShell example (or use 06_Tools_Setup\.venv_tts\Scripts\python.exe if Lemo is not installed)
   $PY = "$HOME\lemo-opuscar\.venv\Scripts\python.exe"
   & $PY 06_Tools_Setup/tts_generate.py --file 04_Active_Projects/EP001_How_Docker_Works/01_Script_Research/EP001_Script.md --out 04_Active_Projects/EP001_How_Docker_Works/04_Audio/Voiceover/vo.mp3 --srt

   # macOS / Linux example (or 06_Tools_Setup/.venv_tts/bin/python)
   ~/lemo-opuscar/.venv/bin/python 06_Tools_Setup/tts_generate.py --engine kokoro --voice am_adam --text "Hello world." --out vo.wav
   ```
3. **Create visuals** with your preferred workflow:
   - **HyperFrames (HTML → Video):** `hyperframes init 04_Active_Projects/EP001_How_Docker_Works/06_Edit_Project_Files` → edit → `hyperframes preview` → `hyperframes render -o out.mp4`
   - **Lemo-Opuscar (Code films):** Use styles from `~/lemo-opuscar`
   - **Traditional editors (DaVinci Resolve / Premiere / CapCut):** Drag SVGs, LUTs, overlays, B-roll, and SFX directly from `02_Shared_Assets/`
4. **Export & archive:** Save drafts/finals in `08_Exports/`, then move finished episodes into `05_Archive/2026/`.

---

## Common Troubleshooting
- **HyperFrames warns about Node version:** Upgrade to Node.js `22.19+` (`winget install OpenJS.NodeJS.LTS` / `brew install node`).
- **Motion overlays or 32 synth WAVs skipped:** Install FFmpeg (`winget install Gyan.FFmpeg` / `brew install ffmpeg`), then re-run `node 02_Shared_Assets/One_Click_Downloader/download_all_assets.mjs --motion --sfx`.
- **Kokoro fails on Python 3.14:** `kokoro-onnx` needs Python 3.11–3.13. Install `uv` and re-run `node 06_Tools_Setup/setup_tools.mjs --tts`.
- **Wikimedia B-roll returns HTTP 429:** That's temporary rate limiting. Wait a couple minutes and re-run `--broll`, or grab extra free 4K clips from Pexels, Pixabay, Mixkit, or NASA SVS (links in `02_Shared_Assets/Stock_B-Roll/README.md`).
