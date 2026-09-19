import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import { CoffeeSteam } from '../../podcast-intro/environment/CoffeeSteam';

interface ParallaxProps {
  camX: number;
  camY: number;
}

export const Z21_ForegroundProps: React.FC<ParallaxProps> = ({ camX, camY }) => {
  const frame = useCurrentFrame();

  // ─────────────────────────────────────────────────────────────
  // 14 — Table Foreground (Z 21, Parallax: 1.08x)
  // 1.50–3.00s (F45–F90): y +35px -> 0, opacity 0.9 -> 1.0
  // ─────────────────────────────────────────────────────────────
  const tableEntryY = interpolate(frame, [45, 90], [35, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const tableOpacity = interpolate(frame, [0, 45, 90], [0.9, 0.9, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const tableX = camX * 1.08;
  const tableY = 790 + tableEntryY + camY * 1.08;

  // ─────────────────────────────────────────────────────────────
  // 15 — Pen Holder (Z 22, Parallax: 1.15x)
  // 1.50–3.00s (F45–F90): y +20px -> 0, opacity 0 -> 1
  // ─────────────────────────────────────────────────────────────
  const penEntryY = interpolate(frame, [45, 90], [20, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const penOpacity = interpolate(frame, [45, 75], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const penX = 245 + camX * 1.15;
  const penY = 790 + penEntryY + camY * 1.15;

  // ─────────────────────────────────────────────────────────────
  // 16 — Notebook (Z 23, Parallax: 1.15x)
  // Shifted 40px right (X: 650), rotation reduced to -2.0°
  // 1.50–3.00s (F45–F90): x -24px -> 0, y +15px -> 0, rotate -5° -> -2.0°, opacity 0 -> 1
  // ─────────────────────────────────────────────────────────────
  const nbEntryX = interpolate(frame, [45, 90], [-24, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const nbEntryY = interpolate(frame, [45, 90], [15, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const nbRot = interpolate(frame, [45, 90], [-5.0, -2.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const nbOpacity = interpolate(frame, [45, 80], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const nbX = 650 + nbEntryX + camX * 1.15;
  const nbY = 825 + nbEntryY + camY * 1.15;

  // ─────────────────────────────────────────────────────────────
  // 18 — Coffee Mug (Z 24, Parallax: 1.15x)
  // Shifted right to X: 1650 for clear separation
  // 1.50–3.00s (F45–F90): x +18px -> 0, opacity 0 -> 1
  // ─────────────────────────────────────────────────────────────
  const mugEntryX = interpolate(frame, [45, 90], [18, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const mugOpacity = interpolate(frame, [45, 80], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const mugX = 1650 + mugEntryX + camX * 1.15;
  const mugY = 805 + camY * 1.15;

  // ─────────────────────────────────────────────────────────────
  // 17 — Podcast Microphone (Z 25, Parallax: 1.18x)
  // Shifted left to X: 1385 (separated by 265px from mug)
  // 1.50–3.00s (F45–F90): y +26px -> 0, rotate +1.4° -> 0°, opacity 0 -> 1
  // ─────────────────────────────────────────────────────────────
  const micEntryY = interpolate(frame, [45, 90], [26, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const micRot = interpolate(frame, [45, 90], [1.4, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const micOpacity = interpolate(frame, [45, 82], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const micX = 1385 + camX * 1.18;
  const micY = 700 + micEntryY + camY * 1.18;

  return (
    <>
      {/* 14 — Table Foreground (Z 21) */}
      <div
        style={{
          position: 'absolute',
          left: tableX,
          top: tableY,
          width: 1920,
          height: 290,
          zIndex: 21,
          opacity: tableOpacity,
          pointerEvents: 'none',
        }}
      >
        <Img
          src={staticFile('assets/14_table_foreground.png')}
          style={{ width: 1920, height: 290, objectFit: 'cover' }}
        />
      </div>

      {/* 15 — Pen Holder (Z 22) */}
      <div
        style={{
          position: 'absolute',
          left: penX,
          top: penY,
          width: 128,
          height: 160,
          zIndex: 22,
          opacity: penOpacity,
          transformOrigin: 'bottom center',
          pointerEvents: 'none',
        }}
      >
        <Img
          src={staticFile('assets/15_pen_holder.png')}
          style={{ width: 128, height: 160, objectFit: 'contain' }}
        />
      </div>

      {/* 16 — Notebook (Z 23) — shifted 40px right, -2° rotation */}
      <div
        style={{
          position: 'absolute',
          left: nbX,
          top: nbY,
          width: 300,
          height: 225,
          zIndex: 23,
          opacity: nbOpacity,
          transform: `rotate(${nbRot}deg)`,
          transformOrigin: 'center center',
          pointerEvents: 'none',
        }}
      >
        <Img
          src={staticFile('assets/16_notebook.png')}
          style={{ width: 300, height: 225, objectFit: 'contain' }}
        />
      </div>

      {/* 18 — Coffee Mug (Z 24) — shifted right to X: 1650 */}
      <div
        style={{
          position: 'absolute',
          left: mugX,
          top: mugY,
          width: 165,
          height: 165,
          zIndex: 24,
          opacity: mugOpacity,
          pointerEvents: 'none',
        }}
      >
        <Img
          src={staticFile('assets/18_coffee_mug.png')}
          style={{ width: 165, height: 165, objectFit: 'contain' }}
        />
        {/* Procedural Coffee Steam appearing at 3.0s (Frame 90) during visual silence */}
        {frame >= 90 && (
          <CoffeeSteam x={45} y={-45} scale={0.75} activeFromFrame={90} />
        )}
      </div>

      {/* 17 — Podcast Microphone (Z 25) — separated from mug by 265px */}
      <div
        style={{
          position: 'absolute',
          left: micX,
          top: micY,
          width: 205,
          height: 256,
          zIndex: 25,
          opacity: micOpacity,
          transform: `rotate(${micRot}deg)`,
          transformOrigin: 'bottom center',
          pointerEvents: 'none',
        }}
      >
        <Img
          src={staticFile('assets/17_podcast_microphone.png')}
          style={{ width: 205, height: 256, objectFit: 'contain' }}
        />
      </div>
    </>
  );
};
