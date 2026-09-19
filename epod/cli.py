"""epod CLI — a faceless English-learning podcast video pipeline.

Subcommands:
  doctor   Check ffmpeg/ffprobe + Python deps + GEMINI_API_KEY.
  new      Scaffold a new project from templates.
  draft    Use Gemini to draft a learner script from a topic -> script.md.
  cover    Generate/refine the single cover image prompt + (optionally) a placeholder.
  tts      Synthesize narration WAVs for all segments.
  render   Render the cover clips (one per segment, exact-duration).
  captions Generate captions (whisper/segment) from the narration.
  assemble Run tts -> render -> captions -> mux+burn -> final MP4.
  demo     Build a tiny no-network demo project (ffmpeg test image) to verify the toolchain.

Run ``epod <command> -h`` for per-command options.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from . import __version__, captions, cover, ffmpeg, gemini, script_parser
from .assemble import assemble
from .config import ProjectConfig, load_config
from .paths import ProjectPaths, templates_dir


# --------------------------------------------------------------------------- #
# helpers
# --------------------------------------------------------------------------- #

def _load(paths: ProjectPaths) -> tuple[ProjectConfig, list[script_parser.Segment]]:
    cfg = load_config(paths.project_yaml)
    segs = script_parser.load_segments(paths.script_md)
    return cfg, segs


def _resolve_project(args: argparse.Namespace) -> ProjectPaths:
    base = Path(args.base) if getattr(args, "base", None) else None
    return ProjectPaths.for_slug(args.slug, base=base)


def _ok(msg: str) -> None:
    print(f"[ok] {msg}")


def _err(msg: str) -> None:
    print(f"[error] {msg}", file=sys.stderr)


# --------------------------------------------------------------------------- #
# doctor
# --------------------------------------------------------------------------- #

def cmd_doctor(args: argparse.Namespace) -> int:
    print("epod doctor — checking your environment\n")
    ok = True

    for tool in ("ffmpeg", "ffprobe"):
        present = ffmpeg.have(tool)
        print(f"  {'OK ' if present else 'MISSING'} {tool}")
        ok = ok and present

    deps = {
        "yaml": "pyyaml",
        "google.genai": "google-genai",
        "dotenv": "python-dotenv",
        "faster_whisper": "faster-whisper",
    }
    print("\nPython dependencies (optional ones only needed for some commands):")
    for mod, pkg in deps.items():
        try:
            __import__(mod)
            print(f"  OK      {pkg}")
        except ImportError:
            print(f"  missing {pkg}  (pip install {pkg})")

    import os
    try:
        from dotenv import load_dotenv
        load_dotenv(override=False)
    except ImportError:
        pass
    key = os.environ.get("GEMINI_API_KEY")
    print("\nGEMINI_API_KEY:", "set" if key else "NOT SET (needed for draft/tts)")

    print(f"\nepod {__version__}")
    return 0 if ok else 1


# --------------------------------------------------------------------------- #
# new
# --------------------------------------------------------------------------- #

def cmd_new(args: argparse.Namespace) -> int:
    paths = _resolve_project(args)
    if paths.root.exists() and any(paths.root.iterdir()):
        _err(f"project dir not empty: {paths.root}")
        return 1
    for d in paths.subdirs():
        d.mkdir(parents=True, exist_ok=True)

    tpl = templates_dir()
    src = tpl / "project.yaml"
    if src.exists():
        paths.project_yaml.write_text(src.read_text(encoding="utf-8"), encoding="utf-8")
    else:
        paths.project_yaml.write_text("title: New Episode\n", encoding="utf-8")
    src = tpl / "script.md"
    if src.exists():
        paths.script_md.write_text(src.read_text(encoding="utf-8"), encoding="utf-8")
    else:
        paths.script_md.write_text("# New Episode\n\n## S01 · hook\nHello.\n", encoding="utf-8")
    _ok(f"created project at {paths.root}")
    print("Next: epod draft <slug> --topic '...'  (or edit script.md by hand)")
    return 0


# --------------------------------------------------------------------------- #
# draft
# --------------------------------------------------------------------------- #

def cmd_draft(args: argparse.Namespace) -> int:
    paths = _resolve_project(args)
    cfg = load_config(paths.project_yaml) if paths.project_yaml.exists() else ProjectConfig()
    print(f"Drafting a {cfg.level} script for: {args.topic}")
    data = gemini.draft_script(args.topic, level=cfg.level, model=cfg.script_model)
    paths.script_md.write_text(
        gemini.render_script_md(data["title"], data["segments"]), encoding="utf-8"
    )
    _ok(f"wrote {paths.script_md} ({len(data['segments'])} segments, title={data['title']!r})")
    return 0


# --------------------------------------------------------------------------- #
# cover
# --------------------------------------------------------------------------- #

def cmd_cover(args: argparse.Namespace) -> int:
    paths = _resolve_project(args)
    cfg = load_config(paths.project_yaml)
    prompt = cfg.cover_prompt
    if args.refine:
        print("Refining cover prompt with Gemini...")
        prompt = gemini.refine_cover_prompt(cfg.cover_prompt, model=cfg.script_model)
    paths.prompts_md.parent.mkdir(parents=True, exist_ok=True)
    paths.prompts_md.write_text(f"# Cover prompt\n\n{prompt}\n", encoding="utf-8")
    _ok(f"wrote cover prompt -> {paths.prompts_md}")

    if args.placeholder:
        out = paths.cover_image()
        ffmpeg.make_test_image(out, pattern="testsrc2", size="1920x1080")
        _ok(f"wrote placeholder cover -> {out}")
        print("Replace it with your beautiful real image, then run `epod assemble`.")
    return 0


# --------------------------------------------------------------------------- #
# tts
# --------------------------------------------------------------------------- #

def cmd_tts(args: argparse.Namespace) -> int:
    paths = _resolve_project(args)
    cfg, segs = _load(paths)
    from .assemble import synthesize_all
    timing = synthesize_all(paths, cfg, segs)
    paths.timing_json.write_text(json.dumps(timing, indent=2), encoding="utf-8")
    total = sum(timing.values())
    _ok(f"synthesized {len(segs)} segments ({total:.1f}s) -> {paths.audio}")
    return 0


# --------------------------------------------------------------------------- #
# render
# --------------------------------------------------------------------------- #

def cmd_render(args: argparse.Namespace) -> int:
    paths = _resolve_project(args)
    cfg, segs = _load(paths)
    timing = json.loads(paths.timing_json.read_text(encoding="utf-8")) if paths.timing_json.exists() else {}
    if not timing:
        _err("timing.json missing; run `epod tts` first")
        return 1
    from .assemble import render_all_clips
    clips = render_all_clips(paths, cfg, segs, timing)
    _ok(f"rendered {len(clips)} cover clips -> {paths.clips}")
    return 0


# --------------------------------------------------------------------------- #
# captions
# --------------------------------------------------------------------------- #

def cmd_captions(args: argparse.Namespace) -> int:
    paths = _resolve_project(args)
    cfg, segs = _load(paths)
    timing = json.loads(paths.timing_json.read_text(encoding="utf-8")) if paths.timing_json.exists() else {}
    narration = paths.build / "narration.wav"
    if not narration.exists():
        _err("no narration audio found; run `epod tts` first")
        return 1
    srt = captions.generate(
        cfg.caption_engine,
        segments=segs,
        timing=timing,
        audio_path=narration,
        out_srt=paths.captions_srt,
        model_size=cfg.whisper_model,
    )
    _ok(f"captions -> {srt or 'none'}")
    return 0


# --------------------------------------------------------------------------- #
# assemble
# --------------------------------------------------------------------------- #

def cmd_assemble(args: argparse.Namespace) -> int:
    paths = _resolve_project(args)
    cfg = load_config(paths.project_yaml)
    report = assemble(paths, cfg, force=args.force)
    _ok(
        f"assembled {report.slug}: {report.segments} segments, "
        f"{report.total_duration_s:.1f}s -> {report.final_video}"
    )
    return 0


def cmd_voices(args: argparse.Namespace) -> int:
    import os
    from . import elevenlabs
    api_key = os.environ.get("ELEVENLABS_API_KEY", "")
    if not api_key:
        _err("ELEVENLABS_API_KEY not found in environment or .env")
        return 1
    try:
        voices = elevenlabs.list_account_voices(api_key)
        print(f"\nElevenLabs Voices ({len(voices)} available in your account):")
        print(f"{'Voice ID':<22} | {'Name':<35} | {'Category':<12} | {'Gender':<8}")
        print("-" * 85)
        for v in voices:
            vid = v.get("voice_id", "")
            name = v.get("name", "")[:35]
            cat = v.get("category", "")[:12]
            labels = v.get("labels", {}) or {}
            gender = labels.get("gender", "")
            print(f"{vid:<22} | {name:<35} | {cat:<12} | {gender:<8}")
        return 0
    except Exception as exc:
        _err(str(exc))
        return 1


# --------------------------------------------------------------------------- #
# demo (no network)
# --------------------------------------------------------------------------- #

def cmd_demo(args: argparse.Namespace) -> int:
    slug = args.slug or "demo"
    paths = ProjectPaths.for_slug(slug)
    print(f"Building a no-network demo project: {slug}")
    for d in paths.subdirs():
        d.mkdir(parents=True, exist_ok=True)

    paths.script_md.write_text(
        "# epod demo\n\n"
        "## S01 · hook\nWelcome to your English learning moment.\n\n"
        "## S02 · body\nTake a slow breath. Read along with me.\n\n"
        "## S03 · payoff\nYou are doing great. See you next time.\n",
        encoding="utf-8",
    )
    ffmpeg.make_test_image(paths.cover_image(), pattern="testsrc2", size="1920x1080")
    paths.project_yaml.write_text(
        "title: epod demo\n"
        "voice: Kore\n"
        "caption_engine: segment\n"
        "default_motion: still\n"
        "max_zoom: 1.12\n",
        encoding="utf-8",
    )

    segs = script_parser.load_segments(paths.script_md)
    for seg in segs:
        ffmpeg.run([
            "ffmpeg", "-y", "-f", "lavfi", "-i",
            f"sine=frequency=330:duration=3", "-ac", "1", "-ar", "24000",
            str(paths.audio_wav(seg.id)),
        ])
    import json as _json
    timing = {seg.id: ffmpeg.ffprobe_duration(paths.audio_wav(seg.id)) for seg in segs}
    paths.timing_json.write_text(_json.dumps(timing, indent=2), encoding="utf-8")

    cfg = load_config(paths.project_yaml)
    report = assemble(paths, cfg, force=True)
    _ok(f"demo ready -> {report.final_video}  ({report.total_duration_s:.1f}s)")
    print("Open it to verify the static cover + middle captions burn-in work end-to-end.")
    return 0


# --------------------------------------------------------------------------- #
# main
# --------------------------------------------------------------------------- #

def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        prog="epod",
        description="Faceless English-learning podcast video pipeline.",
    )
    p.add_argument("--version", action="version", version=f"epod {__version__}")
    sub = p.add_subparsers(dest="command", required=True)

    sub.add_parser("doctor", help="check environment").set_defaults(func=cmd_doctor)

    np = sub.add_parser("new", help="scaffold a new project")
    np.add_argument("slug")
    np.add_argument("--base", help="projects base dir (default ./projects)")
    np.set_defaults(func=cmd_new)

    dp = sub.add_parser("draft", help="draft a learner script from a topic")
    dp.add_argument("slug")
    dp.add_argument("--topic", required=True, help="episode topic")
    dp.add_argument("--base")
    dp.set_defaults(func=cmd_draft)

    cp = sub.add_parser("cover", help="write cover prompt + optional placeholder image")
    cp.add_argument("slug")
    cp.add_argument("--refine", action="store_true", help="use Gemini to refine the prompt")
    cp.add_argument("--placeholder", action="store_true", help="write a testsrc placeholder cover")
    cp.add_argument("--base")
    cp.set_defaults(func=cmd_cover)

    tp = sub.add_parser("tts", help="synthesize narration WAVs")
    tp.add_argument("slug")
    tp.add_argument("--base")
    tp.set_defaults(func=cmd_tts)

    rp = sub.add_parser("render", help="render cover clips")
    rp.add_argument("slug")
    rp.add_argument("--base")
    rp.set_defaults(func=cmd_render)

    cap = sub.add_parser("captions", help="generate captions")
    cap.add_argument("slug")
    cap.add_argument("--base")
    cap.set_defaults(func=cmd_captions)

    ap = sub.add_parser("assemble", help="full pipeline -> final MP4")
    ap.add_argument("slug")
    ap.add_argument("--force", action="store_true", help="clear out/ before assembling")
    ap.add_argument("--base")
    ap.set_defaults(func=cmd_assemble)

    prod = sub.add_parser("produce", help="full pipeline 1-shot production (alias for assemble)")
    prod.add_argument("slug")
    prod.add_argument("--force", action="store_true", help="clear out/ before producing")
    prod.add_argument("--base")
    prod.set_defaults(func=cmd_assemble)

    vp = sub.add_parser("voices", help="list available ElevenLabs voices in your account")
    vp.set_defaults(func=cmd_voices)

    demo = sub.add_parser("demo", help="build a no-network test project")
    demo.add_argument("--slug", default="demo")
    demo.set_defaults(func=cmd_demo)

    return p


def main(argv: list[str] | None = None) -> int:
    try:
        from dotenv import load_dotenv
        load_dotenv(override=True)
    except ImportError:
        pass

    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        return args.func(args)
    except KeyboardInterrupt:
        _err("interrupted")
        return 130
    except Exception as exc:  # noqa: BLE001
        _err(str(exc))
        return 1


if __name__ == "__main__":
    raise SystemExit(main())