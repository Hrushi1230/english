import sys
sys.path.insert(0, r"C:\Users\hrkes\Desktop\English")
from epod.script_parser import load_segments
from epod.gemini import generate_pcm
import yaml

with open(r"C:\Users\hrkes\Desktop\English\projects\ep-02\project.yaml", "r", encoding="utf-8") as f:
    cfg = yaml.safe_load(f)

segments = load_segments(r"C:\Users\hrkes\Desktop\English\projects\ep-02\script.md")
full_text = "\n".join(seg.text for seg in segments)

model = cfg.get("tts_model")
style = cfg.get("speaking_style")
voice = cfg.get("voice")

print(f"Model: {model}")
print(f"Text length: {len(full_text)}")
print(f"Segments: {len(segments)}")

try:
    generate_pcm(full_text, voice=voice, model=model, style=style)
    print("SUCCESS")
except Exception as e:
    print(f"FAILED: {e}")
