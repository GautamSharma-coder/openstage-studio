# OpenStage — One-Prompt AI Agent Setup

Copy and paste **one prompt** into your AI coding agent (Claude Code, Antigravity, Cursor, Codex, Gemini CLI, GitHub Copilot, etc.) after cloning or opening this folder.

---

## Short Copy-Paste Prompt (Great for README / YouTube / X)

```text
Set up this entire OpenStage open-source video studio workspace for me in one go.
Read README.md and QUICKSTART.md first, then:
1. Run `node 06_Tools_Setup/setup_tools.mjs --doctor` to check my OS and prerequisites (Node 22.19+, git, FFmpeg 7+, uv/Python 3.11-3.13, yt-dlp). If any required system tool is missing, show me the exact install command and wait for my approval before installing system software.
2. Run `node 02_Shared_Assets/One_Click_Downloader/download_all_assets.mjs` to download/generate all open-source assets (SVGs, 3D LUTs, brand LUTs, FFmpeg motion overlays, Wikimedia PD/CC0 B-roll, and CC0/synth SFX). Do not pass --force so existing folders are safely skipped.
3. Run `node 06_Tools_Setup/setup_tools.mjs --all` to download the SIL OFL brand fonts, clone and install Lemo-Opuscar (`~/lemo-opuscar`), set up local TTS + Whisper (`edge-tts`, `kokoro-onnx`, `soundfile`, `faster-whisper`, plus Kokoro voice models), and install HyperFrames CLI + headless Chromium.
4. Re-run `node 06_Tools_Setup/setup_tools.mjs --doctor`, verify all outputs, and give me a clean summary table of what succeeded, what was skipped, and any warnings (including CC BY attribution reminders or optional missing tools).
5. Ask me if I want to create my first episode folder (`EP001`) from `03_Templates/Video_Project_Template/` and generate a quick test voiceover using the venv Python with `06_Tools_Setup/tts_generate.py`.
```

---

## First-Video Prompt (Optional Follow-Up)

Once setup finishes, paste this to kick off an episode:

```text
Create a new episode called EP001_My_First_Video using `03_Templates/Video_Project_Template/` and copy `03_Templates/Script_Template.md` to `01_Script_Research/EP001_Script.md`. Follow `01_Brand_Kit/Brand_Design_System.md` and `03_Templates/Style_Guides/viral_tech_explainer/SKILL.md`. Draft a tight 60-second explainer script with visual/SFX cues referencing assets in `02_Shared_Assets/`, then ask for my approval before generating the voiceover via `06_Tools_Setup/tts_generate.py` using the venv Python.
```

---

## Safety Rules Built Into These Prompts
- Never runs `--force` over your existing downloaded files unless you ask.
- Asks before installing OS-level software (`winget`, `brew`, `apt`).
- Keeps downloaded binaries, `.venv_tts`, fonts, and active episode renders out of Git (`.gitignore` is preconfigured).
