# epod - a faceless English-learning podcast video pipeline

Turn a topic into a slow, warm English-learning episode:

**topic -> Gemini-drafted learner script -> Gemini narration -> one beautiful static cover image with a gentle Ken Burns push -> word-level burned captions -> finished 16:9 MP4**

Built for a **faceless** channel: you never appear on camera. One gorgeous still image carries the whole video while a calm narrator speaks slowly so learners can read along with perfectly synced captions.

> Adapted from the [`catoon`](https://github.com/Hrushi1230/catoon) pipeline, specialised for a **single static cover image** and **learner-paced narration**.

---

## Why this design

| Your goal | How epod does it |
|---|---|
| Faceless channel | One static cover image, reused for every segment. No camera, no talking head. |
| Beautiful language | Gemini drafts a warm, level-appropriate script (beginner to advanced). |
| Slow, warm narration | Gemini TTS with a calm voice (`Kore`) + a `speaking_style` prompt. |
| Caption-audio sync | `faster-whisper` transcribes the **real narration** for word-level cues. A no-dependency per-segment fallback is included. |
| One best image | A single `assets/cover.png` with a slow, gentle zoom (`max_zoom: 1.12`) - meditative, not distracting. |

---

## Requirements

- **Python 3.11+**
- **ffmpeg + ffprobe** on your PATH
- A **Google Gemini API key** (https://aistudio.google.com/apikey) - for drafting scripts and TTS narration
- *(Optional)* `faster-whisper` for word-level captions (skip it to use the per-segment fallback)

---

## Install

```bash
cd c:\Users\hrkes\Desktop\English
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
pip install -e .          # installs the `epod` command
```

Copy your key:

```bash
copy .env.example .env
# then edit .env and set GEMINI_API_KEY=...
```

Check everything is wired up:

```bash
epod doctor
```

---

## Quick start (a real episode)

```bash
# 1) Scaffold a project (creates projects/my-first-episode/)
epod new my-first-episode

# 2) Draft a slow, beginner script from a topic
epod draft my-first-episode --topic "a calm morning routine"

# 3) Put your beautiful cover image at:
#    projects/my-first-episode/assets/cover.png
#    (or generate a placeholder to test the pipeline)
epod cover my-first-episode --placeholder

# 4) Build the final video (TTS -> clips -> captions -> mux+burn)
epod assemble my-first-episode
```

The finished video lands at `projects/my-first-episode/out/my-first-episode.mp4`.

### No-network smoke test

Before using your API key, verify the whole ffmpeg pipeline works:

```bash
epod demo
# -> projects/demo/out/demo.mp4
```

This builds a tiny episode using a synthetic test image and tone audio (no Gemini, no whisper) so you can confirm cover motion + caption burn-in render correctly.

---

## The workflow, step by step

Every command is also runnable on its own - `assemble` just chains them.

| Step | Command | What happens |
|---|---|---|
| 1 | `epod new <slug>` | Scaffolds `projects/<slug>/` with template `project.yaml` + `script.md`. |
| 2 | `epod draft <slug> --topic "..."` | Gemini writes a level-appropriate, segmented learner script to `script.md`. |
| 3 | `epod cover <slug> [--refine] [--placeholder]` | Writes/refines the cover prompt to `assets/PROMPTS.md`; `--placeholder` drops in a test image. |
| 4 | `epod tts <slug>` | Synthesizes one WAV per segment; records real durations in `build/timing.json`. |
| 5 | `epod render <slug>` | Renders one cover clip per segment, **each exactly as long as its audio** (sync!). |
| 6 | `epod captions <slug>` | Generates `build/captions.srt` (whisper word-level, or per-segment fallback). |
| 7 | `epod assemble <slug>` | Runs 4 to 6, then muxes narration (+ optional music) and burns captions to `out/<slug>.mp4`. |

All steps are **resumable**: if an output already exists it is skipped, so a mid-run failure just continues on re-run. Use `--force` to start clean.

---

## Project layout

```
projects/<slug>/
+-- project.yaml     # voice, level, motion, captions, music...
+-- script.md        # ## S01 . hook \n narration...
+-- assets/
|   +-- cover.png    # THE one beautiful image
|   +-- PROMPTS.md   # the cover prompt
+-- audio/           # S01.wav, S02.wav ... (generated)
+-- clips/           # S01.mp4, S02.mp4 ... (generated)
+-- build/           # timing.json, captions.srt, silent.mp4, narration.wav
+-- out/             # <slug>.mp4  <- the final episode
```

---

## Configuration (`project.yaml`)

```yaml
title: Slow English - A Calm Day
level: beginner                 # beginner | intermediate | advanced

voice: Kore                     # calm, warm narrator
speaking_style: >
  Read aloud slowly and warmly, like a kind English teacher helping a beginner.
  Pause gently between ideas. Enunciate every word clearly.

cover_prompt: >
  a serene cozy reading nook by a window at golden hour, soft warm light,
  open book and a steaming cup of tea, painterly digital art, 16:9

resolution: 1920x1080
fps: 30
default_motion: zoom_in         # zoom_in | zoom_out | pan_lr | pan_rl | still | alternate
max_zoom: 1.12                  # very gentle, meditative

caption_engine: whisper         # whisper (best sync) | segment (fallback) | none
whisper_model: base

# music: assets/music.mp3       # optional bed
# music_gain_db: -24.0
```

### Per-segment motion override

In `script.md`, a single segment can use a different motion:

```markdown
## S03 . body {motion=pan_lr}
The first word is "serene"...
```

---

## Captions

Good captions are the heart of a read-along learning channel. Two engines:

- **`whisper`** (default, recommended): transcribes the **actual narration audio** with `faster-whisper` using `word_timestamps=True`, then groups words into short, readable phrases. Sync is tight because it listens to what was really spoken.
- **`segment`** (fallback, no dependencies): one cue per script segment, timed from the per-segment audio durations in `build/timing.json`. Less precise but fully deterministic and needs no model download.

Captions are burned in with a learner-friendly style: bold white text, dark outline, semi-transparent box, centered near the bottom.

---

## Tips for the best result

1. **One truly beautiful image.** Spend your effort here - it carries the whole video. A warm, calm, painterly scene works best. 16:9, at least 1920x1080.
2. **Keep `max_zoom` low** (1.10-1.15). The motion should feel like breathing, not panning.
3. **Slow narration.** The `speaking_style` prompt already asks for slow, clear speech; you can tune it further in `project.yaml`.
4. **Use `whisper` captions** for real sync. The `base` model is a good speed/accuracy balance; use `small` for harder words.
5. **Add a soft music bed** (`music: assets/music.mp3`) at a low gain (-24 dB) for atmosphere without competing with the voice.

---

## License

MIT
