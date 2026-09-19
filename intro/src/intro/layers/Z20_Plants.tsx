import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';

interface ParallaxProps {
  camX: number;
  camY: number;
}

export const Z20_Plants: React.FC<ParallaxProps> = ({ camX, camY }) => {
  const frame = useCurrentFrame();

  // Plants parallax multiplier: 0.80x
  const pMultiplier = 0.80;
  const pX = camX * pMultiplier;
  const pY = camY * pMultiplier;

  // 1.50–3.00s (F45–F90): gentle settling
  const leftSettleY = interpolate(frame, [45, 90], [12, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const rightSettleY = interpolate(frame, [48, 90], [14, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Living micro-motion across 90–299: ±0.25°
  const leftPhase = (frame / 30) * Math.PI * 0.85;
  const leftRot = Math.sin(leftPhase) * 0.25;

  const rightPhase = (frame / 30) * Math.PI * 0.70 + 1.2;
  const rightRot = Math.sin(rightPhase) * 0.25;

  return (
    <>
      {/* 12 — Left Plant (Z 20) */}
      <div
        style={{
          position: 'absolute',
          left: 95 + pX,
          top: 670 + leftSettleY + pY,
          width: 290,
          height: 290,
          zIndex: 20,
          opacity: 1,
          transform: `rotate(${leftRot}deg)`,
          transformOrigin: 'bottom center',
          pointerEvents: 'none',
        }}
      >
        <Img
          src={staticFile('assets/12_left_plant.png')}
          style={{ width: 290, height: 290, objectFit: 'contain' }}
        />
      </div>

      {/* 13 — Right Plant (Z 20) */}
      <div
        style={{
          position: 'absolute',
          left: 1605 + pX,
          top: 700 + rightSettleY + pY,
          width: 255,
          height: 255,
          zIndex: 20,
          opacity: 1,
          transform: `rotate(${rightRot}deg)`,
          transformOrigin: 'bottom center',
          pointerEvents: 'none',
        }}
      >
        <Img
          src={staticFile('assets/13_right_plant.png')}
          style={{ width: 255, height: 255, objectFit: 'contain' }}
        />
      </div>
    </>
  );
};
