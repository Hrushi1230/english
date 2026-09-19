#!/usr/bin/env python3
"""Automated Remotion renderer for Episode 07 with word-level forced alignment."""

import json
import math
import os
import shutil
import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from epod import ffmpeg
from epod.paths import ProjectPaths
from epod.remotion_align import export_remotion_captions

def render_ep07():
    paths = ProjectPaths.for_slug("ep-07")
    narration_wav = paths.build / "narration.wav"
    if not narration_wav.exists():
        raise FileNotFoundError(f"Missing master audio: {narration_wav}. Run synthesize_ep07.py first!")

    duration = ffmpeg.ffprobe_duration(narration_wav)
    fps = 30
    duration_frames = math.ceil(duration * fps)
    print(f"Master audio duration: {duration:.2f}s ({duration/60:.2f} min), total content frames: {duration_frames}")

    # 1. Word-level forced alignment via faster-whisper
    captions_json = paths.build / "captions.json"
    if not captions_json.exists():
        print(f"Generating word-level forced alignment captions at: {captions_json}...")
        export_remotion_captions(narration_wav, captions_json, model_size="base")
    else:
        print(f"Using existing captions at: {captions_json}")

    # 2. Sync assets to intro/public for Remotion
    intro_dir = REPO_ROOT / "intro"
    public_dir = intro_dir / "public"
    public_dir.mkdir(parents=True, exist_ok=True)

    captions_src_dir = intro_dir / "src" / "captions"
    captions_src_dir.mkdir(parents=True, exist_ok=True)
    shutil.copy2(captions_json, captions_src_dir / "captions_ep07.json")

    shutil.copy2(captions_json, public_dir / "captions_ep07.json")
    shutil.copy2(narration_wav, public_dir / "narration_ep07.wav")
    cover_img = paths.cover_image()
    shutil.copy2(cover_img, public_dir / "bgimage.png")
    print("Assets synchronized to intro/public/ and intro/src/captions/")

    # 3. Read cues from captions_ep07.json
    cues_data = json.loads(captions_json.read_text(encoding="utf-8"))
    print(f"Loaded {len(cues_data)} caption chunks.")

    # 4. Write props for Remotion
    props = {
        "coverImage": "bgimage.png",
        "audioFile": "narration_ep07.wav",
        "cues": cues_data,
        "contentDurationInFrames": duration_frames
    }
    props_json_path = intro_dir / "ep07_props.json"
    props_json_path.write_text(json.dumps(props, ensure_ascii=False), encoding="utf-8")

    # 5. Render Remotion video
    out_mp4 = paths.out / "ep-07.mp4"
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    print(f"Rendering Remotion composition to: {out_mp4}...")

    # Intro is 300 frames (10.0s @ 30fps)
    total_frames = 300 + duration_frames

    cmd = [
        "npx", "remotion", "render",
        "src/index.ts", "Episode7Video",
        str(out_mp4.resolve()),
        f"--props={props_json_path.resolve()}",
        f"--duration-in-frames={total_frames}",
        "--scale=1",
        "--concurrency=12",
    ]

    print(f"Executing: {' '.join(cmd)}")
    res = subprocess.run(cmd, cwd=str(intro_dir), shell=True)
    if res.returncode != 0:
        raise RuntimeError(f"Remotion render failed with exit code {res.returncode}")

    if not out_mp4.exists():
        raise FileNotFoundError(f"Output video missing: {out_mp4}")

    final_dur = ffmpeg.ffprobe_duration(out_mp4)
    size_mb = out_mp4.stat().st_size / (1024 * 1024)
    print("\n" + "=" * 60)
    print("  EPISODE 07 PRODUCTION COMPLETE!")
    print(f"  Final Video: {out_mp4.resolve()}")
    print(f"  Duration:    {final_dur:.2f}s ({final_dur/60:.2f} min)")
    print(f"  File Size:   {size_mb:.2f} MB")
    print("=" * 60 + "\n")

if __name__ == "__main__":
    render_ep07()
