"""Filesystem layout for an epod project — single source of truth for where things live.

A project lives at ``projects/<slug>/`` with this structure::

    project.yaml  script.md  assets/  audio/  clips/  build/  out/

Key difference from cpipe: instead of one image *per segment* (``scenes/S01.png``...),
there is ONE beautiful cover image at ``assets/cover.png`` reused across the whole episode.
``ProjectPaths`` resolves every path by convention so the rest of the code never
hard-codes a folder name.
"""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

# Accepted cover-image extensions (first match wins; .png is the canonical default).
IMAGE_EXTS: tuple[str, ...] = (".png", ".jpg", ".jpeg", ".webp")

# Accepted user-supplied narration extensions (first match wins). Any of these dropped
# at ``assets/narration.*`` replaces Gemini TTS — the pipeline converts it to the
# canonical ``build/narration.wav`` (24 kHz mono) before rendering/captioning.
AUDIO_EXTS: tuple[str, ...] = (".wav", ".mp3", ".m4a", ".aac", ".flac", ".ogg", ".opus")


def projects_dir() -> Path:
    """Base directory holding all projects (relative to the current working dir)."""
    return Path("projects")


def templates_dir() -> Path:
    """Repository ``templates/`` directory (sibling of the ``epod`` package)."""
    return Path(__file__).resolve().parent.parent / "templates"


@dataclass(frozen=True)
class ProjectPaths:
    slug: str
    root: Path

    @classmethod
    def for_slug(cls, slug: str, base: Path | str | None = None) -> ProjectPaths:
        if base is not None:
            return cls(slug=slug, root=Path(base) / slug)
        p_single = Path("project") / slug
        if p_single.exists():
            return cls(slug=slug, root=p_single)
        return cls(slug=slug, root=projects_dir() / slug)

    # --- top-level files ---
    @property
    def project_yaml(self) -> Path:
        return self.root / "project.yaml"

    @property
    def script_md(self) -> Path:
        return self.root / "script.md"

    @property
    def script_txt(self) -> Path:
        """Raw paste target for long-form scripts (consumed by `segment`)."""
        return self.root / "script.txt"

    # --- subdirectories ---
    @property
    def assets(self) -> Path:
        return self.root / "assets"

    @property
    def audio(self) -> Path:
        return self.root / "audio"

    @property
    def clips(self) -> Path:
        return self.root / "clips"

    @property
    def build(self) -> Path:
        return self.root / "build"

    @property
    def out(self) -> Path:
        return self.root / "out"

    def subdirs(self) -> list[Path]:
        return [self.assets, self.audio, self.clips, self.build, self.out]

    # --- the single cover image ---
    def cover_image(self) -> Path:
        """Existing cover image (any accepted ext), else the canonical .png path."""
        for ext in IMAGE_EXTS:
            candidate = self.assets / f"cover{ext}"
            if candidate.exists():
                return candidate
        return self.assets / "cover.png"

    def has_cover_image(self) -> bool:
        return any((self.assets / f"cover{ext}").exists() for ext in IMAGE_EXTS)

    # --- user-supplied narration audio (bring-your-own voice) ---
    def narration_audio(self) -> Path | None:
        """User-supplied narration at ``assets/narration.*`` if present, else None.

        When this exists, the pipeline uses it verbatim (normalised to WAV) instead of
        calling Gemini TTS — for a hand-recorded or externally-generated voice track.
        """
        for ext in AUDIO_EXTS:
            candidate = self.assets / f"narration{ext}"
            if candidate.exists():
                return candidate
        return None

    # --- derived build artifacts ---
    @property
    def timing_json(self) -> Path:
        return self.build / "timing.json"

    @property
    def captions_srt(self) -> Path:
        return self.build / "captions.srt"

    @property
    def prompts_md(self) -> Path:
        return self.assets / "PROMPTS.md"

    @property
    def final_video(self) -> Path:
        return self.out / f"{self.slug}.mp4"

    # --- per-segment file mapping (by convention) ---
    def audio_wav(self, seg_id: str) -> Path:
        return self.audio / f"{seg_id}.wav"

    def clip_mp4(self, seg_id: str) -> Path:
        return self.clips / f"{seg_id}.mp4"