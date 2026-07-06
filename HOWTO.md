# How to make a new episode (manual script)

Follow these steps every time. You write the script yourself — no AI drafting.

---

## STEP 1 — Create the project folder

```bash
epod new ep-02
```

This makes `projects/ep-02/` with `project.yaml`, `script.md`, and empty
`assets/  audio/  clips/  build/  out/` folders.

(Use any name you like instead of `ep-02`.)

---

## STEP 2 — Write your script by hand

Open `projects/ep-02/script.md` and replace everything with ONE segment:

```markdown
# Your Episode Title

## S01 · full
Write your first sentence here.
Then your next sentence.
Keep each sentence short and simple.
End every sentence with . ! or ?
You are doing wonderfully.
```

Rules for a good script:
- **One `## S01 · full` block** — put the whole script under it (one segment).
- **One sentence per line.** End each with `.` `!` or `?` — captions break there.
- **Keep sentences short** (good for learners and for caption lines).
- **No `(notes)` in brackets** — the voice will read them out loud awkwardly.
- Plain words only. No markdown, no headings inside the text.

---

## STEP 3 — Put your cover image

Save your picture as:

```
projects/ep-02/assets/cover.png
```

Use a 1920x1080 (16:9) image. This one picture is shown for the whole video.

---

## STEP 3b — Put your own narration audio (recommended)

Gemini's TTS voice is not good enough, so record/generate the narration yourself
and drop the whole-episode file here:

```
projects/ep-02/assets/narration.wav      (or .mp3 / .m4a / .aac / .flac / .ogg / .opus)
```

When this file exists, the pipeline **skips Gemini TTS entirely** and uses your audio.
It is normalised to `build/narration.wav`, and captions are transcribed straight from
YOUR voice, so they stay in perfect sync.

- One file for the whole episode (not one per segment).
- Make sure `script.md` matches what you actually say — the captions come from the
  audio (whisper), but the script still defines the segments/pacing.
- If you DON'T drop an audio file, the pipeline falls back to Gemini TTS as before.

---

## STEP 4 — Check the settings (usually no change needed)

Open `projects/ep-02/project.yaml` and set the title. These lines are the
important ones (copy them from episode-01 if missing):

```yaml
title: Your Episode Title
voice: Kore                       # calm female voice
tts_model: gemini-3.1-flash-tts-preview
speaking_style: >
  Speak at a calm, warm pace — about 0.95x normal speed, smooth and unhurried,
  like a kind English teacher reading a bedtime story.
caption_engine: karaoke           # gold word-by-word captions
whisper_model: base
visualizer: true                  # gold sound bars
viz_color: "0xFFD700"
```

---

## STEP 5 — Build the video

```bash
epod assemble ep-02
```

This does everything: voice → cover clip → captions → sound bars → final video.
If you supplied `assets/narration.wav` it uses that; otherwise it makes **one** Gemini
TTS call (free tier allows ~10 per day).

Your finished video appears at:

```
projects/ep-02/out/ep-02.mp4
```

---

## If you change the script or the voice speed later

The voice file is saved and reused. To force a fresh voice, delete the build
files first, then build again:

```bash
rm -rf projects/ep-02/build projects/ep-02/clips projects/ep-02/out
epod assemble ep-02
```

(If you only changed the caption look or the sound bars — NOT the script or
speed — you don't need to delete anything. Just run `epod assemble ep-02`
again; it keeps the same voice and only redraws.)

---

## Quick checklist

1. `epod new <name>`
2. Write `script.md` (one `## S01 · full` block, short sentences)
3. Put `assets/cover.png`
4. Put `assets/narration.wav` (your own voice — skips Gemini TTS)
5. Set `title` in `project.yaml`
6. `epod assemble <name>`
7. Watch `out/<name>.mp4`
```
