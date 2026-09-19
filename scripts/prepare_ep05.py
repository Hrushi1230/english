import re
import shutil
from pathlib import Path

# 1. Project Directory Setup
ep5_dir = Path("project/ep-05")
assets_dir = ep5_dir / "assets"
audio_dir = ep5_dir / "audio"
build_dir = ep5_dir / "build"
clips_dir = ep5_dir / "clips"
out_dir = ep5_dir / "out"

for d in [assets_dir, audio_dir, build_dir, clips_dir, out_dir]:
    d.mkdir(parents=True, exist_ok=True)

# 2. Copy Cover Image
cover_src = Path("project/ep-04/assets/cover.png")
if not cover_src.exists():
    cover_src = Path("templates/bgimage.png")

cover_dest = assets_dir / "cover.png"
if not cover_dest.exists() and cover_src.exists():
    shutil.copy2(cover_src, cover_dest)
    print(f"Copied cover image to {cover_dest}")

# 3. Create project.yaml
project_yaml_content = """title: "A Day at College — Real English You Actually Need"
level: beginner

# --- Audio & Speech Configuration ---
tts_provider: elevenlabs
speech_speed: 0.82
dialogue_voices:
  aanya: "EXAVITQu4vr4xnSDxMaL"  # Sarah (Warm, calm, clear female voice)
  arjun: "nPczCjzI2devNBz1zQrb"  # Brian (Deep, friendly, comforting male voice)

# --- Visual Layout on bgimage.png ---
default_motion: still
resolution: 1920x1080
fps: 30

# --- Captions Specification ---
caption_engine: remotion
font_family: "Instrument Sans Bold"
font_size: 60
text_color: "#FFF7ED"
text_stroke: "5px #4A302A"
pill_color: "#E9798D"
active_text_color: "#FFFFFF"
max_lines: 2
max_words_per_line: 5

# --- Bottom Audio Waveform ---
visualizer: true
viz_color: "0xE9798D"             # Matching pink pill
viz_style: wave
viz_position: bottom
viz_width_ratio: 0.46
viz_height: 80
viz_offset_bottom: 36
"""
(ep5_dir / "project.yaml").write_text(project_yaml_content, encoding="utf-8")

# 4. Parse episode-05-story-script.md
raw = Path("episode-05-story-script.md").read_text(encoding="utf-8")
raw = raw.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')

# Split off the phrases section and audio notes
script_body = raw.split("# NATURAL PHRASES USED IN THE STORY")[0]

blocks = []
count = 0
pattern = r"###\s+(AANYA|ARJUN)\s*\n+(.*?)(?=\n###|\n##|\n#|\n---|\Z)"

for match in re.finditer(pattern, script_body, re.DOTALL):
    count += 1
    speaker = match.group(1).upper()
    body = match.group(2).strip()
    raw_lines = [l.strip() for l in body.splitlines() if l.strip()]

    # Filter out standalone '...' lines which represent pauses for listeners
    spoken_lines = [
        l for l in raw_lines
        if l != "..." and not (l.startswith("[") and l.endswith("]"))
    ]
    spoken_text = " ".join(spoken_lines)

    # Detect if this block is followed by a listener pause
    # (i.e. body contains a standalone '...' line)
    has_listener_pause = any(l == "..." for l in raw_lines)
    pause_ms = 2500 if has_listener_pause else 450

    blocks.append((count, speaker, spoken_text, pause_ms, raw_lines))

# 5. Generate project/ep-05/script.md and elevenlabs_script.txt
out_script = [
    "# PODCAST — EPISODE 05\n",
    "## Episode Title\nA Day at College — Real English You Actually Need\n",
    "## Target Duration\n8–9 minutes\n",
    "## Format\nTwo-host slow English podcast\n\n---\n\n# SCRIPT\n",
]

out_txt = []
total_words = 0
total_chars = 0

for b in blocks:
    num, spk, txt, pause_ms, lines = b
    fname = f"{num:03d}_{spk.lower()}.mp3"
    delivery = "warm, conversational" if spk == "AANYA" else "casual, curious"

    out_script.append(f"### AUDIO {num:03d}")
    out_script.append(f"**Speaker:** {spk}  ")
    out_script.append(f"**File:** `{fname}`  ")
    out_script.append(f"**Delivery:** {delivery}\n")
    out_script.append("**Text:**\n")
    out_script.append(txt + "\n")
    out_script.append(f"**Pause after:** {pause_ms}ms\n")
    out_script.append("---\n")

    name_display = "Aanya" if spk == "AANYA" else "Arjun"
    out_txt.append(f"{name_display}: {txt}\n")

    total_words += len(txt.split())
    total_chars += len(txt)

(ep5_dir / "script.md").write_text("\n".join(out_script), encoding="utf-8")
(ep5_dir / "elevenlabs_script.txt").write_text("\n".join(out_txt), encoding="utf-8")

print(f"Successfully prepared Episode 05:")
print(f"  Total blocks: {len(blocks)}")
print(f"  Total words:  {total_words}")
print(f"  Total chars:  {total_chars}")
print(f"  Estimated narration runtime: ~{total_words / 105:.1f} minutes")
print(f"  Output files:")
print(f"    - {ep5_dir / 'project.yaml'}")
print(f"    - {ep5_dir / 'script.md'}")
print(f"    - {ep5_dir / 'elevenlabs_script.txt'}")
