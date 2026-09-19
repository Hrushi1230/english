import React from 'react';
import { Audio, Sequence } from 'remotion';
import { INTRO_ASSETS } from '../assets';

export const Foley: React.FC = () => {
  return (
    <>
      {/* Aanya Headphone Adjustment Cloth Foley (Frames 75-89) */}
      <Sequence from={75} durationInFrames={40}>
        <Audio src={INTRO_ASSETS.audio.foleyCloth} volume={0.38} />
      </Sequence>

      {/* Arjun Ceramic Cup Placement Contact (Exact Frame 143) */}
      <Sequence from={143} durationInFrames={35}>
        <Audio src={INTRO_ASSETS.audio.foleyCup} volume={0.45} />
      </Sequence>

      {/* Microphone Soft Tactile Switch Click (Frame 195) */}
      <Sequence from={195} durationInFrames={30}>
        <Audio src={INTRO_ASSETS.audio.foleyMic} volume={0.35} />
      </Sequence>
    </>
  );
};
