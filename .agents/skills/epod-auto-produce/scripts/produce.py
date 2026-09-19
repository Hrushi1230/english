#!/usr/bin/env python3
"""epod Automated Producer — turn script + audio into a finished podcast video in one shot.

Usage:
    python produce.py <slug> [--force] [--wave-style wave|bars] [--caption-engine karaoke|whisper]
"""

from __future__ import annotations

import argparse
import os
import shutil
import sys
from pathlib import Path

# Add repository root to python path so epod package is discoverable
REPO_ROOT = Path(__file__).resolve().parents[4]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

try:
    from dotenv import load_dotenv
    load_dotenv(REPO_ROOT / ".env")
except ImportError:
    pass

from epod import ffmpeg
from epod.assemble import assemble
from epod.config import load_config, ProjectConfig
from epod.paths import ProjectPaths, templates_dir, IMAGE_EXTS, AUDIO_EXTS


def print_step(step_num: int, total_steps: int, title: str) -> None:
    print(f"\n[Step {step_num}/{total_steps}] === {title} ===")


def produce_episode(
    slug: str,
    *,
    force: bool = False,
    wave_style: str | None = None,
    caption_engine: str | None = None,
) -> Path:
    paths = ProjectPaths.for_slug(slug)
    total_steps = 5

    # -------------------------------------------------------------------------
    # Step 1: Validate / Prepare project structure
    # -------------------------------------------------------------------------
    print_step(1, total_steps, f"Inspecting project '{slug}'")
    if not paths.root.exists():
        print(f"Creating project directory at {paths.root}")
        for d in paths.subdirs():
            d.mkdir(parents=True, exist_ok=True)
    else:
        for d in paths.subdirs():
            d.mkdir(parents=True, exist_ok=True)

    # 1a. Check project.yaml
    tpl_dir = templates_dir()
    if not paths.project_yaml.exists():
        tpl_yaml = tpl_dir / "project.yaml"
        if tpl_yaml.exists():
            shutil.copy2(tpl_yaml, paths.project_yaml)
            print(f"Initialized {paths.project_yaml} from template.")
        else:
            paths.project_yaml.write_text(
                "title: Podcast Episode\n"
                "caption_engine: karaoke\n"
                "visualizer: true\n"
                "viz_style: wave\n"
                "viz_position: bottom\n"
                "default_motion: still\n",
                encoding="utf-8",
            )

    # 1b. Check script.md / script.txt
    if not paths.script_md.exists():
        if paths.script_txt.exists():
            print(f"Formatting raw script from {paths.script_txt} into {paths.script_md}...")
            raw_text = paths.script_txt.read_text(encoding="utf-8").strip()
            formatted = f"# {slug}\n\n## S01 · full\n{raw_text}\n"
            paths.script_md.write_text(formatted, encoding="utf-8")
        else:
            tpl_script = tpl_dir / "script.md"
            if tpl_script.exists():
                shutil.copy2(tpl_script, paths.script_md)
                print(f"Initialized default script template at {paths.script_md}")
            else:
                paths.script_md.write_text(
                    f"# {slug}\n\n## S01 · full\nWelcome to our English podcast.\n",
                    encoding="utf-8",
                )
    print(f"  Script: {paths.script_md.resolve()}")

    # 1c. Check cover image
    cover_img = paths.cover_image()
    if not paths.has_cover_image():
        print(f"  Warning: No cover image found in {paths.assets}.")
        print("  Generating placeholder test image at assets/cover.png...")
        ffmpeg.make_test_image(paths.assets / "cover.png", pattern="testsrc2", size="1920x1080")
        cover_img = paths.cover_image()
    print(f"  Cover:  {cover_img.resolve()}")

    # 1d. Detect voice audio source (ElevenLabs / custom vs Gemini TTS)
    user_audio = paths.narration_audio()
    if user_audio is not None:
        print(f"  Voice:  Detected custom audio track -> {user_audio.name}")
        print("          (Gemini TTS will be skipped; using exact custom narration)")
    else:
        print("  Voice:  No assets/narration.* found; pipeline will use Gemini TTS.")

    # -------------------------------------------------------------------------
    # Step 2: Load and apply configuration overrides
    # -------------------------------------------------------------------------
    print_step(2, total_steps, "Validating settings & layout")
    cfg = load_config(paths.project_yaml)
    if wave_style:
        cfg.viz_style = wave_style
    if caption_engine:
        cfg.caption_engine = caption_engine

    print(f"  Title:          {cfg.title}")
    print(f"  Captions:       {cfg.caption_engine} (word-level karaoke in screen center)")
    print(f"  Visualizer:     {'ENABLED' if cfg.visualizer else 'DISABLED'}")
    if cfg.visualizer:
        print(f"    Style:        {cfg.viz_style} (pulsating voice waveform)" if cfg.viz_style == "wave" else f"    Style:        {cfg.viz_style} (frequency bars)")
        print(f"    Position:     {cfg.viz_position} (anchored along bottom margin)")
        print(f"    Color:        {cfg.viz_color}")

    # -------------------------------------------------------------------------
    # Step 3: Run the assembly pipeline
    # -------------------------------------------------------------------------
    print_step(3, total_steps, "Assembling video (Audio -> Captions -> Clips -> Mux)")
    report = assemble(paths, cfg, force=force)

    # -------------------------------------------------------------------------
    # Step 4: Verification & Sanity Probe
    # -------------------------------------------------------------------------
    print_step(4, total_steps, "Verifying final media file")
    if not report.final_video.exists():
        raise RuntimeError(f"Assembly completed but output video was not created: {report.final_video}")

    duration = ffmpeg.ffprobe_duration(report.final_video)
    size_mb = report.final_video.stat().st_size / (1024 * 1024)

    # -------------------------------------------------------------------------
    # Step 5: Summary
    # -------------------------------------------------------------------------
    print_step(5, total_steps, "Production Complete!")
    print("\n" + "=" * 60)
    print(f"  Episode Slug:     {slug}")
    print(f"  Output MP4:       {report.final_video.resolve()}")
    print(f"  Duration:         {duration:.1f}s ({duration/60:.1f} min)")
    print(f"  File Size:        {size_mb:.2f} MB")
    print(f"  Captions Track:   {report.captions.resolve() if report.captions else 'none'}")
    print("=" * 60 + "\n")

    return report.final_video


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Automated epod production run: script + audio -> final video."
    )
    parser.add_argument("slug", help="Project slug name (e.g. ep-02)")
    parser.add_argument("--force", action="store_true", help="Clean out/ and build/ before running")
    parser.add_argument("--wave-style", choices=["wave", "bars"], default=None, help="Audio wave style")
    parser.add_argument("--caption-engine", choices=["karaoke", "whisper", "segment", "none"], default=None)

    args = parser.parse_args()
    try:
        produce_episode(
            args.slug,
            force=args.force,
            wave_style=args.wave_style,
            caption_engine=args.caption_engine,
        )
        return 0
    except Exception as exc:
        print(f"\n[ERROR] Production failed: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
