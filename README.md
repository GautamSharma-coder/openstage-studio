<p align="center">
  <img src="./01_Brand_Kit/Logos_Icons/openstage-banner.svg" alt="OpenStage — One-Click Open-Source Video Studio" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/GautamSharma-coder/openstage-studio/stargazers"><img src="https://img.shields.io/github/stars/GautamSharma-coder/openstage-studio?style=flat-square&color=C6F277&labelColor=0B1118" alt="GitHub Stars" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-F3F6F4?style=flat-square&labelColor=0B1118" alt="MIT License" /></a>
  <img src="https://img.shields.io/badge/platform-Windows%20%7C%20macOS%20%7C%20Linux-FF8066?style=flat-square&labelColor=0B1118" alt="Cross-platform" />
  <img src="https://img.shields.io/badge/setup-1--click%20%7C%201--prompt-C6F277?style=flat-square&labelColor=0B1118" alt="One-Click or One-Prompt" />
</p>

# OpenStage — One-Click Open-Source Video Studio

A clean, editor-grade folder structure, brand design system, retention-focused templates, **zero-dependency open-source asset downloader**, AND **one-click code-to-video toolchain setup** (`Lemo-Opuscar`, `Edge-TTS`, `Kokoro-ONNX`, `Faster-Whisper`, `HyperFrames CLI`, and `SIL OFL` fonts) — built for creators in **any niche** (tech, science, finance, history, education, storytelling, startups).

Set up your entire studio in **one click** OR **one prompt to your AI agent**.

---

## Start in 60 Seconds

### Option 1: One-Prompt AI Agent Setup (Claude Code / Antigravity / Cursor / Codex)
Open this folder in your AI agent and paste:
```text
Set up this entire OpenStage open-source video studio workspace for me in one go. Read README.md and QUICKSTART.md, run `node 06_Tools_Setup/setup_tools.mjs --doctor` (ask before installing any missing OS software), run `node 02_Shared_Assets/One_Click_Downloader/download_all_assets.mjs`, then run `node 06_Tools_Setup/setup_tools.mjs --all` (brand fonts, Lemo-Opuscar, edge-tts/kokoro-onnx/soundfile/faster-whisper, HyperFrames CLI + Chromium). Re-run `--doctor`, print a status summary table, and ask if I want to create EP001.
```
Full prompt & first-video follow-up prompt: **[`AGENT_SETUP_PROMPT.md`](./AGENT_SETUP_PROMPT.md)**

### Option 2: One-Click Launcher
- **Windows:** Double-click **[`SETUP_ONE_CLICK.bat`](./SETUP_ONE_CLICK.bat)**
- **macOS / Linux:**
  ```bash
  chmod +x setup_one_click.sh new_episode.sh 06_Tools_Setup/setup_tools.sh
  ./setup_one_click.sh
  ```

New to the workflow? Follow the 4-step walkthrough in **[`QUICKSTART.md`](./QUICKSTART.md)**.

---

## What One Click / One Prompt Sets Up
1. **Open-Source Media Assets (`02_Shared_Assets/`):** `~11,750` SVGs, `253` `.cube` LUTs, `11` `1080p @ 24 fps` motion overlays/grids, Public Domain/CC0 B-roll, and `2,055` CC0/synthesized SFX.
2. **Creator Toolchain (`06_Tools_Setup/`):**
   - **Brand Fonts (`SIL OFL 1.1`):** `Space Grotesk`, `Inter`, `JetBrains Mono`, `Anton` → `01_Brand_Kit/Fonts/`
   - **Lemo-Opuscar** ([lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar)): sparse clone to `~/lemo-opuscar`, Node packages, Playwright Chromium headless shell, Python `.venv` core tier
   - **TTS & Captions:** `edge-tts` (free neural voices), `kokoro-onnx` (offline TTS + model fetch), `faster-whisper` + `av<19` (local `.srt` captions), plus ready-to-run [`06_Tools_Setup/tts_generate.py`](./06_Tools_Setup/tts_generate.py)
   - **HyperFrames CLI:** global `hyperframes` CLI + headless Chromium browser ensure + `doctor`

---

## Run Only What You Need

```bash
# Assets only (SVGs, LUTs, motion, B-roll, SFX)
node 02_Shared_Assets/One_Click_Downloader/download_all_assets.mjs --icons --sfx

# Tools health-check only (read-only)
node 06_Tools_Setup/setup_tools.mjs --doctor

# Individual tool setup
node 06_Tools_Setup/setup_tools.mjs --fonts
node 06_Tools_Setup/setup_tools.mjs --lemo            # add --music-tier for numba
node 06_Tools_Setup/setup_tools.mjs --tts
node 06_Tools_Setup/setup_tools.mjs --hyperframes

# Generate voiceover + SRT captions with zero API key (use the venv Python installed by setup)
# Windows: %USERPROFILE%\lemo-opuscar\.venv\Scripts\python.exe (or 06_Tools_Setup\.venv_tts\Scripts\python.exe)
# macOS/Linux: ~/lemo-opuscar/.venv/bin/python (or 06_Tools_Setup/.venv_tts/bin/python)
python 06_Tools_Setup/tts_generate.py --text "Welcome to OpenStage." --out vo.mp3 --srt
```

---

## Start a New Video in One Click

- **Windows:** Double-click **[`NEW_EPISODE.bat`](./NEW_EPISODE.bat)**
- **macOS / Linux:** Run `./new_episode.sh`

Copies `03_Templates/Video_Project_Template/` into `04_Active_Projects/EP00X_Your_Title/` and pre-populates `01_Script_Research/EP00X_Script.md`.

---

## Folder Structure

```text
├── SETUP_ONE_CLICK.bat / setup_one_click.sh   # 1-click full setup (assets + toolchain)
├── NEW_EPISODE.bat / new_episode.sh           # 1-click new episode generator
├── QUICKSTART.md                              # 4-step beginner walkthrough
├── AGENT_SETUP_PROMPT.md                      # 1-prompt AI agent setup & first-video prompt
├── 00_Content_Strategy/                       # Content calendar & topic backlog
├── 01_Brand_Kit/                              # Dark-mode palette (CSS/JSON), design spec, ASS caption preset
├── 02_Shared_Assets/
│   ├── One_Click_Downloader/                  # Asset downloader + editable config.json
│   ├── Tech_Icons_SVGs/                       # ~11,750 SVGs (Lucide, Phosphor, Lobe AI, Simple, Devicon, Doodles, K8s)
│   ├── Motion_Graphics_LUTs/                  # 253 LUTs (MIT/CC-BY + 6 custom brand) + 11 FFmpeg overlays/grids
│   ├── Stock_B-Roll/                          # PD/CC0/CC-BY HD clips + CREDITS.json
│   ├── SFX/                                   # 2,023 CC0 UI cues + 32 synth WAVs
│   └── Music/                                 # Drop your own LoFi/Explainer/Dramatic beds here
├── 03_Templates/
│   ├── Script_Template.md                     # 6-section retention-focused script template
│   ├── Style_Guides/viral_tech_explainer/     # Reusable pacing, Pop+Blur, caption & SFX blueprint
│   └── Video_Project_Template/                # 8-stage numbered episode scaffold
├── 04_Active_Projects/                        # Active episodes (gitignored)
├── 05_Archive/2026/                           # Published episodes (gitignored)
└── 06_Tools_Setup/                            # Lemo-Opuscar, TTS/Whisper, HyperFrames, Fonts setup + doctor
```

---

## Requirements

- **Required:** [Node.js 22.19+](https://nodejs.org/) *(18+ works for assets/Lemo; HyperFrames requires 22.19+)* — **no `npm install` needed**
- **Recommended:** [Git](https://git-scm.com/), [FFmpeg 7+](https://ffmpeg.org/), and [uv](https://docs.astral.sh/uv/) (automatically fetches Python 3.12 for `kokoro-onnx`)
- **Optional:** [yt-dlp](https://github.com/yt-dlp/yt-dlp) for reference video analysis

---

## License & Attribution Notes

- **This starter kit, scripts, style guide, and brand tokens:** [MIT License](./LICENSE).
- **Third-party assets & tools** remain under their upstream licenses (`ISC`, `MIT`, `CC0-1.0`, `Apache-2.0`, `SIL OFL 1.1`, `CC BY 3.0 / 4.0`).
- **`Eronred/handy-arrows`:** No explicit `LICENSE` file in the upstream repo — verify terms before commercial redistribution, or remove it from `02_Shared_Assets/One_Click_Downloader/config.json`.
- **CC BY clips** (Wikimedia Commons) and `slaycamera/luts` (`CC-BY-4.0`) require a short credit line in your video description.

---

## Clone & Install
```bash
git clone https://github.com/GautamSharma-coder/openstage-studio.git
cd openstage-studio
```

## Contributing & Community
Contributions are welcome — see **[`CONTRIBUTING.md`](./CONTRIBUTING.md)** to add new open-source asset packs, LUTs, style guides, or platform fixes. Found a bug or want a new pack? [Open an issue](https://github.com/GautamSharma-coder/openstage-studio/issues).

---

*Built with open-source tools by [GautamSharma-coder](https://github.com/GautamSharma-coder). If OpenStage saves you hours of setup, consider leaving a star so other creators can find it!*
