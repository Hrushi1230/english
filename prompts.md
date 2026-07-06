# 🎨 Cover Image Prompts — Slow English Podcast

> **How to use this file:** Copy any prompt below into your image generator
> (Gemini, Midjourney, DALL·E, Leonardo, Bing Image Creator, etc.).
> Generate ONE beautiful 16:9 image, save it as `assets/cover.png` inside your
> project folder, and it will be reused — fully static — for every episode.
>
> One image = your channel's visual identity. No motion, no zoom, no slide.

---

## ✅ Recommended master prompt (copy this one)

```
A serene cozy reading nook by a large window at golden hour, soft warm sunlight
streaming in, an open book resting on a wooden table beside a steaming cup of tea,
a soft knitted blanket, a small potted plant, gentle dust motes floating in the
light. Painterly digital art style, warm amber and cream color palette, calm and
inviting mood, beautiful soft lighting, no text, no words, no letters, no
watermark, no logo. 16:9 aspect ratio, high detail.
```

---

## 🌿 Alternative prompts (same calm vibe, different scenes)

### 1 — Morning desk by the window
```
A minimal wooden desk by a bright morning window, a single open notebook, a pen,
a cup of black coffee with soft steam, a small vase with a white flower, fresh
green leaves outside the window. Soft diffused morning light, pastel tones,
peaceful and clean, painterly digital illustration, no text, no words, no
watermark. 16:9, high detail.
```

### 2 — Sunset hill with a single tree
```
A gentle rolling hill at sunset, one beautiful oak tree silhouetted against a
warm orange and pink sky, soft clouds, a quiet path leading toward the horizon.
Calm, meditative, warm golden tones, painterly digital art, cinematic soft
light, no text, no words, no watermark. 16:9, high detail.
```

### 3 — Cozy library corner
```
A cozy corner of a warm old library, tall wooden bookshelves filled with books,
a soft armchair, a reading lamp casting a warm golden glow, a cup of tea on a
small side table, dust motes in the light. Rich warm browns and golds, inviting
and peaceful, painterly digital art, no text, no words, no watermark. 16:9,
high detail.
```

### 4 — Rainy window with a book
```
A close-up of a rainy windowpane at dusk, soft raindrops trickling down, a warm
glow inside, an open book and a mug of tea on the sill, blurred warm city lights
outside. Moody, cozy, calming, soft amber and blue tones, painterly digital
illustration, no text, no words, no watermark. 16:9, high detail.
```

### 5 — Garden bench in soft light
```
A quiet garden bench under a blooming tree in soft golden afternoon light,
fallen petals on the grass, a forgotten open book on the bench, gentle warmth.
Peaceful, dreamy, warm pastel palette, painterly digital art, no text, no words,
no watermark. 16:9, high detail.
```

### 6 — Minimal calm abstract (no objects)
```
A calm minimalist abstract composition, soft flowing waves of warm cream, amber,
and soft teal, gentle gradient, smooth and soothing, no objects, no people, no
text. Meditative, warm, beautiful, digital art, 16:9, high detail.
```

---

## 🧭 Tips for the best result

| Tip | Why |
|---|---|
| **Pick ONE prompt and stick with it** | One reusable image = a recognizable channel identity. |
| **Always include "no text, no words, no letters"** | Image generators often add random text; this prevents it. |
| **Use 16:9 aspect ratio** | Matches the 1920×1080 video output exactly. |
| **Prefer "painterly digital art"** | Looks warm + timeless; photographs can feel harsh. |
| **Save as `assets/cover.png`** | That's the path `epod` looks for in every project. |
| **Keep it static** | Don't ask for motion — `epod` already keeps the image perfectly still. |

---

## 📂 Where the generated image goes

```
projects/
  my-episode/
    assets/
      cover.png   ←  put your generated image here (reused for every segment)
    project.yaml
    script.md
```

Once `cover.png` is in place, just run:

```bash
epod assemble my-episode
```

and the same beautiful static image will carry the entire episode with
middle-screen captions and slow warm narration.