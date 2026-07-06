"""Thin ffmpeg/ffprobe helpers: run commands and probe durations.

Isolated so the rest of the package builds *pure* argument lists (testable) and only
this module actually shells out.
"""

from __future__ import annotations

import shutil
import subprocess
from pathlib import Path


class FFmpegError(RuntimeError):
    """Raised when an ffmpeg/ffprobe invocation fails."""


def have(tool: str) -> bool:
    """True if *tool* (e.g. 'ffmpeg' / 'ffprobe') is on PATH."""
    return shutil.which(tool) is not None


def run(cmd: list[str], *, cwd: Path | str | None = None) -> None:
    """Run an ffmpeg command, raising :class:`FFmpegError` with stderr on failure."""
    proc = subprocess.run(
        cmd,
        cwd=str(cwd) if cwd else None,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    if proc.returncode != 0:
        raise FFmpegError(
            f"command failed ({proc.returncode}): {' '.join(cmd)}\n{proc.stderr[-2000:]}"
        )


def ffprobe_duration(path: Path | str) -> float:
    """Return media duration in seconds via ffprobe."""
    cmd = [
        "ffprobe",
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        str(path),
    ]
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if proc.returncode != 0:
        raise FFmpegError(f"ffprobe failed for {path}:\n{proc.stderr[-1000:]}")
    try:
        return float(proc.stdout.strip())
    except ValueError as exc:
        raise FFmpegError(f"ffprobe returned non-numeric duration for {path}") from exc


def convert_to_wav(
    src: Path | str, out: Path | str, *, rate: int = 24000, channels: int = 1
) -> Path:
    """Normalise any audio file to a 16-bit PCM WAV at *rate*/*channels*.

    Used to accept a user-supplied narration track (mp3/m4a/wav/...) and turn it into the
    canonical ``build/narration.wav`` the rest of the pipeline (captions, mux) expects.
    """
    out = Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    run(
        [
            "ffmpeg", "-y", "-i", str(src),
            "-ac", str(channels), "-ar", str(rate),
            "-c:a", "pcm_s16le", str(out),
        ]
    )
    return out


def make_test_image(
    out: Path | str, *, pattern: str = "testsrc2", size: str = "1280x720"
) -> Path:
    """Generate a synthetic test image (used by `demo`, no network)."""
    out = Path(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    run(
        [
            "ffmpeg",
            "-y",
            "-f",
            "lavfi",
            "-i",
            f"{pattern}=size={size}",
            "-frames:v",
            "1",
            str(out),
        ]
    )
    return out
