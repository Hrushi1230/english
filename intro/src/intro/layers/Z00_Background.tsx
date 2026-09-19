import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';

interface ParallaxProps {
  camX: number;
  camY: number;
  camScale: number;
}

export const Z00_Background: React.FC<ParallaxProps> = ({ camX, camY, camScale }) => {
  const frame = useCurrentFrame();

  // Opacity: 0.85 -> 1.0 over 0.00–1.50s (Frames 0–45). No black frame!
  const opacity = interpolate(frame, [0, 45], [0.85, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Background wall parallax multiplier: 0.15x
  const pMultiplier = 0.15;
  const x = camX * pMultiplier;
  const y = camY * pMultiplier;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        width: 1920,
        height: 1080,
        zIndex: 0,
        opacity,
        overflow: 'hidden',
      }}
    >
      <Img
        src={staticFile('assets/01_bg_clean_room.png')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${camScale}) translate(${x}px, ${y}px)`,
          transformOrigin: 'center center',
        }}
      />
    </div>
  );
};
