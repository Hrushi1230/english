"""Caption generation — produce an SRT to burn into the final video.

Three engines (config ``caption_engine``):
- ``whisper`` — transcribe the concatenated narration with faster-whisper for
  phrase-level / word-level timing. Best sync for read-along learning. Lazy-imported.
- ``segment`` — one cue per script segment, timed from the per-segment audio durations
  (``build/timing.json``). Deterministic, no dependencies, no network. Fallback.
- ``none``    — no captions.

Pure helpers (timestamp/SRT formatting, segment cues) are unit-testable; the whisper
path is integration-only.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

DEFAULT_WHISPER_MODEL = "base"

# Maximum characters per caption line before we split (readability for learners).
MAX_CHARS_PER_LINE = 42
MAX_LINES_PER_CUE = 2

# Karaoke layout: wrap each cue to at most two lines of ~28 chars; a cue holds a
# whole short sentence (break on . ! ?) unless it would exceed two lines.
KARAOKE_LINE_CHARS = 28
KARAOKE_MAX_LINES = 2
KARAOKE_CUE_CHARS = KARAOKE_LINE_CHARS * KARAOKE_MAX_LINES  # 56


@dataclass(frozen=True)
class Cue:
    start: float
    end: float
    text: str


@dataclass(frozen=True)
class Word:
    """One spoken word with its own start/end — the unit for karaoke highlighting."""
    text: str
    start: float
    end: float


# Warm-gold karaoke look (research: word-level highlighting + high contrast helps learners).
# ASS colours are &HAABBGGRR (alpha, blue, green, red).
KARAOKE_PRIMARY = "&H0000D7FF"   # gold  — colour a word turns AS it is spoken
KARAOKE_SECONDARY = "&H00FFFFFF"  # white — colour of words not yet spoken
KARAOKE_OUTLINE = "&H00202020"    # near-black outline for contrast on any background
KARAOKE_FONT = "Arial"
KARAOKE_FONTSIZE = 56  # large, calm, readable for learners (PlayRes 1920x1080)


def format_timestamp(seconds: float) -> str:
    """Format seconds as an SRT timestamp ``HH:MM:SS,mmm``."""
    ms_total = int(round(max(0.0, seconds) * 1000))
    hours, ms_total = divmod(ms_total, 3_600_000)
    minutes, ms_total = divmod(ms_total, 60_000)
    secs, ms = divmod(ms_total, 1000)
    return f"{hours:02d}:{minutes:02d}:{secs:02d},{ms:03d}"


def _split_lines(text: str, max_chars: int = MAX_CHARS_PER_LINE, max_lines: int = MAX_LINES_PER_CUE) -> str:
    """Wrap *text* into at most *max_lines* lines of ~*max_chars* chars (word-aware)."""
    words = text.split()
    lines: list[str] = []
    cur = ""
    for w in words:
        cand = f"{cur} {w}".strip()
        if len(cand) <= max_chars or not cur:
            cur = cand
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    if len(lines) > max_lines:
        # Merge the tail into the last allowed line to keep cue count stable.
        lines = lines[:max_lines - 1] + [" ".join(lines[max_lines - 1:])]
    return "\n".join(lines)


def to_srt(cues: list[Cue]) -> str:
    """Render cues as SRT text."""
    blocks = []
    for i, c in enumerate(cues, start=1):
        body = _split_lines(c.text) if "\n" not in c.text else c.text
        blocks.append(f"{i}\n{format_timestamp(c.start)} --> {format_timestamp(c.end)}\n{body}\n")
    return "\n".join(blocks)


def write_srt(cues: list[Cue], path: Path | str) -> Path:
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(to_srt(cues), encoding="utf-8")
    return path


def segment_cues(segments: list, timing: dict[str, float]) -> list[Cue]:
    """One cue per segment, timed by the cumulative per-segment narration durations."""
    cues: list[Cue] = []
    clock = 0.0
    for seg in segments:
        dur = timing.get(seg.id)
        if dur is None:
            continue
        text = " ".join(seg.text.split())
        cues.append(Cue(clock, clock + dur, text))
        clock += dur
    return cues


def whisper_cues(audio_path: Path | str, *, model_size: str = DEFAULT_WHISPER_MODEL) -> list[Cue]:
    """Transcribe *audio_path* with faster-whisper (lazy import). Integration path.

    Uses ``word_timestamps=True`` and groups words into short readable phrases so the
    on-screen caption highlights in small, learnable chunks — ideal for read-along.
    """
    from faster_whisper import WhisperModel

    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    segments_iter, _info = model.transcribe(str(audio_path), word_timestamps=True)

    cues: list[Cue] = []
    chunk: list[str] = []
    start_t: float | None = None
    end_t: float = 0.0

    def flush() -> None:
        nonlocal chunk, start_t, end_t
        if chunk and start_t is not None:
            cues.append(Cue(start_t, end_t, " ".join(chunk)))
        chunk = []
        start_t = None

    for seg in segments_iter:
        for w in (seg.words or []):
            txt = w.word.strip()
            if not txt:
                continue
            if start_t is None:
                start_t = w.start
            chunk.append(txt)
            end_t = w.end
            # Break a phrase when it gets long enough, or on sentence-ending punctuation.
            joined = " ".join(chunk)
            if len(joined) >= MAX_CHARS_PER_LINE or txt.endswith((".", "!", "?", ",", ";")):
                flush()
        flush()
    return cues


def whisper_word_phrases(
    audio_path: Path | str, *, model_size: str = DEFAULT_WHISPER_MODEL
) -> list[list[Word]]:
    """Transcribe with per-word timestamps, grouped into short read-along phrases.

    Same chunking rule as :func:`whisper_cues` (break on length or sentence
    punctuation) but keeps each word's individual timing so the caption can
    highlight word-by-word (karaoke) instead of a whole phrase at once.
    """
    from faster_whisper import WhisperModel

    model = WhisperModel(model_size, device="cpu", compute_type="int8")
    segments_iter, _info = model.transcribe(str(audio_path), word_timestamps=True)

    phrases: list[list[Word]] = []
    chunk: list[Word] = []

    def flush() -> None:
        nonlocal chunk
        if chunk:
            phrases.append(chunk)
        chunk = []

    for seg in segments_iter:
        for w in (seg.words or []):
            txt = w.word.strip()
            if not txt:
                continue
            chunk.append(Word(txt, float(w.start), float(w.end)))
            joined = " ".join(x.text for x in chunk)
            # New cue at a sentence end, or when it would overflow two lines.
            if txt.endswith((".", "!", "?")) or len(joined) >= KARAOKE_CUE_CHARS:
                flush()
        flush()
    return phrases


def _ass_timestamp(seconds: float) -> str:
    """Format seconds as an ASS timestamp ``H:MM:SS.cc`` (centiseconds)."""
    cs_total = int(round(max(0.0, seconds) * 100))
    hours, cs_total = divmod(cs_total, 360_000)
    minutes, cs_total = divmod(cs_total, 6_000)
    secs, cs = divmod(cs_total, 100)
    return f"{hours:d}:{minutes:02d}:{secs:02d}.{cs:02d}"


# Caption anchor (PlayRes 1920x1080): horizontal centre, 10px above vertical centre.
KARAOKE_POS_X = 960
KARAOKE_POS_Y = 530  # 540 (centre) - 10px up


def _wrap_words(words: list[Word]) -> list[list[Word]]:
    """Split a cue's words into at most two lines of ~KARAOKE_LINE_CHARS chars."""
    lines: list[list[Word]] = [[]]
    length = 0
    for w in words:
        add = len(w.text) + (1 if lines[-1] else 0)
        if lines[-1] and length + add > KARAOKE_LINE_CHARS and len(lines) < KARAOKE_MAX_LINES:
            lines.append([])
            length = 0
            add = len(w.text)
        lines[-1].append(w)
        length += add
    return lines


def _karaoke_line(words: list[Word], *, tail: float = 0.35) -> str:
    """Build one ASS Dialogue line whose words fill with gold in sync with speech."""
    start = words[0].start
    end = words[-1].end + tail
    # \kf fill duration (centiseconds) for each word = time until the next word starts.
    cs = {
        id(w): max(1, int(round(((words[i + 1].start if i + 1 < len(words) else w.end) - w.start) * 100)))
        for i, w in enumerate(words)
    }
    parts: list[str] = [f"{{\\pos({KARAOKE_POS_X},{KARAOKE_POS_Y})}}"]
    rows = _wrap_words(words)
    for r, row in enumerate(rows):
        for i, w in enumerate(row):
            clean = w.text.replace("{", "(").replace("}", ")")
            sep = "" if i == len(row) - 1 else " "
            parts.append(f"{{\\kf{cs[id(w)]}}}{clean}{sep}")
        if r < len(rows) - 1:
            parts.append("\\N")  # ASS hard line break -> second line
    return (
        f"Dialogue: 0,{_ass_timestamp(start)},{_ass_timestamp(end)},"
        f"Default,,0,0,0,,{''.join(parts)}"
    )


def to_ass_karaoke(phrases: list[list[Word]]) -> str:
    """Render word-timed phrases as an ASS file with warm-gold karaoke highlighting."""
    header = (
        "[Script Info]\n"
        "ScriptType: v4.00+\n"
        "PlayResX: 1920\n"
        "PlayResY: 1080\n"
        "WrapStyle: 0\n"  # smart wrap -> at most two balanced lines
        "ScaledBorderAndShadow: yes\n"
        "\n"
        "[V4+ Styles]\n"
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, "
        "OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, "
        "ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, "
        "MarginL, MarginR, MarginV, Encoding\n"
        f"Style: Default,{KARAOKE_FONT},{KARAOKE_FONTSIZE},{KARAOKE_PRIMARY},"
        f"{KARAOKE_SECONDARY},{KARAOKE_OUTLINE},&H64000000,1,0,0,0,100,100,0,0,"
        "1,3,1,5,120,120,0,1\n"  # Alignment 5 = middle-centre; outline 3, shadow 1
        "\n"
        "[Events]\n"
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, "
        "Effect, Text\n"
    )
    lines = [_karaoke_line(p) for p in phrases if p]
    return header + "\n".join(lines) + "\n"


def write_ass(phrases: list[list[Word]], path: Path | str) -> Path:
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(to_ass_karaoke(phrases), encoding="utf-8")
    return path


def generate(
    engine: str,
    *,
    segments: list,
    timing: dict[str, float],
    audio_path: Path | str,
    out_srt: Path | str,
    model_size: str = DEFAULT_WHISPER_MODEL,
) -> Path | None:
    """Dispatch on *engine*; write the caption file and return its path (None for 'none').

    ``karaoke`` writes an ``.ass`` file (word-by-word highlighting); the others write SRT.
    """
    if engine == "none":
        return None
    if engine == "karaoke":
        phrases = whisper_word_phrases(audio_path, model_size=model_size)
        return write_ass(phrases, Path(out_srt).with_suffix(".ass"))
    if engine == "whisper":
        cues = whisper_cues(audio_path, model_size=model_size)
    elif engine == "segment":
        cues = segment_cues(segments, timing)
    else:
        raise ValueError(f"unknown caption engine {engine!r}")
    return write_srt(cues, out_srt)