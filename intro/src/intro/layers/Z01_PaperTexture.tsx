import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';

interface ParallaxProps {
  camX: number;
  camY: number;
}

export const Z01_PaperTexture: React.FC<ParallaxProps> = ({ camX, camY }) => {
  const frame = useCurrentFrame();

  const scale = interpolate(frame, [0, 299], [1.03, 1.045], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const baseX = interpolate(frame, [0, 299], [0, -5], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const pMultiplier = 0.10;
  const x = baseX + camX * pMultiplier;
  const y = camY * pMultiplier;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        width: 1920,
        height: 1080,
        zIndex: 1,
        opacity: 0.13,
        mixBlendMode: 'multiply',
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <Img
        src={staticFile('assets/02_paper_texture.png')}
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
