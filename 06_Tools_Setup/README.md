# OpenStage — Full-Stack Tooling Setup (`06_Tools_Setup/`)

One-click installer & health-checker for the complete open-source code-to-video pipeline:
- **Brand Fonts (`SIL OFL 1.1`)** — `Space Grotesk`, `Inter`, `JetBrains Mono`, `Anton` → `01_Brand_Kit/Fonts/`
- **Lemo-Opuscar** ([github.com/lemomo-ai/lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar)) — code-driven film & style library + Playwright Chromium + Python `.venv`
- **TTS & Captions** — `edge-tts` (free neural voices), `kokoro-onnx` + `soundfile` (offline TTS), `faster-whisper` (local `.srt` captions) + [`tts_generate.py`](./tts_generate.py)
- **HyperFrames CLI** — HTML-to-video CLI (`hyperframes`) + headless Chromium browser + `doctor`

---

## One-Click Launch

- **Windows:** Double-click **[`SETUP_TOOLS_ONE_CLICK.bat`](./SETUP_TOOLS_ONE_CLICK.bat)**
- **macOS / Linux:** `chmod +x setup_tools.sh && ./setup_tools.sh`

### Selective / Doctor Flags
```bash
node setup_tools.mjs --doctor              # Health-check only (read-only)
node setup_tools.mjs --fonts               # Download SIL OFL brand fonts only
node setup_tools.mjs --lemo                # Clone/install Lemo-Opuscar core tier
node setup_tools.mjs --lemo --music-tier   # Include Lemo numba music tier
node setup_tools.mjs --tts                 # Install edge-tts, kokoro-onnx, faster-whisper
node setup_tools.mjs --hyperframes         # Install HyperFrames CLI + headless browser
node setup_tools.mjs --lemo-dir D:/lemo    # Custom Lemo-Opuscar install folder
```

---

## Quick Voiceover & Captions (`tts_generate.py`)

Uses the Python interpreter inside `~/lemo-opuscar/.venv` (Windows: `Scripts\python.exe`, macOS/Linux: `bin/python`) — or `06_Tools_Setup/.venv_tts` if you ran `--tts` standalone without Lemo-Opuscar.

```bash
# Free online neural voice (zero API key) + automatic Whisper SRT captions
python 06_Tools_Setup/tts_generate.py --text "Here is how RAG works." --voice en-US-AndrewNeural --out vo.mp3 --srt

# Synthesize a full script file slightly faster
python 06_Tools_Setup/tts_generate.py --file script.txt --rate +6% --out vo.mp3 --srt

# Offline Kokoro-ONNX neural TTS (requires Kokoro models from Lemo-Opuscar `tools/fetch.sh voice`)
python 06_Tools_Setup/tts_generate.py --engine kokoro --voice am_adam --text "Offline studio voice." --out vo.wav

# List available English Edge-TTS voices
python 06_Tools_Setup/tts_generate.py --list-voices en-
```

---

## Quick Prerequisites

| Tool | Required For | Windows | macOS |
| :--- | :--- | :--- | :--- |
| **Node.js 22.19+** | Assets, Lemo, HyperFrames | `winget install OpenJS.NodeJS.LTS` | `brew install node` |
| **Git** | Lemo-Opuscar clone | `winget install Git.Git` | `brew install git` |
| **FFmpeg 7+** | Motion overlays, synth SFX, renders | `winget install Gyan.FFmpeg` | `brew install ffmpeg` |
| **uv** *(recommended)* | Auto-manages Python 3.12 for Kokoro | `powershell -c "irm https://astral.sh/uv/install.ps1 \| iex"` | `brew install uv` |
| **yt-dlp** *(optional)* | Reference video analysis | `winget install yt-dlp.yt-dlp` | `brew install yt-dlp` |

> **Kokoro Python note:** `kokoro-onnx` requires **Python 3.11–3.13** (`3.12` recommended). Installing `uv` lets `setup_tools.mjs` fetch Python 3.12 automatically without touching your system Python.
