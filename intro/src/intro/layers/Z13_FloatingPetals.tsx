import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';

interface ParallaxProps {
  camX: number;
  camY: number;
}

export const Z13_FloatingPetals: React.FC<ParallaxProps> = ({ camX, camY }) => {
  const frame = useCurrentFrame();

  // Parallax multiplier: 1.55x
  const pMultiplier = 1.55;
  const pX = camX * pMultiplier;
  const pY = camY * pMultiplier;

  // ─────────────────────────────────────────────────────────────
  // Petal 01 (Starts ~0.7s / Frame 21–105)
  // x 350 -> 520, y 70 -> 205, rotate -15° -> 100°
  // ─────────────────────────────────────────────────────────────
  const p1Visible = frame >= 21 && frame <= 105;
  const p1X = interpolate(frame, [21, 105], [350, 520], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const p1Y = interpolate(frame, [21, 105], [70, 205], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const p1Rot = interpolate(frame, [21, 105], [-15, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const p1Opacity = interpolate(frame, [21, 35, 85, 105], [0, 0.82, 0.82, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // ─────────────────────────────────────────────────────────────
  // Petal 02 (Mid atmosphere / Frames 110–180)
  // Passing through the room without obstructing the logo
  // ─────────────────────────────────────────────────────────────
  const p2Visible = frame >= 110 && frame <= 180;
  const p2X = interpolate(frame, [110, 180], [1480, 1310], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2Y = interpolate(frame, [110, 180], [180, 360], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2Rot = interpolate(frame, [110, 180], [15, -95], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p2Opacity = interpolate(frame, [110, 125, 165, 180], [0, 0.70, 0.70, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // ─────────────────────────────────────────────────────────────
  // Petal 03 (Final Cinematic Hold / Frames 260–299)
  // Crosses upper-right -> lower-center-right, stays clear of ENGLISH SPACE
  // ─────────────────────────────────────────────────────────────
  const p3Visible = frame >= 260 && frame <= 299;
  const p3X = interpolate(frame, [260, 299], [1380, 1200], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p3Y = interpolate(frame, [260, 299], [80, 290], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p3Rot = interpolate(frame, [260, 299], [-20, 80], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const p3Opacity = interpolate(frame, [260, 272, 292, 299], [0, 0.65, 0.65, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 13, pointerEvents: 'none' }}>
      {p1Visible && (
        <div
          style={{
            position: 'absolute',
            left: p1X + pX,
            top: p1Y + pY,
            width: 72,
            height: 72,
            opacity: p1Opacity,
            transform: `rotate(${p1Rot}deg)`,
          }}
        >
          <Img src={staticFile('assets/09_petal_01.png')} style={{ width: 72, height: 72, objectFit: 'contain' }} />
        </div>
      )}

      {p2Visible && (
        <div
          style={{
            position: 'absolute',
            left: p2X + pX,
            top: p2Y + pY,
            width: 88,
            height: 88,
            opacity: p2Opacity,
            transform: `rotate(${p2Rot}deg)`,
          }}
        >
          <Img src={staticFile('assets/10_petal_02.png')} style={{ width: 88, height: 88, objectFit: 'contain' }} />
        </div>
      )}

      {p3Visible && (
        <div
          style={{
            position: 'absolute',
            left: p3X + pX,
            top: p3Y + pY,
            width: 96,
            height: 96,
            opacity: p3Opacity,
            transform: `rotate(${p3Rot}deg)`,
          }}
        >
          <Img src={staticFile('assets/11_petal_03.png')} style={{ width: 96, height: 96, objectFit: 'contain' }} />
        </div>
      )}
    </div>
  );
};
