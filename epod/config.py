"""Project configuration — load/validate ``project.yaml`` into a typed dataclass.

Defaults are tuned for a slow, warm English-learning podcast: a calm narrator voice, a
gentle Ken Burns push on the single cover image, and word-level (whisper) captions so
learners can read along precisely.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path

try:
    import yaml  # type: ignore
except ImportError:  # pragma: no cover - yaml is optional but recommended
    yaml = None  # type: ignore


class ConfigError(RuntimeError):
    """Raised when project.yaml is missing, unreadable, or invalid."""


# Motion presets a project/default may name (mirrors motion.PRESETS + 'alternate').
MOTIONS: frozenset[str] = frozenset(
    {"zoom_in", "zoom_out", "pan_lr", "pan_rl", "still", "alternate"}
)


@dataclass
class ProjectConfig:
    title: str = "Untitled"
    # Voice / narration (Gemini TTS)
    voice: str = "Kore"  # warm, calm female narrator — good for learner listening
    tts_model: str = "gemini-2.5-flash-preview-tts"
    script_model: str = "gemini-2.5-flash"
    speaking_style: str = (
        "Speak at a calm, warm pace — about 0.9x normal speed, smooth and unhurried, "
        "like a kind English teacher reading a bedtime story. "
        "Breathe gently between sentences. Enunciate every word clearly and softly. "
        "No rushing, no sharp consonants — keep the tone warm and soothing throughout."
    )
    # Learner level controls the draft prompt
    level: str = "beginner"  # beginner | intermediate | advanced
    # Visual style
    cover_prompt: str = (
        "a serene cozy reading nook by a window at golden hour, soft warm light, "
        "open book and a steaming cup of tea, painterly digital art, calming, beautiful, "
        "warm color palette, 16:9"
    )
    # Render
    resolution: str = "1920x1080"
    fps: int = 30
    default_motion: str = "zoom_in"  # one image -> one gentle slow push looks best
    max_zoom: float = 1.12  # very gentle, meditative
    target_seconds_per_image: float = 6.0  # slow pacing for learners
    # Audio bed
    music: str | None = None
    music_gain_db: float = -24.0
    # Captions
    caption_engine: str = "whisper"  # whisper | segment | none
    whisper_model: str = "base"
    # Voice visualizer — warm-gold EQ bars that react to the narration, lower-centre.
    visualizer: bool = False
    viz_color: str = "0xFFD700"  # gold, to match the karaoke captions
    viz_style: str = "wave"  # wave (pulsating voice wave line) | bars (EQ frequency bars)
    viz_position: str = "bottom"  # bottom (bottom of screen) | center (lower-center gap)
    viz_width_ratio: float = 0.50  # 50% width (~960px) fits cleanly between desks
    viz_height: int = 95
    viz_offset_bottom: int = 40
    # Multi-speaker / ElevenLabs dialogue
    tts_provider: str = "gemini"  # gemini | elevenlabs
    speech_speed: float = 0.85
    dialogue_voices: dict = field(default_factory=dict)
    # Extra fields ignored but tolerated
    extra: dict = field(default_factory=dict)

    @property
    def size(self) -> str:
        return self.resolution


def _coerce_motion(value: str) -> str:
    if value not in MOTIONS:
        raise ConfigError(
            f"default_motion {value!r} invalid; expected one of {sorted(MOTIONS)}"
        )
    return value


def load_config(path: Path | str) -> ProjectConfig:
    """Load and validate a project.yaml into a :class:`ProjectConfig`."""
    path = Path(path)
    if not path.exists():
        raise ConfigError(f"missing project config: {path}")
    if yaml is None:
        raise ConfigError("PyYAML not installed; run `pip install pyyaml`")
    try:
        raw = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
    except yaml.YAMLError as exc:
        raise ConfigError(f"could not parse {path}: {exc}") from exc
    if not isinstance(raw, dict):
        raise ConfigError(f"{path} must contain a YAML mapping at the top level")

    known = {
        "title", "voice", "tts_model", "script_model", "speaking_style", "level",
        "cover_prompt", "resolution", "fps", "default_motion", "max_zoom",
        "target_seconds_per_image", "music", "music_gain_db", "caption_engine",
        "whisper_model", "visualizer", "viz_color", "viz_style", "viz_position",
        "viz_width_ratio", "viz_height", "viz_offset_bottom",
        "tts_provider", "speech_speed", "dialogue_voices",
    }
    extra = {k: v for k, v in raw.items() if k not in known}
    kwargs = {k: v for k, v in raw.items() if k in known}
    cfg = ProjectConfig(extra=extra, **kwargs)

    _coerce_motion(cfg.default_motion)
    if cfg.caption_engine not in {"karaoke", "whisper", "segment", "none", "remotion"}:
        raise ConfigError(
            f"caption_engine {cfg.caption_engine!r} invalid; "
            "expected karaoke|whisper|segment|none|remotion"
        )
    if cfg.level not in {"beginner", "intermediate", "advanced"}:
        raise ConfigError(
            f"level {cfg.level!r} invalid; expected beginner|intermediate|advanced"
        )
    if cfg.viz_style not in {"wave", "bars"}:
        raise ConfigError(
            f"viz_style {cfg.viz_style!r} invalid; expected wave|bars"
        )
    if cfg.viz_position not in {"bottom", "center"}:
        raise ConfigError(
            f"viz_position {cfg.viz_position!r} invalid; expected bottom|center"
        )
    try:
        width_s, height_s = cfg.resolution.split("x")
        int(width_s)
        int(height_s)
    except ValueError as exc:
        raise ConfigError(
            f"resolution {cfg.resolution!r} must be WxH, e.g. 1920x1080"
        ) from exc
    return cfg