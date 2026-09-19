import React from 'react';
import { Audio, Sequence } from 'remotion';
import { INTRO_ASSETS } from '../assets';

export const DialogueBed: React.FC = () => {
  return (
    <>
      {/* Arjun: "Ready?" (Frames 225–239) */}
      <Sequence from={225} durationInFrames={45}>
        <Audio src={INTRO_ASSETS.audio.arjunReady} volume={0.88} />
      </Sequence>

      {/* Aanya: "Let's go." (Frames 240–254) */}
      <Sequence from={240} durationInFrames={45}>
        <Audio src={INTRO_ASSETS.audio.aanyaLetsGo} volume={0.88} />
      </Sequence>
    </>
  );
};
