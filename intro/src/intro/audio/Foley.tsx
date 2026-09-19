import React from 'react';
import { Audio, Sequence, staticFile } from 'remotion';

export const Foley: React.FC = () => {
  return (
    <>
      {/* Delicate Calligraphy Brush Foley as Enso Circle Draws (Frame 60) */}
      <Sequence from={60} durationInFrames={75}>
        <Audio
          src={staticFile('audio/foley_brush.mp3')}
          volume={0.65}
        />
      </Sequence>

      {/* Warm Singing Bowl / Temple Chime Harmonic Resonance (Frame 180) */}
      <Sequence from={180} durationInFrames={105}>
        <Audio
          src={staticFile('audio/logo_chime.mp3')}
          volume={0.55}
        />
      </Sequence>
    </>
  );
};
