"""Gemini API integration — learner script drafting + per-segment TTS.

TTS path returns raw PCM (16-bit, 24 kHz, mono) which we wrap in a WAV container. The
draft path writes a segmented English-learning script tuned to the configured level.

Verified against google-genai 2.10.0:
    client.models.generate_content(
        model="gemini-2.5-flash-preview-tts",
        contents=text,
        config=GenerateContentConfig(
            response_modalities=["AUDIO"],
            speech_config=SpeechConfig(voice_config=VoiceConfig(
                prebuilt_voice_config=PrebuiltVoiceConfig(voice_name="Kore"))),
        ),
    )
    pcm = resp.candidates[0].content.parts[0].inline_data.data
"""

from __future__ import annotations

import json
import os
import re
import time
import wave
from collections.abc import Callable
from pathlib import Path

DEFAULT_TTS_MODEL = "gemini-2.5-flash-preview-tts"
DEFAULT_SCRIPT_MODEL = "gemini-2.5-flash"

# Substrings that mark a transient error worth retrying (rate limits / 5xx).
_RETRYABLE = ("429", "rate", "resource_exhausted", "unavailable", "503", "500", "internal")

# Raw PCM format Gemini TTS returns (used to build the WAV header).
PCM_RATE = 24000
PCM_SAMPLE_WIDTH = 2  # 16-bit
PCM_CHANNELS = 1


class GeminiError(RuntimeError):
    """Raised on missing credentials or a malformed TTS response."""


def load_api_key() -> str:
    """Return GEMINI_API_KEY. The project .env is authoritative (override=True)."""
    try:
        from dotenv import load_dotenv

        load_dotenv(override=True)
    except ImportError:
        pass
    key = os.environ.get("GEMINI_API_KEY")
    if not key:
        raise GeminiError("GEMINI_API_KEY not set (put it in .env or the environment)")
    return key


def _client(api_key: str | None = None):
    from google import genai

    return genai.Client(api_key=api_key or load_api_key())


def _with_retry(fn: Callable[[], object], *, attempts: int = 4, base_delay: float = 2.0):
    """Call *fn*, retrying transient (rate-limit/5xx) failures with exponential backoff."""
    last: Exception | None = None
    for i in range(attempts):
        try:
            return fn()
        except Exception as exc:  # noqa: BLE001 - we re-raise non-transient below
            if not any(k in str(exc).lower() for k in _RETRYABLE):
                raise
            last = exc
            if i < attempts - 1:
                time.sleep(base_delay * (2**i))
    raise GeminiError(f"gave up after {attempts} attempts: {last}")


def generate_pcm(
    text: str,
    *,
    voice: str,
    model: str = DEFAULT_TTS_MODEL,
    style: str | None = None,
    api_key: str | None = None,
) -> bytes:
    """Call Gemini TTS and return raw PCM bytes. **Performs a network request.**"""
    from google.genai import types

    client = _client(api_key)
    prompt = f"{style}: {text}" if style else text

    def _call() -> bytes:
        resp = client.models.generate_content(
            model=model,
            contents=prompt,
            config=types.GenerateContentConfig(
                response_modalities=["AUDIO"],
                speech_config=types.SpeechConfig(
                    voice_config=types.VoiceConfig(
                        prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=voice)
                    )
                ),
            ),
        )
        # A transient empty/blocked response yields a candidate with no content.
        # Raise a *retryable* error so _with_retry tries again instead of crashing.
        try:
            data = resp.candidates[0].content.parts[0].inline_data.data
        except (AttributeError, IndexError, TypeError):
            data = None
        if not data:
            raise GeminiError("unavailable: empty TTS response (no audio parts)")
        return data

    return _with_retry(_call)



def pcm_to_wav(
    pcm: bytes,
    out: Path | str,
    *,
    rate: int = PCM_RATE,
    sample_width: int = PCM_SAMPLE_WIDTH,
    channels: int = PCM_CHANNELS,
) -> Path:
    """Wrap raw PCM bytes in a WAV container at *out*."""
    out = Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out), "wb") as wav:
        wav.setnchannels(channels)
        wav.setsampwidth(sample_width)
        wav.setframerate(rate)
        wav.writeframes(pcm)
    return out


def synthesize_segment(
    text: str,
    out_wav: Path | str,
    *,
    voice: str,
    model: str = DEFAULT_TTS_MODEL,
    style: str | None = None,
    api_key: str | None = None,
) -> Path:
    """Synthesize one narration beat to a WAV file and return its path."""
    pcm = generate_pcm(text, voice=voice, model=model, style=style, api_key=api_key)
    if not pcm:
        raise GeminiError("TTS returned empty audio")
    return pcm_to_wav(pcm, out_wav)


def synthesize_dialogue_blocks(
    blocks: list,
    audio_dir: Path | str,
    *,
    voice_female: str = "Kore",
    voice_male: str = "Puck",
    force: bool = False,
    api_key: str | None = None,
) -> list[Path]:
    """Synthesize dialogue turns with natural Indian English accents for Aanya and Arjun."""
    audio_dir = Path(audio_dir)
    audio_dir.mkdir(parents=True, exist_ok=True)
    out_files: list[Path] = []

    style_female = (
        "Speak in a warm, calm, intelligent, friendly Indian English accent at 0.85x speed, "
        "natural conversational tone, young Indian woman."
    )
    style_male = (
        "Speak in a friendly, casual, slightly funny, natural Indian English accent at 0.85x speed, "
        "young Indian college student, conversational tone."
    )

    for block in blocks:
        out_file = audio_dir / block.file_name
        out_wav = out_file.with_suffix(".wav")
        if not force and (out_file.exists() or out_wav.exists()):
            target = out_file if out_file.exists() else out_wav
            print(f"  [Cached] Block {block.id} ({block.speaker}): {target.name}")
            out_files.append(target)
            continue

        is_female = "aanya" in block.speaker.lower() or "female" in block.speaker.lower()
        voice = voice_female if is_female else voice_male
        style = style_female if is_female else style_male

        print(f"  [Gemini TTS] Synthesizing Block {block.id} ({block.speaker}, voice={voice})...")
        synthesize_segment(block.text, out_wav, voice=voice, style=style, api_key=api_key)
        out_files.append(out_wav)

    return out_files


def generate_text(prompt: str, *, model: str, api_key: str | None = None) -> str:
    """Call a Gemini text model and return the response text. **Network request.**"""
    from google.genai import types

    client = _client(api_key)
    resp = _with_retry(
        lambda: client.models.generate_content(
            model=model,
            contents=prompt,
            config=types.GenerateContentConfig(response_mime_type="application/json"),
        )
    )
    return resp.text or ""


# --------------------------------------------------------------------------- #
# Cover-image prompt generation (one beautiful image)
# --------------------------------------------------------------------------- #


def refine_cover_prompt(cover_prompt: str, *, model: str = DEFAULT_SCRIPT_MODEL,
                        api_key: str | None = None) -> str:
    """Ask the LLM to expand a rough cover idea into a vivid image-generation prompt."""
    instruction = (
        "You write image-generation prompts for a calm English-learning podcast cover.\n"
        "Turn the user's idea into ONE vivid, beautiful, 16:9 prompt. Keep it a single\n"
        "paragraph. No captions or text inside the image. Return ONLY JSON:\n"
        '{"cover_prompt": "..."}\n\n'
        f"USER IDEA: {cover_prompt}"
    )
    raw = generate_text(instruction, model=model, api_key=api_key)
    try:
        data = json.loads(_strip_fence(raw))
        return str(data.get("cover_prompt", cover_prompt)).strip()
    except (json.JSONDecodeError, AttributeError):
        return cover_prompt


# --------------------------------------------------------------------------- #
# Script drafting — English-learning tuned
# --------------------------------------------------------------------------- #

_LEVEL_GUIDE = {
    "beginner": (
        "CEFR A1-A2. Use only very common words and short simple sentences "
        "(6-12 words). Define any useful new word in parentheses right after it."
    ),
    "intermediate": (
        "CEFR B1-B2. Natural everyday English, short-to-medium sentences "
        "(10-16 words). Introduce a few useful idioms and gently explain them."
    ),
    "advanced": (
        "CEFR C1-C2. Rich, natural, expressive English with varied sentence length. "
        "Highlight advanced vocabulary and nuance."
    ),
}


def build_draft_prompt(topic: str, level: str, target_per_min: int = 9) -> str:
    """Build the instruction for the LLM to draft a learner script (pure)."""
    guide = _LEVEL_GUIDE.get(level, _LEVEL_GUIDE["beginner"])
    return (
        "You are a scriptwriter for a faceless YouTube English-learning podcast.\n"
        "The channel is calm, warm, and beautiful — slow narration learners can read along with.\n"
        f"Write an engaging, gentle narration script about: {topic}\n\n"
        f"LEVEL: {guide}\n\n"
        "STRUCTURE:\n"
        "- Open with a warm, friendly hook that sparks curiosity (a question or a relatable moment).\n"
        "- Then 6-12 short teaching beats. Each beat: one clear idea or useful phrase, "
        "with a tiny example in everyday life. New words are explained simply.\n"
        "- End with a warm, encouraging payoff that invites the learner to keep practising.\n\n"
        "RULES:\n"
        f"- One sentence (or one short idea) per segment; aim near {target_per_min} segments/min.\n"
        "- Kind, encouraging, second-person ('you'). Beautiful, simple English. No markdown in text.\n"
        "- No stage directions, no headers inside the text — just the spoken line.\n\n"
        "OUTPUT: Return ONLY JSON of this exact shape (no prose, no code fences):\n"
        "{\n"
        '  "title": "A short warm episode title",\n'
        '  "segments": [\n'
        '    {"id": "S01", "kind": "hook", "text": "..."},\n'
        '    {"id": "S02", "kind": "body", "text": "..."}\n'
        "  ]\n"
        "}\n"
        "Ids are S01, S02, ... in order. kind is one of hook|body|payoff|outro."
    )


def _strip_fence(text: str) -> str:
    text = text.strip()
    fence = re.search(r"```(?:json)?\s*(.*?)```", text, re.DOTALL)
    if fence:
        return fence.group(1).strip()
    start, end = text.find("{"), text.rfind("}")
    if start != -1 and end != -1:
        return text[start : end + 1]
    return text


def _parse_draft_json(raw: str) -> dict:
    """Parse the model's JSON reply tolerantly (strips code fences / surrounding prose)."""
    text = _strip_fence(raw)
    try:
        data = json.loads(text)
    except json.JSONDecodeError as exc:
        raise GeminiError(f"could not parse draft JSON: {exc}") from exc

    if not isinstance(data, dict) or "segments" not in data:
        raise GeminiError("draft JSON missing 'segments'")
    segments = data["segments"]
    if not isinstance(segments, list) or not segments:
        raise GeminiError("draft JSON 'segments' must be a non-empty list")
    for seg in segments:
        if not all(k in seg for k in ("id", "kind", "text")):
            raise GeminiError(f"draft segment missing id/kind/text: {seg}")
    data.setdefault("title", "Untitled")
    return data


def draft_script(
    topic: str,
    *,
    level: str = "beginner",
    model: str = DEFAULT_SCRIPT_MODEL,
    target_per_min: int = 9,
    api_key: str | None = None,
) -> dict:
    """Draft a segmented learner script for *topic*. Returns {title, segments:[...]}."""
    prompt = build_draft_prompt(topic, level, target_per_min)
    raw = generate_text(prompt, model=model, api_key=api_key)
    return _parse_draft_json(raw)


def render_script_md(title: str, segments: list[dict]) -> str:
    """Render draft segments into script.md text (parseable by script_parser)."""
    lines = [f"# {title}", ""]
    for seg in segments:
        lines.append(f"## {seg['id']} · {seg.get('kind', 'body')}")
        lines.append(seg["text"].strip())
        lines.append("")
    return "\n".join(lines).rstrip() + "\n"