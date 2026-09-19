"""ElevenLabs text-to-speech dialogue synthesizer and audio stitching.

Handles:
- Calling ElevenLabs TTS API with configurable voice IDs, speed (0.85x), and model.
- Per-line disk caching to protect ElevenLabs character quota.
- Generating exact silence pauses (ms) between speaker turns.
- Stitching all dialogue blocks into a master build/narration.wav (24 kHz mono).
"""

from __future__ import annotations

import json
import logging
import os
import shutil
import tempfile
import time
import urllib.error
import urllib.request
from dataclasses import dataclass
from pathlib import Path
from typing import Mapping

from . import ffmpeg
from .script_parser import AudioBlock

logger = logging.getLogger(__name__)

ELEVENLABS_TTS_URL = "https://api.elevenlabs.io/v1/text-to-speech/{voice_id}"
DEFAULT_MODEL = "eleven_multilingual_v2"


class ElevenLabsError(RuntimeError):
    """Raised when an ElevenLabs API call fails."""


def list_account_voices(api_key: str) -> list[dict]:
    """Query ElevenLabs /v1/voices to retrieve available voices in the user's account."""
    url = "https://api.elevenlabs.io/v1/voices"
    req = urllib.request.Request(url, headers={"xi-api-key": api_key})
    try:
        with urllib.request.urlopen(req) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return data.get("voices", [])
    except urllib.error.HTTPError as e:
        raise ElevenLabsError(f"ElevenLabs API error {e.code}: {e.read().decode()}") from e
    except Exception as e:
        raise ElevenLabsError(f"Failed to query ElevenLabs voices: {e}") from e


def synthesize_line(
    text: str,
    voice_id: str,
    api_key: str,
    out_path: Path | str,
    *,
    speed: float = 0.85,
    model_id: str = DEFAULT_MODEL,
    stability: float = 0.55,
    similarity_boost: float = 0.80,
) -> Path:
    """Synthesize one line of dialogue with ElevenLabs and save as MP3."""
    out_path = Path(out_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    url = ELEVENLABS_TTS_URL.format(voice_id=voice_id)
    payload = {
        "text": text,
        "model_id": model_id,
        "voice_settings": {
            "stability": stability,
            "similarity_boost": similarity_boost,
            "speed": speed,
        },
    }
    data_bytes = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=data_bytes,
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
    )

    for attempt in range(4):
        try:
            with urllib.request.urlopen(req) as resp:
                audio_data = resp.read()
                out_path.write_bytes(audio_data)
                return out_path
        except urllib.error.HTTPError as e:
            body = e.read().decode("utf-8", errors="replace")
            if e.code == 402 or "paid_plan_required" in body:
                raise ElevenLabsError(
                    f"ElevenLabs voice '{voice_id}' requires a paid subscription tier: {body}"
                ) from e
            if e.code in (429, 500, 502, 503, 504) and attempt < 3:
                wait_sec = 2 ** (attempt + 1)
                print(f"  [Wait] ElevenLabs HTTP {e.code}, retrying in {wait_sec}s...")
                time.sleep(wait_sec)
                continue
            raise ElevenLabsError(f"ElevenLabs HTTP {e.code}: {body}") from e
        except Exception as e:
            if attempt < 3:
                time.sleep(1)
                continue
            raise ElevenLabsError(f"ElevenLabs synthesis error: {e}") from e


def make_silence_wav(duration_ms: int, out_wav: Path | str) -> Path:
    """Generate a silence WAV file of exact duration in milliseconds."""
    out_wav = Path(out_wav)
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    duration_s = max(0.01, duration_ms / 1000.0)
    cmd = [
        "ffmpeg",
        "-y",
        "-f",
        "lavfi",
        "-i",
        "anullsrc=r=24000:cl=mono",
        "-t",
        f"{duration_s:.4f}",
        "-c:a",
        "pcm_s16le",
        str(out_wav),
    ]
    ffmpeg.run(cmd)
    return out_wav


def synthesize_dialogue_blocks(
    blocks: list[AudioBlock],
    api_key: str,
    audio_dir: Path | str,
    voice_map: Mapping[str, str],
    *,
    speed: float = 0.85,
    force: bool = False,
) -> list[Path]:
    """Synthesize each dialogue block to audio_dir/<file_name>, skipping cached files."""
    audio_dir = Path(audio_dir)
    audio_dir.mkdir(parents=True, exist_ok=True)
    generated_files: list[Path] = []

    for block in blocks:
        out_file = audio_dir / block.file_name
        # Check cache
        if not force and out_file.exists() and out_file.stat().st_size > 500:
            print(f"  [Cached] Block {block.id} ({block.speaker}): {block.file_name}")
            generated_files.append(out_file)
            continue

        speaker_key = block.speaker.lower()
        voice_id = voice_map.get(speaker_key)
        if not voice_id:
            # Fallback to any default voice in map
            voice_id = next(iter(voice_map.values()))

        print(f"  [ElevenLabs] Synthesizing Block {block.id} ({block.speaker}, voice={voice_id})...")
        synthesize_line(
            text=block.text,
            voice_id=voice_id,
            api_key=api_key,
            out_path=out_file,
            speed=speed,
        )
        generated_files.append(out_file)
        time.sleep(0.25)

    return generated_files


def stitch_audio_blocks(
    blocks: list[AudioBlock],
    audio_dir: Path | str,
    out_wav: Path | str,
) -> Path:
    """Stitch all dialogue blocks with their respective silence pauses into a master 24kHz WAV."""
    audio_dir = Path(audio_dir)
    out_wav = Path(out_wav)
    out_wav.parent.mkdir(parents=True, exist_ok=True)

    temp_dir = Path(tempfile.mkdtemp(prefix="epod_stitch_"))
    try:
        segment_wavs: list[Path] = []
        for i, block in enumerate(blocks):
            source_file = audio_dir / block.file_name
            if not source_file.exists():
                source_wav = source_file.with_suffix(".wav")
                if source_wav.exists():
                    source_file = source_wav
                else:
                    raise FileNotFoundError(f"Missing audio block file: {source_file}")

            # 1. Normalize speech block to 24kHz mono PCM WAV
            speech_wav = temp_dir / f"speech_{i:03d}.wav"
            cmd_norm = [
                "ffmpeg",
                "-y",
                "-i",
                str(source_file),
                "-ac",
                "1",
                "-ar",
                "24000",
                "-c:a",
                "pcm_s16le",
                str(speech_wav),
            ]
            ffmpeg.run(cmd_norm)
            segment_wavs.append(speech_wav)

            # 2. Insert silence pause if specified
            if block.pause_after_ms > 0:
                silence_wav = temp_dir / f"silence_{i:03d}.wav"
                make_silence_wav(block.pause_after_ms, silence_wav)
                segment_wavs.append(silence_wav)

        # 3. Concatenate all normalized WAVs via concat demuxer
        concat_list = temp_dir / "concat.txt"
        concat_list.write_text(
            "".join(f"file '{p.resolve().as_posix()}'\n" for p in segment_wavs),
            encoding="utf-8",
        )
        cmd_concat = [
            "ffmpeg",
            "-y",
            "-f",
            "concat",
            "-safe",
            "0",
            "-i",
            str(concat_list),
            "-c",
            "copy",
            str(out_wav),
        ]
        ffmpeg.run(cmd_concat)
        return out_wav
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)
