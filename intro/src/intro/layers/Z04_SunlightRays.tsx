import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';

interface ParallaxProps {
  camX: number;
  camY: number;
}

export const Z04_SunlightRays: React.FC<ParallaxProps> = ({ camX, camY }) => {
  const frame = useCurrentFrame();

  // 0.00–1.50s (F0–F45): opacity 0.18 -> 0.42
  // 3.00–4.20s: gentle breathing ~0.38
  // 8.90–10.00s (F267–F299): 0.38 -> 0.43 -> 0.39
  const opacity = interpolate(
    frame,
    [0, 45, 120, 200, 267, 283, 299],
    [0.18, 0.42, 0.38, 0.36, 0.38, 0.43, 0.39],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    }
  );

  // 0.00–1.50s: x -22px -> 0, then slow drift
  const baseX = interpolate(frame, [0, 45, 299], [-22, 0, 10], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const scale = interpolate(frame, [0, 299], [1.03, 1.05], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Parallax multiplier: 0.35x
  const pMultiplier = 0.35;
  const x = baseX + camX * pMultiplier;
  const y = camY * pMultiplier;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        width: 1920,
        height: 1080,
        zIndex: 4,
        opacity,
        mixBlendMode: 'screen',
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <Img
        src={staticFile('assets/05_sunlight_rays.png')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${scale}) translate(${x}px, ${y}px)`,
        }}
      />
    </div>
  );
};
