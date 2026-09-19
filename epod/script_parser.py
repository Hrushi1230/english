"""Parse ``script.md`` into an ordered list of segments.

Format (see templates/script.md)::

    # Episode Title

    ## S01 · hook {motion=zoom_in}
    narration prose for this beat...

    ## S02 · body
    next beat...

Rules:
- A line starting with ``## `` begins a new segment; its prose runs until the next heading.
- Heading = ``<id>`` optionally followed by ``· <kind>`` and/or ``{motion=<preset>}``.
- ``kind`` defaults to ``body``; ``motion`` defaults to None (use the project default).
- Anything before the first ``## `` heading (H1 title, comments) is ignored.
- Duplicate ids, an empty id, an invalid motion, or zero segments raise ScriptParseError.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from pathlib import Path

# The motions a per-segment override may name (mirrors config.MOTIONS).
VALID_MOTIONS: frozenset[str] = frozenset(
    {"zoom_in", "zoom_out", "pan_lr", "pan_rl", "still", "alternate"}
)

_HEADING = re.compile(r"^##\s+(.+?)\s*$")
_MOTION_TAG = re.compile(r"\{motion=([a-z_]+)\}")
_SEPARATOR = "·"  # "·" middle dot


class ScriptParseError(ValueError):
    """Raised when script.md is malformed."""


@dataclass(frozen=True)
class Segment:
    id: str
    kind: str
    text: str
    motion: str | None = None

    @property
    def word_count(self) -> int:
        return len(self.text.split())

    def estimated_seconds(self, words_per_minute: float = 110.0) -> float:
        """Rough narration length at *words_per_minute* (default 110 wpm = slow learner pace)."""
        return self.word_count / (words_per_minute / 60.0)


def _build_segment(header: str, body_lines: list[str]) -> Segment:
    motion: str | None = None
    tag = _MOTION_TAG.search(header)
    if tag:
        motion = tag.group(1)
        if motion not in VALID_MOTIONS:
            raise ScriptParseError(
                f"invalid motion {motion!r} in heading {header!r}; "
                f"expected one of {sorted(VALID_MOTIONS)}"
            )
        header = _MOTION_TAG.sub("", header).strip()

    if _SEPARATOR in header:
        id_part, kind_part = header.split(_SEPARATOR, 1)
        seg_id = id_part.strip()
        kind = kind_part.strip() or "body"
    else:
        seg_id = header.strip()
        kind = "body"

    if not seg_id:
        raise ScriptParseError(f"segment heading missing an id: {header!r}")

    text = "\n".join(body_lines).strip()
    return Segment(id=seg_id, kind=kind, text=text, motion=motion)


@dataclass(frozen=True)
class AudioBlock:
    """A single dialogue turn or audio unit in a multi-speaker script."""
    id: str
    speaker: str
    file_name: str
    text: str
    pause_after_ms: int = 400
    delivery: str = ""

    @property
    def word_count(self) -> int:
        return len(self.text.split())


def parse_audio_blocks(text: str) -> list[AudioBlock]:
    """Parse structured dialogue blocks (### AUDIO XXX) from script text."""
    pattern = re.compile(
        r"###\s+AUDIO\s+(\d+)\s*\n(.*?)(?=###\s+AUDIO|\Z)",
        re.DOTALL | re.IGNORECASE,
    )
    blocks: list[AudioBlock] = []
    for match in pattern.finditer(text):
        audio_id = match.group(1)
        body = match.group(2)

        m_speaker = re.search(r"\*\*Speaker:\*\*\s*([^\n]+)", body, re.IGNORECASE)
        speaker = m_speaker.group(1).strip() if m_speaker else "SPEAKER"

        m_file = re.search(r"\*\*File:\*\*\s*[`'\"]?([^`'\"\n]+)[`'\"]?", body, re.IGNORECASE)
        file_name = m_file.group(1).strip() if m_file else f"{audio_id}_{speaker.lower()}.mp3"

        m_delivery = re.search(r"\*\*Delivery:\*\*\s*([^\n]+)", body, re.IGNORECASE)
        delivery = m_delivery.group(1).strip() if m_delivery else ""

        m_pause = re.search(r"\*\*Pause after:\*\*\s*(\d+)\s*ms", body, re.IGNORECASE)
        pause_ms = int(m_pause.group(1)) if m_pause else 400

        m_text = re.search(
            r"\*\*Text:\*\*\s*(.*?)(?=\*\*Pause after:|\Z|---)", body, re.DOTALL | re.IGNORECASE
        )
        raw_text = m_text.group(1).strip() if m_text else ""
        lines = [
            line.strip()
            for line in raw_text.splitlines()
            if line.strip() and not line.strip().startswith("---")
        ]
        speech_text = " ".join(lines).strip()

        blocks.append(
            AudioBlock(
                id=audio_id,
                speaker=speaker.upper(),
                file_name=file_name,
                text=speech_text,
                pause_after_ms=pause_ms,
                delivery=delivery,
            )
        )
    return blocks


def load_audio_blocks(path: Path | str) -> list[AudioBlock]:
    """Read and parse all audio blocks from a script.md file."""
    path = Path(path)
    if not path.exists():
        raise ScriptParseError(f"missing script: {path}")
    return parse_audio_blocks(path.read_text(encoding="utf-8"))


def parse_script(text: str) -> list[Segment]:
    """Parse raw script.md *text* into a list of :class:`Segment`."""
    # Check if script is structured with ### AUDIO blocks
    audio_blocks = parse_audio_blocks(text)
    if audio_blocks:
        full_text = "\n".join(b.text for b in audio_blocks if b.text)
        return [Segment(id="S01", kind="dialogue", text=full_text, motion="still")]

    segments: list[Segment] = []
    seen: set[str] = set()
    header: str | None = None
    body: list[str] = []

    def flush() -> None:
        nonlocal header, body
        if header is None:
            return
        seg = _build_segment(header, body)
        if seg.id in seen:
            raise ScriptParseError(f"duplicate segment id {seg.id!r}")
        seen.add(seg.id)
        segments.append(seg)
        header, body = None, []

    for line in text.splitlines():
        m = _HEADING.match(line)
        if m:
            flush()
            header = m.group(1)
        elif header is not None:
            body.append(line)
        # else: preamble before the first heading — ignored.

    flush()
    if not segments:
        raise ScriptParseError("no '## <id>' segments found in script")
    return segments


def load_segments(path: Path | str) -> list[Segment]:
    """Read and parse a script.md file."""
    path = Path(path)
    if not path.exists():
        raise ScriptParseError(f"missing script: {path}")
    return parse_script(path.read_text(encoding="utf-8"))