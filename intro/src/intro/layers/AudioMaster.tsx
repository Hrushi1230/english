import React from 'react';
import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';

export const AudioMaster: React.FC = () => {
  const frame = useCurrentFrame();

  // 25_intro_music.wav volume:
  // F000: 0 -> F012: 0.72 -> F275 (9.17s): 0.72 -> F299: 0 (smooth resolve into episode)
  const musicVolume = interpolate(
    frame,
    [0, 12, 275, 299],
    [0, 0.72, 0.72, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const ambienceVolume = interpolate(
    frame,
    [0, 275, 299],
    [0.18, 0.18, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <>
      {/* 0.0s — Master Intro Music (Frames 0–299) */}
      <Audio
        src={staticFile('assets/25_intro_music.wav')}
        volume={musicVolume}
      />

      {/* 0.0s — Room Ambience / Gentle Birds & Air (Frames 0–299) */}
      <Audio
        src={staticFile('assets/29_room_ambience.wav')}
        volume={ambienceVolume}
      />

      {/* 3.95s (Frame 118) — Enso Brush Draw Foley (Volume 0.56) */}
      <Sequence from={118} durationInFrames={55}>
        <Audio
          src={staticFile('assets/26_brush_draw.wav')}
          volume={0.56}
        />
      </Sequence>

      {/* 4.15s (Frame 125) — Very Low Soft Whoosh (Volume 0.25) */}
      <Sequence from={125} durationInFrames={45}>
        <Audio
          src={staticFile('assets/27_soft_whoosh.wav')}
          volume={0.25}
        />
      </Sequence>

      {/* 6.25s (Frame 188) — Logo Identity Tone Chime (Volume 0.72) */}
      <Sequence from={188} durationInFrames={90}>
        <Audio
          src={staticFile('assets/28_logo_tone.wav')}
          volume={0.72}
        />
      </Sequence>

      {/* 6.55s (Frame 196) — Second Soft Whoosh for Title Arrival (Volume 0.20) */}
      <Sequence from={196} durationInFrames={45}>
        <Audio
          src={staticFile('assets/27_soft_whoosh.wav')}
          volume={0.20}
        />
      </Sequence>
    </>
  );
};
