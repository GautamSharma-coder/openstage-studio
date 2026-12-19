# One-Click Open-Source Asset Downloader

Re-create or share the entire `02_Shared_Assets/` library (~`11,751` SVGs, `253` `.cube` LUTs, `11` motion overlays/grids, Public Domain/CC0 B-roll, and `2,062` CC0/synthesized SFX) in **one click**.

**Zero `npm install` required** — uses only built-in Node.js APIs.

---

## One-Click Launch

- **Windows:** Double-click **[`DOWNLOAD_ALL_ASSETS.bat`](./DOWNLOAD_ALL_ASSETS.bat)**
- **macOS / Linux:** Run `chmod +x download_all_assets.sh && ./download_all_assets.sh`

By default it outputs directly into the parent folder (`02_Shared_Assets/`), and **automatically skips folders that are already downloaded** so re-running only fills in missing assets.

---

## What Gets Downloaded / Generated

| Category | Flag | Contents | License |
| :--- | :--- | :--- | :--- |
| **Tech Icons & SVGs** | `--icons` | Lucide, Phosphor Duotone, Lobe AI/LLM, Simple Icons, Devicon, Doodle Icons (`static` + `animated`), Handy Arrows (`arrows`, `doodles`, `illustrations`, `infographic`, `underlines`), Kubernetes official icons | `ISC` / `MIT` / `CC0-1.0` / `Apache-2.0` *(see `Tech_Icons_SVGs/README.md` note on Handy Arrows)* |
| **3D LUTs** | `--luts` | `YahiaAngelo/Film-Luts` (`242`), `slaycamera/luts` (`5`), + `6` custom `33×33×33` brand `.cube` LUTs generated in pure JS | `MIT` / `CC-BY-4.0` / Original |
| **Motion Graphics** | `--motion` | `1080p @ 24 fps` film grain, CRT scanlines, coral/lime light leaks, RGB glitch, 2 loopable dark-mode backgrounds, 4 static grids/textures *(requires FFmpeg)* | Original / Zero copyright |
| **Stock B-Roll** | `--broll` | Verified Public Domain / CC0 / CC-BY landscape HD clips from Wikimedia Commons + `CREDITS.json` | `Public domain` / `CC0` / `CC BY 3.0` |
| **Sound Effects** | `--sfx` | Kenney Interface (`100`) + Kenney UI (`51`) + `romainsimon/uisfx` (`1,872` `.mp3`/`.ogg`) + `32` FFmpeg `48 kHz` stereo WAVs *(FFmpeg optional)* | `CC0-1.0` / Zero copyright |

---

## CLI Options (Optional)

```bash
# Download everything into a custom folder
node download_all_assets.mjs --dest ./My_Asset_Pack

# Download only specific categories
node download_all_assets.mjs --icons --sfx
node download_all_assets.mjs --luts --motion

# Force re-download / overwrite existing populated folders
node download_all_assets.mjs --force

# Show help
node download_all_assets.mjs --help
```

---

## Requirements

- **Required:** [Node.js 18+](https://nodejs.org/) (`winget install OpenJS.NodeJS.LTS` or `brew install node`)
- **Optional (for `--motion` & 32 synth WAVs):** [FFmpeg](https://ffmpeg.org/) (`winget install Gyan.FFmpeg` or `brew install ffmpeg`). Without FFmpeg, every online icon pack, `.cube` LUT pack, brand LUT, B-roll clip, and CC0 UI sound pack still downloads normally!
- **Manifest:** All upstream repos, npm packages, licenses, and B-roll queries are editable in [`config.json`](./config.json).
