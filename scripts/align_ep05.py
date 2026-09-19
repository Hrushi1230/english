from epod.remotion_align import export_remotion_captions
import json
from pathlib import Path

audio_path = Path("project/ep-05/build/narration.wav")
out_path = Path("project/ep-05/build/captions.json")

if not audio_path.exists():
    raise FileNotFoundError(f"Missing master audio: {audio_path}. Run synthesize_ep05.py first!")

print(f"Transcribing {audio_path} with word-level timestamps...")
export_remotion_captions(audio_path, out_path, model_size="base")

cues = json.loads(out_path.read_text(encoding="utf-8"))
print(f"Successfully generated {len(cues)} caption chunks.")
for c in cues[:5]:
    c_id = c["id"]
    s = c["start"]
    e = c["end"]
    print(f"Chunk {c_id} ({s}s -> {e}s):")
    for l in c["lines"]:
        words_txt = " ".join(w["text"] for w in l)
        print(f"   {words_txt}")
