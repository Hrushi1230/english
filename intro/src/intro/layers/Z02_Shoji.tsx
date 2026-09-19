import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';

interface ParallaxProps {
  camX: number;
  camY: number;
}

export const Z02_Shoji: React.FC<ParallaxProps> = ({ camX, camY }) => {
  const frame = useCurrentFrame();

  // Shoji parallax multiplier: 0.30x (subtle, moves much less)
  const pMultiplier = 0.30;
  const pX = camX * pMultiplier;
  const pY = camY * pMultiplier;

  // Gentle settling over 0–45 frames
  const leftX = interpolate(frame, [0, 45, 299], [-530, -520, -515], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const rightX = interpolate(frame, [0, 45, 299], [1640, 1630, 1625], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Start directly at 0.80 -> 0.85, no black frame
  const opacity = interpolate(frame, [0, 30], [0.80, 0.85], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <>
      {/* 03 — Left Shoji (Z 02) */}
      <div
        style={{
          position: 'absolute',
          left: leftX + pX,
          top: pY,
          width: 810,
          height: 1080,
          zIndex: 2,
          opacity,
          pointerEvents: 'none',
        }}
      >
        <Img
          src={staticFile('assets/03_left_shoji.png')}
          style={{ width: 810, height: 1080, objectFit: 'contain' }}
        />
      </div>

      {/* 04 — Right Shoji (Z 03) */}
      <div
        style={{
          position: 'absolute',
          left: rightX + pX,
          top: pY,
          width: 810,
          height: 1080,
          zIndex: 3,
          opacity,
          pointerEvents: 'none',
        }}
      >
        <Img
          src={staticFile('assets/04_right_shoji.png')}
          style={{ width: 810, height: 1080, objectFit: 'contain' }}
        />
      </div>
    </>
  );
};
