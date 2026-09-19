import re
import shutil
from pathlib import Path

# 1. Project Directory Setup
ep7_dir = Path("project/ep-07")
assets_dir = ep7_dir / "assets"
audio_dir = ep7_dir / "audio"
build_dir = ep7_dir / "build"
clips_dir = ep7_dir / "clips"
out_dir = ep7_dir / "out"

for d in [assets_dir, audio_dir, build_dir, clips_dir, out_dir]:
    d.mkdir(parents=True, exist_ok=True)

# 2. Copy Cover Image
cover_src = Path("project/ep-06/assets/cover.png")
if not cover_src.exists():
    cover_src = Path("templates/bgimage.png")

cover_dest = assets_dir / "cover.png"
if not cover_dest.exists() and cover_src.exists():
    shutil.copy2(cover_src, cover_dest)
    print(f"Copied cover image to {cover_dest}")

# 3. Create project.yaml
project_yaml_content = """title: "Stop Running Out of Things to Say in English"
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
(ep7_dir / "project.yaml").write_text(project_yaml_content, encoding="utf-8")

# 4. Parse english-space-episode-07-script.md
raw = Path("english-space-episode-07-script.md").read_text(encoding="utf-8")
raw = raw.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')

# Split off the audio notes
script_body = raw.split("## AUDIO NOTES")[0]

blocks = []
count = 0
pattern = r"###\s+(AANYA|ARJUN)\s*\n+(.*?)(?=\n###|\n##|\n#|\n---|\Z)"

for match in re.finditer(pattern, script_body, re.DOTALL):
    speaker = match.group(1).upper()
    body = match.group(2).strip()
    raw_lines = [l.strip() for l in body.splitlines() if l.strip()]

    # Filter out standalone '...' lines which represent pauses for listeners
    spoken_lines = [
        l for l in raw_lines
        if l != "..." and not (l.startswith("[") and l.endswith("]"))
    ]
    spoken_text = " ".join(spoken_lines)
    if not spoken_text:
        continue

    count += 1
    # Detect if this block is followed by a listener pause
    has_listener_pause = any(l == "..." for l in raw_lines)
    pause_ms = 2500 if has_listener_pause else 450

    blocks.append((count, speaker, spoken_text, pause_ms, raw_lines))

# 5. Generate project/ep-07/script.md and elevenlabs_script.txt
out_script = [
    "# PODCAST — EPISODE 07\n",
    "## Episode Title\nStop Running Out of Things to Say in English\n",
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

(ep7_dir / "script.md").write_text("\n".join(out_script), encoding="utf-8")
(ep7_dir / "elevenlabs_script.txt").write_text("\n".join(out_txt), encoding="utf-8")

print(f"Successfully prepared Episode 07:")
print(f"  Total blocks: {len(blocks)}")
print(f"  Total words:  {total_words}")
print(f"  Total chars:  {total_chars}")
print(f"  Estimated narration runtime: ~{total_words / 105:.1f} minutes")
print(f"  Output files:")
print(f"    - {ep7_dir / 'project.yaml'}")
print(f"    - {ep7_dir / 'script.md'}")
print(f"    - {ep7_dir / 'elevenlabs_script.txt'}")
