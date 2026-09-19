"""Assemble the final episode: TTS -> cover clips -> captions -> concat -> burn-in.

This is the only module that touches the whole project. It is a thin orchestrator over
the pure modules (gemini, cover, captions, ffmpeg) so the hard parts stay testable.

Pipeline:
  1. Parse the script into segments.
  2. For each segment: synthesize TTS WAV, probe its real duration, render a cover clip
     of exactly that duration (so audio+video stay in lockstep).
  3. Concat all clips -> silent video; concat all WAVs -> narration audio.
  4. Generate captions (whisper on the narration, or per-segment fallback).
  5. Mux narration (+ optional music bed) and burn captions into the final MP4.

Every step is resumable: if the output of a step already exists it is skipped, so
re-running after a failure continues from where it left off.
"""

from __future__ import annotations

import json
import os
import shutil
from dataclasses import dataclass
from pathlib import Path

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

from . import captions, cover, elevenlabs, ffmpeg, gemini, script_parser
from .config import ProjectConfig
from .paths import ProjectPaths


@dataclass
class AssembleReport:
    slug: str
    segments: int
    total_duration_s: float
    final_video: Path
    captions: Path | None


def _list_concat_inputs(paths: list[Path]) -> str:
    """Build the concat-demuxer file list text.

    Uses absolute, POSIX-style paths so ffmpeg resolves them correctly
    regardless of where the concat list file itself lives.
    """
    return "".join(f"file '{p.resolve().as_posix()}'\n" for p in paths)


def _concat_media(inputs: list[Path], out: Path, *, copy: bool = True) -> Path:
    """Concatenate homogeneous media files via ffmpeg's concat demuxer."""
    out.parent.mkdir(parents=True, exist_ok=True)
    list_file = out.with_suffix(".txt")
    list_file.write_text(_list_concat_inputs(inputs), encoding="utf-8")
    cmd = ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(list_file)]
    if copy:
        cmd += ["-c", "copy"]
    cmd += [str(out)]
    ffmpeg.run(cmd)
    return out


def _probe_durations(paths: list[Path]) -> dict[str, float]:
    return {p.stem: ffmpeg.ffprobe_duration(p) for p in paths}


def chunk_text(text: str, max_length: int = 1500) -> list[str]:
    """Split text into chunks of roughly max_length characters, preferring sentence boundaries."""
    paragraphs = text.split('\n')
    chunks = []
    current_chunk = []
    current_length = 0
    
    for p in paragraphs:
        p = p.strip()
        if not p:
            continue
        if current_length + len(p) > max_length and current_chunk:
            chunks.append("\n".join(current_chunk))
            current_chunk = [p]
            current_length = len(p)
        else:
            current_chunk.append(p)
            current_length += len(p) + 1
            
    if current_chunk:
        chunks.append("\n".join(current_chunk))
    return chunks


def synthesize_all(
    paths: ProjectPaths, cfg: ProjectConfig, segments: list[script_parser.Segment]
) -> dict[str, float]:
    """Produce ``build/narration.wav`` and return {seg_id: duration_seconds}.

    Audio source, in order of preference:
      1. An existing ``build/narration.wav`` (resumable — reused as-is).
      2. A user-supplied track at ``assets/narration.*`` (bring-your-own voice) —
         normalised to WAV, Gemini TTS skipped entirely.
      3. Gemini TTS over the script text (chunked to avoid API limits/hangs).
    """
    narration_wav = paths.build / "narration.wav"
    narration_wav.parent.mkdir(parents=True, exist_ok=True)
    if not narration_wav.exists():
        user_audio = paths.narration_audio()
        if user_audio is not None:
            ffmpeg.convert_to_wav(user_audio, narration_wav)
            total = ffmpeg.ffprobe_duration(narration_wav)
            per_seg = round(total / len(segments), 4)
            return {seg.id: per_seg for seg in segments}

        # Check for structured dialogue / audio blocks in script.md
        blocks = (
            script_parser.load_audio_blocks(paths.script_md)
            if paths.script_md.exists()
            else []
        )
        if blocks:
            audio_dir = paths.audio
            missing = [b for b in blocks if not (audio_dir / b.file_name).exists()]
            if missing and cfg.tts_provider == "elevenlabs":
                api_key = os.environ.get("ELEVENLABS_API_KEY", "")
                if not api_key:
                    raise RuntimeError("ELEVENLABS_API_KEY not set in environment or .env")
                elevenlabs.synthesize_dialogue_blocks(
                    blocks,
                    api_key=api_key,
                    audio_dir=audio_dir,
                    voice_map=cfg.dialogue_voices,
                    speed=cfg.speech_speed,
                )

            # Stitch all available blocks with pauses
            elevenlabs.stitch_audio_blocks(blocks, audio_dir=audio_dir, out_wav=narration_wav)
            total = ffmpeg.ffprobe_duration(narration_wav)
            per_seg = round(total / len(segments), 4)
            return {seg.id: per_seg for seg in segments}

        full_text = "\n".join(seg.text for seg in segments)
        chunks = chunk_text(full_text, max_length=1500)
        
        chunk_wavs = []
        for i, chunk in enumerate(chunks):
            chunk_wav = paths.build / f"chunk_{i:03d}.wav"
            if not chunk_wav.exists():
                gemini.synthesize_segment(
                    chunk,
                    chunk_wav,
                    voice=cfg.voice,
                    model=cfg.tts_model,
                    style=cfg.speaking_style,
                )
            chunk_wavs.append(chunk_wav)
            
        if len(chunk_wavs) == 1:
            shutil.copy2(chunk_wavs[0], narration_wav)
        elif chunk_wavs:
            _concat_media(chunk_wavs, narration_wav, copy=True)

    total = ffmpeg.ffprobe_duration(narration_wav)
    per_seg = round(total / len(segments), 4)
    return {seg.id: per_seg for seg in segments}


def render_all_clips(
    paths: ProjectPaths,
    cfg: ProjectConfig,
    segments: list[script_parser.Segment],
    timing: dict[str, float],
) -> list[Path]:
    """Render one cover clip per segment, reusing the single cover image."""
    cover_img = paths.cover_image()
    clips: list[Path] = []
    for i, seg in enumerate(segments):
        out = paths.clip_mp4(seg.id)
        if not out.exists():
            motion = seg.motion or cfg.default_motion
            cover.render_clip(
                cover_img,
                out,
                duration_s=timing[seg.id],
                fps=cfg.fps,
                size=cfg.size,
                motion_name=motion,
                max_zoom=cfg.max_zoom,
                index=i,
            )
        clips.append(out)
    return clips


def build_captions(
    paths: ProjectPaths,
    cfg: ProjectConfig,
    segments: list[script_parser.Segment],
    timing: dict[str, float],
    narration_wav: Path,
) -> Path | None:
    """Generate the SRT captions file for the episode."""
    if cfg.caption_engine == "none":
        return None
    if cfg.caption_engine == "karaoke":
        ass_path = paths.captions_srt.with_suffix(".ass")
        if ass_path.exists() and ass_path.stat().st_size > 100:
            return ass_path
    elif paths.captions_srt.exists() and paths.captions_srt.stat().st_size > 100:
        return paths.captions_srt

    return captions.generate(
        cfg.caption_engine,
        segments=segments,
        timing=timing,
        audio_path=narration_wav,
        out_srt=paths.captions_srt,
        model_size=cfg.whisper_model,
    )


def _subtitle_filter(srt: Path) -> str:
    """The ffmpeg subtitles filter string for an SRT or self-styled ASS file."""
    # Escape colons/backslashes in the path for the subtitles filter on Windows.
    sub_path = str(srt).replace("\\", "/").replace(":", r"\:")
    if srt.suffix.lower() == ".ass":
        # ASS carries its own [V4+ Styles] (warm-gold karaoke, middle-centred).
        return f"subtitles='{sub_path}'"
    # Plain SRT: apply a readable, centred learner style at burn time.
    style = (
        "FontName=Arial,FontSize=16,PrimaryColour=&H00FFFFFF,"
        "OutlineColour=&H00000000,BackColour=&H80000000,Bold=1,BorderStyle=3,"
        "Outline=2,Shadow=1,Alignment=5,MarginV=0"
    )
    return f"subtitles='{sub_path}':force_style='{style}'"


def _burn_cmd(
    silent_video: Path,
    narration: Path,
    srt: Path | None,
    out: Path,
    *,
    music: Path | None = None,
    music_gain_db: float = -24.0,
    size: str = "1920x1080",
    visualizer: bool = False,
    viz_color: str = "0xFFD700",
    viz_style: str = "wave",
    viz_position: str = "bottom",
    viz_width_ratio: float = 0.50,
    viz_height: int = 95,
    viz_offset_bottom: int = 40,
) -> list[str]:
    """Build the final mux+burn ffmpeg command (pure).

    When *visualizer* is set:
      - *viz_position*: 'bottom' places the wave/bars near the bottom margin (Y~925),
        leaving the middle wide open for centered karaoke captions. 'center' places it
        in the lower-center gap (Y~670).
      - *viz_style*: 'wave' generates a smooth continuous voice waveform (showwaves),
        'bars' generates an EQ frequency spectrum (showfreqs).
    """
    cmd = ["ffmpeg", "-y", "-i", str(silent_video), "-i", str(narration)]
    if music:
        cmd += ["-i", str(music)]

    w, h = size.split("x")
    iw, ih = int(w), int(h)

    # --- video chain: scale/pad -> burn captions ---
    vparts = [
        f"[0:v]scale={w}:{h}:force_original_aspect_ratio=decrease",
        f"pad={w}:{h}:(ow-iw)/2:(oh-ih)/2",
    ]
    if srt:
        vparts.append(_subtitle_filter(srt))
    video_chain = ",".join(vparts)

    fc: list[str] = []
    if visualizer:
        if viz_position == "bottom":
            bar_w = int(iw * viz_width_ratio)
            bar_h = viz_height
            bx = (iw - bar_w) // 2
            by = ih - bar_h - viz_offset_bottom  # cleanly positioned between desks
        else:  # center
            bar_w = int(iw * 0.54)
            bar_h = 240
            bx = (iw - bar_w) // 2
            by = int(ih * 0.62)

        fc.append(f"{video_chain}[base]")
        if viz_style == "wave":
            # Continuous voice waveform line that pulses in real time with spoken words
            fc.append(
                f"[1:a]volume=3.5,showwaves=s={bar_w}x{bar_h}:mode=cline:colors={viz_color}:scale=cbrt,"
                f"format=rgba,colorkey=0x000000:0.30:0.10,colorchannelmixer=aa=0.95,"
                f"split[wavefg][wavesh]"
            )
            fc.append("[wavesh]colorchannelmixer=rr=0:gg=0:bb=0[shadow]")
            fc.append(f"[base][shadow]overlay={bx + 3}:{by + 3}[t1]")
            fc.append(f"[t1][wavefg]overlay={bx}:{by}:format=auto[vout]")
            vmap = "[vout]"
        else:  # bars
            n_bars = 48 if viz_position == "bottom" else 56
            fc.append(
                f"[1:a]volume=5.0,showfreqs=s={n_bars}x{bar_h}:mode=bar:ascale=cbrt:"
                f"fscale=log:win_size=2048:colors={viz_color},"
                f"scale={bar_w}:{bar_h}:flags=neighbor,format=rgba,"
                f"colorkey=0x000000:0.30:0.10,colorchannelmixer=aa=0.95,"
                f"split[barsfg][barssh]"
            )
            fc.append("[barssh]colorchannelmixer=rr=0:gg=0:bb=0[shadow]")  # black copy
            fc.append(f"[base][shadow]overlay={bx + 3}:{by + 3}[t1]")
            fc.append(f"[t1][barsfg]overlay={bx}:{by}:format=auto[vout]")
            vmap = "[vout]"
    else:
        fc.append(f"{video_chain}[vout]")
        vmap = "[vout]"

    # --- audio chain ---
    if music:
        fc.append(
            f"[1:a]aresample=async=1:first_pts=0[a0];"
            f"[2:a]volume={music_gain_db}dB,aloop=loop=-1:size=2e9[a1];"
            f"[a0][a1]amix=inputs=2:duration=first:dropout_transition=0[aout]"
        )
        amap = "[aout]"
    else:
        amap = "1:a"

    cmd += ["-filter_complex", ";".join(fc), "-map", vmap, "-map", amap]
    cmd += [
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "30",
        "-c:a", "aac", "-b:a", "192k", "-shortest",
        str(out),
    ]
    return cmd


def assemble(paths: ProjectPaths, cfg: ProjectConfig, *, force: bool = False) -> AssembleReport:
    """Run the full assembly pipeline for one project. Resumable unless *force*."""
    if force and paths.out.exists():
        shutil.rmtree(paths.out, ignore_errors=True)
    for d in paths.subdirs():
        d.mkdir(parents=True, exist_ok=True)

    segments = script_parser.load_segments(paths.script_md)

    # 1) TTS + per-segment durations
    timing = synthesize_all(paths, cfg, segments)
    (paths.timing_json).parent.mkdir(parents=True, exist_ok=True)
    paths.timing_json.write_text(
        json.dumps(timing, indent=2), encoding="utf-8"
    )

    # 2) cover clips (one image, exact-duration per segment)
    clips = render_all_clips(paths, cfg, segments, timing)

    # 3) concat silent video; narration.wav already written by synthesize_all
    silent_video = paths.build / "silent.mp4"
    _concat_media(clips, silent_video, copy=True)
    narration_wav = paths.build / "narration.wav"

    # 4) captions
    srt = build_captions(paths, cfg, segments, timing, narration_wav)

    # 5) final mux + burn-in
    music_path = Path(cfg.music) if cfg.music else None
    cmd = _burn_cmd(
        silent_video,
        narration_wav,
        srt,
        paths.final_video,
        music=music_path if music_path and music_path.exists() else None,
        music_gain_db=cfg.music_gain_db,
        size=cfg.size,
        visualizer=cfg.visualizer,
        viz_color=cfg.viz_color,
        viz_style=getattr(cfg, "viz_style", "wave"),
        viz_position=getattr(cfg, "viz_position", "bottom"),
        viz_width_ratio=getattr(cfg, "viz_width_ratio", 0.50),
        viz_height=getattr(cfg, "viz_height", 95),
        viz_offset_bottom=getattr(cfg, "viz_offset_bottom", 40),
    )
    ffmpeg.run(cmd)

    total = ffmpeg.ffprobe_duration(paths.final_video)
    return AssembleReport(
        slug=paths.slug,
        segments=len(segments),
        total_duration_s=round(total, 2),
        final_video=paths.final_video,
        captions=srt,
    )