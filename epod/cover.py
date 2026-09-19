"""Cover clip rendering: build the ffmpeg command, then (optionally) run it.

The single cover image is turned into a clip of an EXACT duration (the segment's TTS
audio length) so that, after concat, video and audio stay aligned to the final beat.
A slow, gentle Ken Burns push makes the still image feel alive without distracting from
the narration/captions.

``cover_cmd`` is pure (returns an arg list) so the exact ffmpeg invocation is unit-
testable without rendering. ``render_clip`` runs it.
"""

from __future__ import annotations

from pathlib import Path

from . import ffmpeg, motion

DEFAULT_PRESCALE_W = 8000


def frame_count(duration_s: float, fps: int) -> int:
    """Frames for *duration_s* at *fps* (at least 1)."""
    return max(1, round(duration_s * fps))


def cover_cmd(
    image: Path | str,
    out: Path | str,
    *,
    duration_s: float,
    fps: int,
    size: str,
    motion_name: str,
    max_zoom: float,
    index: int = 0,
    prescale_w: int = DEFAULT_PRESCALE_W,
) -> list[str]:
    """Build the ffmpeg command that turns the cover image into one segment's clip.

    *size* is ``"WxH"`` (e.g. ``"1920x1080"``). *motion_name* may be ``"alternate"``
    (resolved against *index*) or a concrete preset. Returns the argument list only.
    """
    resolved = motion.resolve_motion(motion_name, index)
    if resolved == "still":
        w, h = size.split("x")
        vf = f"scale={w}:{h}:force_original_aspect_ratio=decrease,pad={w}:{h}:(ow-iw)/2:(oh-ih)/2"
        return [
            "ffmpeg",
            "-y",
            "-loop",
            "1",
            "-framerate",
            str(fps),
            "-i",
            str(image),
            "-vf",
            vf,
            "-t",
            f"{duration_s:.4f}",
            "-c:v",
            "libx264",
            "-pix_fmt",
            "yuv420p",
            "-an",
            str(out),
        ]

    n = frame_count(duration_s, fps)
    z, x, y = motion.zoompan_expr(resolved, n, max_zoom)

    vf = f"scale={prescale_w}:-2,zoompan=z='{z}':x='{x}':y='{y}':d={n}:s={size}:fps={fps}"
    return [
        "ffmpeg",
        "-y",
        "-i",
        str(image),
        "-vf",
        vf,
        "-frames:v",
        str(n),
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-an",
        str(out),
    ]


def render_clip(
    image: Path | str,
    out: Path | str,
    *,
    duration_s: float,
    fps: int = 30,
    size: str = "1920x1080",
    motion_name: str = "zoom_in",
    max_zoom: float = 1.12,
    index: int = 0,
    prescale_w: int = DEFAULT_PRESCALE_W,
) -> Path:
    """Render a single cover clip to *out* and return its path."""
    cmd = cover_cmd(
        image,
        out,
        duration_s=duration_s,
        fps=fps,
        size=size,
        motion_name=motion_name,
        max_zoom=max_zoom,
        index=index,
        prescale_w=prescale_w,
    )
    ffmpeg.run(cmd)
    return Path(out)