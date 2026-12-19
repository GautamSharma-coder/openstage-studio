---
name: viral-tech-explainer-style
description: Pacing, zoom/transition, kinetic highlighted caption, UI card layout, and sound design blueprint for high-retention vertical & horizontal tech explainers.
---

# Viral Tech Explainer Style Guide

Reusable editorial blueprint for fast, punchy engineering explainers (`1080×1920` Shorts/Reels and `1920×1080` long-form).

---

## 1. Pacing & Structure
- **Zero Dead Air**: Trim breaths and silences `> 0.20s`–`0.35s` in voiceover.
- **2-Second Visual Rule**: Introduce a new UI card, pill, icon, or state change every **1.5s–2.5s** (max `5s` static on long-form).
- **5-Beat Short Arc (45–60s)**:
  1. **0s–5s Hook**: Bold contrast number or myth + rapid proof chips → reveal the real mechanism.
  2. **5s–12s Roadmap**: Top progress bar (`1 setup`, `2 tools`, `3 style`, `4 output`).
  3. **12s–35s Step-by-Step UI**: Mock app windows, folder trees, and 2×2 tool cards pop in sync with narration.
  4. **35s–44s Proof / Summary Card**: Clean recap card + mini previews with green `✓` badges.
  5. **44s–48s Payoff / CTA**: Crisp wrap-up with zero fade-to-black dead space.

---

## 2. Zooms, Camera & Transitions
- **Continuous Spatial Transitions**: Cards shrink/drift upward as the next card enters from below instead of relying on hard cuts.
- **Pop + Blur Entrance (`0.30s`)**: `scale: 0.90 → 1.0`, `opacity: 0 → 1`, `filter: blur(8px) → blur(0px)` over `0.28s–0.32s` (`power4.out` / `back.out(1.4)`).
- **Micro-Zooms & Focus**: Zoom `1.0 → 1.15` toward active nodes/folders while dimming surrounding elements.
- **Staggered Badges**: Stagger sibling pills by `0.12s–0.20s`.

---

## 3. Captions & Typography
- **Font Pairing** (downloaded via `06_Tools_Setup/setup_tools.mjs --fonts`):
  - **Display / Big Numbers**: `Anton` or `Space Grotesk` Bold
  - **Captions / UI**: `Inter` (`700–900`)
  - **Code / Terminal**: `JetBrains Mono`
- **9:16 Safe Zone**: Position captions around **70%–78% vertical height**, with your `@yourhandle` pill cleanly below.
- **Keyword Highlight Pill**: Show **2–5 words** per phrase, highlighting **1–2 anchor words** in a rounded accent pill (`border-radius: 10px`).

---

## 4. Brand Dark-Mode Palette Mapping (`01_Brand_Kit/`)
- **Canvas**: `#0B1118` (`bg-primary`)
- **Cards / Code**: `#141F29` (`bg-surface`) with `2px solid #2B3A42` (`border-subtle`)
- **Primary Text**: `#F3F6F4` (`text-primary`)
- **Primary Highlight Pill**: `#C6F277` (`accent-lime`, dark ink `#0B1118` text for high contrast)
- **Secondary Accent**: `#FF8066` (`accent-coral`)
- **Success / Error**: `#74D99F` / `#FF6B6B`

---

## 5. Audio & SFX Mixing Targets
- **Master Loudness**: `-14 LUFS`, True Peak `-1.0 dBTP`
- **Voiceover**: `-16 to -14 LUFS`, always front-and-center
- **SFX** (from `02_Shared_Assets/SFX/`): `-18 to -16 LUFS`
  - Opening hook (`0.05s`): `Risers_Hits/impact_punch_tight.wav` or `pop_bubble_bright.wav`
  - Badge staggers: `ui_pop.wav` / `CC0_UISFX_Modern/studio_*.mp3`
  - Card drift: `Whooshes_Transitions/swipe_soft_card.wav` or `whoosh_fast_tight.wav`
  - Step complete (`✓`): `success_chime.wav`
- **Music Bed**: `-28 to -24 LUFS` (auto-ducked `-6 dB` to `-12 dB` under speech)
