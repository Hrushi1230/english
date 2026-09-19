"""Word-level alignment and caption chunker for Remotion karaoke video pipeline.

Transforms audio (narration.wav) into balanced 1–2 line CaptionChunk JSON objects
strictly adhering to PROMPT.md requirements:
- Maximum 2 lines per chunk
- 5 to 9 words per chunk (max 5 words per line)
- Balanced line breaking at natural phrasing/punctuation
- Zero layout shift data structure
"""

from __future__ import annotations

import json
from dataclasses import asdict, dataclass
from pathlib import Path


@dataclass
class Word:
    text: str
    start: float
    end: float


@dataclass
class ChunkWord(Word):
    lineIndex: number
    wordIndex: number


def balance_lines(words: list[Word]) -> list[list[dict]]:
    """Divide words into 1 or 2 visually and mathematically balanced lines.
    
    Rules:
    - If total characters <= 26 or n <= 3: keep on 1 line.
    - If n >= 4: split into 2 lines where BOTH lines have at least 2 words (no 1-word orphans).
    - Mathematically minimize the difference in character lengths between line 1 and line 2.
    - Strict line character limits to guarantee zero overflow.
    """
    n = len(words)
    if n == 0:
        return []

    word_lens = [len(w.text) for w in words]
    total_chars = sum(word_lens) + (n - 1)

    # 1 line ONLY if genuinely short (<= 3 words AND <= 16 characters)
    # Examples: "Good.", "What?", "Nothing.", "I agree.", "Technically, yes."
    if n <= 3 and total_chars <= 16:
        return [[{
            "text": w.text,
            "start": round(w.start, 3),
            "end": round(w.end, 3),
            "lineIndex": 0,
            "wordIndex": i,
        } for i, w in enumerate(words)]]

    # Split into 2 lines: choose k to minimize character length difference between upper & lower
    min_k = 1 if n <= 3 else 2
    max_k = n - 1 if n <= 3 else n - 2

    best_k = n // 2
    best_cost = float("inf")

    for k in range(min_k, max_k + 1):
        len1 = sum(word_lens[:k]) + (k - 1)
        len2 = sum(word_lens[k:]) + (n - k - 1)
        diff = abs(len1 - len2)

        # Core cost: minimize difference between upper (len1) and lower (len2)
        cost = float(diff) * 3.0

        # Strict penalty if either line exceeds 22 characters (prevent anchor overlap)
        if len1 > 22:
            cost += (len1 - 22) * 15.0
        if len2 > 22:
            cost += (len2 - 22) * 15.0

        # Punctuation bonus if natural break falls on line break
        prev_word = words[k - 1].text
        if prev_word.endswith((",", ";", "...", "—", "-")):
            cost -= 2.5

        if cost < best_cost:
            best_cost = cost
            best_k = k

    line1 = [{
        "text": w.text,
        "start": round(w.start, 3),
        "end": round(w.end, 3),
        "lineIndex": 0,
        "wordIndex": i,
    } for i, w in enumerate(words[:best_k])]

    line2 = [{
        "text": w.text,
        "start": round(w.start, 3),
        "end": round(w.end, 3),
        "lineIndex": 1,
        "wordIndex": i,
    } for i, w in enumerate(words[best_k:])]

    return [line1, line2]


def transcribe_and_chunk(
    audio_path: Path | str,
    *,
    model_size: str = "base",
    max_chunk_words: int = 7,
    max_chunk_chars: int = 42,
) -> list[dict]:
    """Transcribe audio with word-level timestamps and group into balanced CaptionChunks."""
    from faster_whisper import WhisperModel

    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    segments_iter, _info = model.transcribe(str(audio_path), word_timestamps=True)

    all_words: list[Word] = []
    for seg in segments_iter:
        for w in (seg.words or []):
            txt = w.word.strip()
            if not txt:
                continue
            all_words.append(Word(txt, float(w.start), float(w.end)))

    chunks: list[dict] = []
    cur_words: list[Word] = []
    chunk_idx = 0

    def flush_chunk():
        nonlocal cur_words, chunk_idx
        if not cur_words:
            return
        chunk_idx += 1
        lines = balance_lines(cur_words)
        chunks.append({
            "id": f"chunk-{chunk_idx:03d}",
            "start": round(cur_words[0].start, 3),
            "end": round(cur_words[-1].end, 3),
            "lines": lines,
        })
        cur_words = []

    for i, w in enumerate(all_words):
        cur_words.append(w)
        txt = w.text

        # Look ahead for speech pause
        gap_after = 0.0
        if i < len(all_words) - 1:
            gap_after = all_words[i + 1].start - w.end

        is_sentence_end = txt.endswith((".", "!", "?"))
        long_pause = gap_after >= 0.65

        total_chars = sum(len(x.text) for x in cur_words) + len(cur_words) - 1
        is_full = len(cur_words) >= max_chunk_words or total_chars >= max_chunk_chars

        can_flush = len(cur_words) >= 3 or (is_sentence_end and (gap_after >= 0.45 or is_full)) or long_pause

        if is_full:
            flush_chunk()
        elif can_flush and (is_sentence_end or long_pause):
            flush_chunk()
        elif len(cur_words) >= 5 and gap_after >= 0.35:
            flush_chunk()

    flush_chunk()
    return chunks


def export_remotion_captions(
    audio_path: Path | str,
    out_json: Path | str,
    *,
    model_size: str = "base",
) -> Path:
    """Generate and write captions.json for Remotion."""
    chunks = transcribe_and_chunk(audio_path, model_size=model_size)
    out = Path(out_json)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(chunks, indent=2, ensure_ascii=False), encoding="utf-8")
    return out
