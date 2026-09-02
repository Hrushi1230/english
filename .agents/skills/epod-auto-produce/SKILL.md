---
name: epod-auto-produce
description: >-
  Automates the complete end-to-end English podcast video production pipeline once the user adds
  or updates their script and narration audio (e.g. from ElevenLabs or Gemini). Validates input assets,
  configures optimal layout with bottom-anchored audio waves and middle-screen karaoke captions,
  transcribes word-level speech, renders the cover video, and builds the finished 1080p MP4.
---

# epod Auto-Produce Skill

This skill teaches the agent how to autonomously orchestrate the entire video production pipeline for any episode in the workspace (`projects/<slug>/`).

---

## When to Activate This Skill

Activate this workflow whenever:
- The user says they added or edited a script and voice audio (e.g. from ElevenLabs, a recording, or TTS).
- The user asks to "build", "assemble", "produce", or "make" the podcast video.
- The user requests synchronizing captions in the middle and an audio wave/visualizer at the bottom.

---

## Standard Layout & Aesthetics

Every produced episode adheres to the optimal learning design:
1. **Middle Captions**: Word-by-word karaoke highlighting (`caption_engine: karaoke`). Words start in soft white and highlight into warm gold (`#FFD700`) in real time as spoken. Anchored in the center (`X=960, Y=530`).
2. **Bottom Audio Wave**: An audio-reactive waveform or EQ bars (`viz_position: bottom`, `viz_style: wave|bars`) placed near the bottom margin (`Y~925`), leaving clean breathing room around the captions.
3. **Static 16:9 Cover**: Reusable artwork (`default_motion: still`) with host/guest or calm scene.

---

## Automated Workflow Steps

### Step 1: Detect and Inspect Project Assets

Target project: `projects/<slug>/` (defaulting to the active episode, e.g. `ep-02`).

Verify the presence of:
1. **Script**: `projects/<slug>/script.md`
   - Must contain at least one `## S01 · full` segment containing the spoken lines.
   - If user provided `script.txt`, wrap it under `## S01 · full`.
2. **Audio Track**: `projects/<slug>/assets/narration.*` (e.g. `narration.mp3`, `narration.wav`)
   - If present, ElevenLabs / custom audio is used directly (Gemini TTS is bypassed).
   - If absent, pipeline uses Gemini TTS (`voice: Kore`).
3. **Cover Image**: `projects/<slug>/assets/cover.png` (or `.jpg`, `.webp`)
   - 16:9 aspect ratio image. If absent, generate a placeholder with `epod cover <slug> --placeholder`.

---

### Step 2: Ensure Project Configuration

Check `projects/<slug>/project.yaml`. Ensure:
```yaml
caption_engine: karaoke
whisper_model: base
visualizer: true
viz_color: "0xFFD700"
viz_style: wave          # "wave" for smooth pulsating wave, "bars" for EQ bars
viz_position: bottom     # keeps bottom margin, middle open for captions
default_motion: still
resolution: 1920x1080
fps: 30
```

---

### Step 3: Run One-Shot Assembly

Execute the automated production runner:

```powershell
python .agents/skills/epod-auto-produce/scripts/produce.py <slug>
```

Or with flags:
- `--force`: Cleans previous build artifacts if a fresh re-render is desired.
- `--wave-style bars`: Switch from continuous waveform to equalizer frequency bars.

---

### Step 4: Verification & Validation

After running, verify:
1. The final video exists at `projects/<slug>/out/<slug>.mp4`.
2. Run `ffprobe` to verify duration and streams:
   ```powershell
   ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 projects/<slug>/out/<slug>.mp4
   ```
3. Report the completion status, duration, file size, and output path to the user.
