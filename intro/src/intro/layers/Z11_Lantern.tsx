import React from 'react';
import { Img, staticFile, useCurrentFrame } from 'remotion';

interface ParallaxProps {
  camX: number;
  camY: number;
}

export const Z11_Lantern: React.FC<ParallaxProps> = ({ camX, camY }) => {
  const frame = useCurrentFrame();

  // Gentle organic pendulum sway: -0.20° to +0.25°
  const swayPhase = (frame / 30) * Math.PI * 0.65;
  const rotate = Math.sin(swayPhase) * 0.25 + 0.02;
  const xSway = Math.cos(swayPhase) * 1.5;

  // Parallax multiplier: 0.60x
  const pMultiplier = 0.60;
  const x = 1590 + xSway + camX * pMultiplier;
  const y = 42 + camY * pMultiplier;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: 220,
        height: 275,
        zIndex: 11,
        opacity: 1,
        transform: `rotate(${rotate}deg)`,
        transformOrigin: '50% 0%',
        pointerEvents: 'none',
      }}
    >
      <Img
        src={staticFile('assets/06_lantern.png')}
        style={{ width: 220, height: 275, objectFit: 'contain' }}
      />
    </div>
  );
};
