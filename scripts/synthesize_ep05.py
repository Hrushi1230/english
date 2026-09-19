import os
import sys
from pathlib import Path
from dotenv import load_dotenv

load_dotenv()

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from epod import elevenlabs, script_parser
from epod.config import load_config
from epod.paths import ProjectPaths

paths = ProjectPaths.for_slug("ep-05")
cfg = load_config(paths.project_yaml)
api_key = os.environ.get("ELEVENLABS_API_KEY", "")

if not api_key:
    raise ValueError("Missing ELEVENLABS_API_KEY in environment or .env")

blocks = script_parser.load_audio_blocks(paths.script_md)
print(f"Loaded {len(blocks)} dialogue blocks for {paths.slug}.")

print("Synthesizing dialogue turns with ElevenLabs...")
elevenlabs.synthesize_dialogue_blocks(
    blocks,
    api_key=api_key,
    audio_dir=paths.audio,
    voice_map=cfg.dialogue_voices,
    speed=cfg.speech_speed,
)

narration_wav = paths.build / "narration.wav"
print(f"Stitching {len(blocks)} audio blocks into {narration_wav}...")
elevenlabs.stitch_audio_blocks(blocks, audio_dir=paths.audio, out_wav=narration_wav)

print(f"Master narration audio created at: {narration_wav.resolve()}")
