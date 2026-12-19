#!/usr/bin/env python3
"""
Minimal, zero-API-key TTS & Caption helper for OpenStage.

Engines:
  - edge   : Free online Microsoft Edge neural voices (zero API key, 400+ voices)
  - kokoro : Offline Kokoro-ONNX neural TTS (requires kokoro-v1.0.onnx & voices-v1.0.bin)

Optional transcription:
  - --srt  : Generates an .srt subtitle file using local faster-whisper

Examples:
  python tts_generate.py --text "Here is how RAG works." --out voice.mp3
  python tts_generate.py --file script.txt --voice en-US-AndrewNeural --out vo.mp3 --srt
  python tts_generate.py --engine kokoro --text "Offline studio voice." --out vo.wav
  python tts_generate.py --list-voices en-US
"""

import argparse
import asyncio
import os
import pathlib
import sys


def format_srt_ts(seconds: float) -> str:
    ms = int(round(max(0.0, seconds) * 1000))
    h, ms = divmod(ms, 3_600_000)
    m, ms = divmod(ms, 60_000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


async def synth_edge(text: str, voice: str, rate: str, out_path: pathlib.Path) -> None:
    import edge_tts

    communicate = edge_tts.Communicate(text=text, voice=voice, rate=rate)
    await communicate.save(str(out_path))


async def list_edge_voices(prefix: str) -> None:
    import edge_tts

    voices = await edge_tts.list_voices()
    for v in voices:
        name = v.get("ShortName", "")
        if not prefix or name.lower().startswith(prefix.lower()):
            print(f"{name:32s} | {v.get('Gender', '?'):6s} | {v.get('Locale', '')}")


def synth_kokoro(text: str, voice: str, out_path: pathlib.Path, model_dir: pathlib.Path) -> None:
    import soundfile as sf
    from kokoro_onnx import Kokoro

    model = model_dir / "kokoro-v1.0.onnx"
    voices = model_dir / "voices-v1.0.bin"
    if not (model.exists() and voices.exists()):
        raise FileNotFoundError(
            f"Kokoro models not found in {model_dir}.\n"
            "Run Lemo-Opuscar's `sh tools/fetch.sh voice` or pass --model-dir."
        )
    kokoro = Kokoro(str(model), str(voices))
    samples, sample_rate = kokoro.create(text, voice=voice, speed=1.0, lang="en-us")
    sf.write(str(out_path), samples, sample_rate)


def write_srt_with_whisper(audio_path: pathlib.Path, model_size: str = "base") -> pathlib.Path:
    from faster_whisper import WhisperModel

    model = WhisperModel(model_size, device="auto", compute_type="int8")
    segments, _ = model.transcribe(str(audio_path), word_timestamps=False)
    srt_path = audio_path.with_suffix(".srt")
    lines = []
    for i, seg in enumerate(segments, 1):
        lines.append(f"{i}\n{format_srt_ts(seg.start)} --> {format_srt_ts(seg.end)}\n{seg.text.strip()}\n")
    srt_path.write_text("\n".join(lines), encoding="utf-8")
    return srt_path


def main() -> int:
    parser = argparse.ArgumentParser(description="Free local/Edge TTS & Whisper SRT generator")
    parser.add_argument("--engine", choices=["edge", "kokoro"], default="edge")
    parser.add_argument("--text", help="Text to synthesize")
    parser.add_argument("--file", help="Path to a UTF-8 text file to synthesize")
    parser.add_argument("--voice", default=None, help="Voice ID (default: en-US-AndrewNeural for edge, am_adam for kokoro)")
    parser.add_argument("--rate", default="+0%", help="Edge-TTS speaking rate (e.g. +8%%, -5%%)")
    parser.add_argument("--out", default="voiceover.mp3", help="Output audio path")
    parser.add_argument("--model-dir", default=os.path.join(os.path.expanduser("~"), "lemo-opuscar", "core", "tts"), help="Folder containing kokoro-v1.0.onnx & voices-v1.0.bin")
    parser.add_argument("--srt", action="store_true", help="Also generate .srt captions via faster-whisper")
    parser.add_argument("--whisper-model", default="base", help="Whisper model size (tiny/base/small/medium)")
    parser.add_argument("--list-voices", nargs="?", const="", help="List Edge-TTS voices (optional locale prefix, e.g. en-US)")
    args = parser.parse_args()

    if args.list_voices is not None:
        asyncio.run(list_edge_voices(args.list_voices))
        return 0

    if args.file:
        text = pathlib.Path(args.file).read_text(encoding="utf-8").strip()
    elif args.text:
        text = args.text.strip()
    else:
        parser.error("Provide --text, --file, or --list-voices")

    out_path = pathlib.Path(args.out).resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)

    if args.engine == "edge":
        voice = args.voice or "en-US-AndrewNeural"
        print(f"[Edge-TTS] Generating {out_path.name} ({voice}, rate={args.rate})...")
        asyncio.run(synth_edge(text, voice, args.rate, out_path))
    else:
        voice = args.voice or "am_adam"
        print(f"[Kokoro-ONNX] Generating {out_path.name} ({voice}, offline)...")
        synth_kokoro(text, voice, out_path, pathlib.Path(args.model_dir))

    print(f"[OK] Saved audio: {out_path}")

    if args.srt:
        print(f"[Whisper] Transcribing captions ({args.whisper_model})...")
        srt_path = write_srt_with_whisper(out_path, args.whisper_model)
        print(f"[OK] Saved subtitles: {srt_path}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
