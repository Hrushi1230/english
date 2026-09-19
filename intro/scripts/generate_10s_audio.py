import os
import requests
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("ELEVENLABS_API_KEY")

headers = {
    "xi-api-key": api_key,
    "Content-Type": "application/json"
}

def generate_sfx(prompt, filename, duration_seconds=3.0):
    url = "https://api.elevenlabs.io/v1/sound-generation"
    payload = {
        "text": prompt,
        "duration_seconds": duration_seconds,
        "prompt_influence": 0.4
    }
    print(f"Generating SFX: {filename}...")
    try:
        res = requests.post(url, json=payload, headers=headers)
        if res.status_code == 200:
            out_path = os.path.join("public", "audio", filename)
            with open(out_path, "wb") as f:
                f.write(res.content)
            print(f"Saved: {out_path} ({len(res.content)} bytes)")
        else:
            print(f"Failed {filename}: {res.status_code} - {res.text}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    generate_sfx(
        "delicate Japanese calligraphy brush stroke on textured washi paper, subtle ink sweep foley",
        "foley_brush.mp3",
        duration_seconds=2.5
    )
    generate_sfx(
        "soft warm Japanese singing bowl tone, gentle temple chime harmonic resonance, peaceful calm decay",
        "logo_chime.mp3",
        duration_seconds=3.5
    )
