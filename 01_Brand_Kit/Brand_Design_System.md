# Brand Design System

## 1. Brand Positioning & Format
- **Niche**: Tech Concept Explainers & In-Demand Engineering Topics
- **Formats**: YouTube Long-Form (`1920x1080`, 16:9) + Shorts/Reels (`1080x1920`, 9:16)
- **Visual Vibe**: Dark Mode Sleek (Fireship / ByteByteGo / MKBHD inspired)
- **Pacing**: Fast & Punchy — jump cuts on silence, visual/motion callout every 3–5 seconds

---

## 2. Color Palette (Deep Ink + Signal Lime / Warm Coral)

| Token | Hex | Usage |
| :--- | :--- | :--- |
| `bg-primary` | `#0B1118` | Main dark canvas, diagram backgrounds, lower-third cards |
| `bg-surface` | `#141F29` | Elevated cards, code blocks, PiP frames |
| `border-subtle` | `#2B3A42` | Card borders, diagram connectors, grid lines |
| `text-primary` | `#F3F6F4` | Main headlines, active captions, primary labels |
| `text-secondary` | `#A5B5B0` | Subtitles, metadata, secondary diagram labels |
| `accent-lime` | `#C6F277` | Primary highlight, active caption word, key data flow |
| `accent-coral` | `#FF8066` | Secondary highlight, emphasis, gradient partner |
| `semantic-success` | `#74D99F` | Passing tests, healthy nodes, "Do this" callouts |
| `semantic-error` | `#FF6B6B` | Bottlenecks, errors, "Don't do this" callouts |

---

## 3. Typography Hierarchy

| Role | Font | Weight | Usage |
| :--- | :--- | :--- | :--- |
| **Headlines / Hooks** | `Space Grotesk` | Bold (700) | Thumbnail text, chapter titles, big kinetic callouts |
| **Body / Captions** | `Inter` | SemiBold (600) / Regular (400) | Subtitles, UI labels, diagram descriptions |
| **Code / Terminal** | `JetBrains Mono` | Medium (500) | Code snippets, CLI commands, JSON/API payloads |

---

## 4. Caption & Subtitle Spec
- **Style**: Dynamic Highlighted Word-by-Word
- **Base Text**: `#F3F6F4` (Soft White), `Inter` Bold, subtle dark drop shadow + 2px `#0B1118` outline
- **Active Word Highlight**: `#C6F277` (Signal Lime) or `#FF8066` (Warm Coral) for emphasis words
- **Position**:
  - `16:9` YouTube: Lower-center (`MarginV: 80px`)
  - `9:16` Shorts/Reels: Center-lower safe zone (`MarginV: 380px` from bottom, clear of TikTok/Reels UI)
- **Preset File**: `01_Brand_Kit/Lower_Thirds_Presets/captions_preset.ass`

---

## 5. Audio & Mixing Targets
- **Music Vibe**: Lo-Fi Synthwave / Chill Tech Beats
- **SFX**: Crisp UI clicks, subtle whooshes on diagram transitions, pop notifications on callouts
- **Loudness Targets**:
  - **Master Output**: `-14 LUFS` (YouTube/Social standard), True Peak `-1.0 dBTP`
  - **Voiceover (A-Roll / VO)**: `-16 to -14 LUFS` (always crisp and front-and-center)
  - **Background Music**: `-28 to -24 LUFS` (auto-ducked `-6 dB` whenever voice is active)
  - **Transition SFX**: `-18 to -16 LUFS`

---

## 6. Motion & Pacing Rules
1. **0–3s Hook**: Immediate visual hook + bold `Space Grotesk` keyword + whoosh SFX.
2. **Silence Removal**: Trim pauses `> 0.35s` in A-roll unless intentional for comedic/dramatic beat.
3. **3–5s Visual Rule**: Never stay on a static talking-head shot for more than 5 seconds — punch in `108%–115%`, cut to a diagram, or pop a code/icon callout.
4. **PiP Corner**: Round corners (`16px` radius) with `2px` `#2B3A42` or `#C6F277` border when overlaying facecam over screen recordings.
