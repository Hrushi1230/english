"""epod — faceless English-learning podcast video pipeline.

Turn a topic into a slow, warm English-learning episode: AI-drafted learner script ->
Gemini narration -> one beautiful static cover image with a gentle Ken Burns push ->
word-level burned captions + optional music bed -> finished 16:9 MP4.

Adapted from the `catoon`/`cpipe` pipeline, specialised for a single static image and
learner-paced narration.
"""

from __future__ import annotations

__version__ = "0.1.0"
