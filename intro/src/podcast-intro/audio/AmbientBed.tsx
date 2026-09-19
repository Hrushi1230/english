import React from 'react';
import { Audio, interpolate, useCurrentFrame } from 'remotion';
import { INTRO_ASSETS } from '../assets';

export const AmbientBed: React.FC = () => {
  const frame = useCurrentFrame();

  // Subtle music bed volume envelope
  // Opens softly, peaks around hero composition, and gently resolves
  const musicVolume = interpolate(
    frame,
    [0, 30, 270, 390, 449],
    [0.12, 0.28, 0.35, 0.32, 0.22],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  // Ambience stays constant and natural
  const ambientVolume = interpolate(
    frame,
    [0, 30, 420, 449],
    [0.25, 0.42, 0.42, 0.35],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <>
      {/* Gentle Morning Room & Nature Ambience */}
      <Audio src={INTRO_ASSETS.audio.morningAmbience} volume={ambientVolume} />

      {/* Gentle Slice-of-Life Acoustic Piano Music */}
      <Audio src={INTRO_ASSETS.audio.morningMusic} volume={musicVolume} />
    </>
  );
};
