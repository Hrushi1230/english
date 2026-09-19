import React from 'react';
import { Audio, staticFile } from 'remotion';

export const IntroMusic: React.FC = () => {
  return (
    <>
      {/* 10-Second Acoustic Guitar and Soft Piano Bed */}
      <Audio
        src={staticFile('audio/intro_music_10s.mp3')}
        volume={0.85}
      />

      {/* Gentle Morning Room Ambience with Birds & Breeze */}
      <Audio
        src={staticFile('audio/morning_ambience.mp3')}
        volume={0.45}
      />
    </>
  );
};
