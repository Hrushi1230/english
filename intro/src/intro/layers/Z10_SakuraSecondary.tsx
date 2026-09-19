import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';

interface ParallaxProps {
  camX: number;
  camY: number;
}

export const Z10_SakuraSecondary: React.FC<ParallaxProps> = ({ camX, camY }) => {
  const frame = useCurrentFrame();

  // Right sakura increased size by ~10%: 572 × 429
  // 0.00–1.50s: x offset +38px -> +8px, rotate +0.5° -> +0.1°
  const entryOffsetX = interpolate(frame, [0, 45], [38, 8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const entryRot = interpolate(frame, [0, 45], [0.50, 0.10], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Micro-sway across 45–299: ±0.15°
  const microPhase = (frame / 30) * Math.PI * 0.7;
  const microRot = Math.sin(microPhase) * 0.15;

  const rotate = frame < 45 ? entryRot : 0.10 + microRot;

  // Parallax multiplier: 0.65x
  const pMultiplier = 0.65;
  const baseX = 1450 + entryOffsetX;
  const baseY = 85;
  const x = baseX + camX * pMultiplier;
  const y = baseY + camY * pMultiplier;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: 572,
        height: 429,
        zIndex: 10,
        opacity: 0.85,
        transform: `rotate(${rotate}deg)`,
        transformOrigin: 'top right',
        pointerEvents: 'none',
      }}
    >
      <Img
        src={staticFile('assets/08_sakura_branch_secondary.png')}
        style={{ width: 572, height: 429, objectFit: 'contain' }}
      />
    </div>
  );
};
