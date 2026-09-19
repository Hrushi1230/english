import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';

interface ParallaxProps {
  camX: number;
  camY: number;
}

export const Z12_SakuraMain: React.FC<ParallaxProps> = ({ camX, camY }) => {
  const frame = useCurrentFrame();

  // 0.00–1.50s: x -55px -> -15px, y -18px -> 0, rotate -0.7° -> -0.15°
  const entryOffsetX = interpolate(frame, [0, 45], [-55, -15], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const entryOffsetY = interpolate(frame, [0, 45], [-18, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const entryRot = interpolate(frame, [0, 45], [-0.70, -0.15], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Micro-sway across 45–299: ±0.15°
  const microPhase = (frame / 30) * Math.PI * 0.55;
  const microRot = Math.sin(microPhase) * 0.15;

  const rotate = frame < 45 ? entryRot : -0.15 + microRot;

  // Parallax multiplier: 1.35x
  const pMultiplier = 1.35;
  const baseX = -65 + entryOffsetX;
  const baseY = -80 + entryOffsetY;
  const x = baseX + camX * pMultiplier;
  const y = baseY + camY * pMultiplier;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: 700,
        height: 525,
        zIndex: 12,
        opacity: 1,
        transform: `rotate(${rotate}deg)`,
        transformOrigin: 'top left',
        pointerEvents: 'none',
      }}
    >
      <Img
        src={staticFile('assets/07_sakura_branch_main.png')}
        style={{ width: 700, height: 525, objectFit: 'contain' }}
      />
    </div>
  );
};
