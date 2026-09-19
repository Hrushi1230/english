import React from 'react';
import { useCurrentFrame, interpolate } from 'remotion';

interface Petal {
  id: number;
  startX: number;
  startY: number;
  scale: number;
  startFrame: number;
  duration: number;
  xDist: number;
  yDist: number;
  rotStart: number;
  rotEnd: number;
  opacity: number;
}

const PETALS: Petal[] = [
  { id: 1, startX: 180, startY: -40, scale: 1.0, startFrame: 0, duration: 150, xDist: 180, yDist: 320, rotStart: 12, rotEnd: 78, opacity: 0.85 },
  { id: 2, startX: 840, startY: 100, scale: 0.75, startFrame: 40, duration: 180, xDist: 220, yDist: 380, rotStart: -15, rotEnd: 45, opacity: 0.65 },
  { id: 3, startX: 1500, startY: 60, scale: 1.2, startFrame: 120, duration: 160, xDist: 260, yDist: 400, rotStart: 30, rotEnd: 110, opacity: 0.9 },
  { id: 4, startX: 1400, startY: 120, scale: 0.95, startFrame: 260, duration: 150, xDist: -240, yDist: 340, rotStart: 0, rotEnd: -60, opacity: 0.8 },
  { id: 5, startX: 450, startY: 20, scale: 0.85, startFrame: 310, duration: 140, xDist: 190, yDist: 360, rotStart: -20, rotEnd: 40, opacity: 0.75 },
];

export const SakuraPetals: React.FC<{ layerMultiplier?: number }> = ({ layerMultiplier = 1.0 }) => {
  const frame = useCurrentFrame();

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden', zIndex: 40 }}>
      {PETALS.map((petal) => {
        const localFrame = frame - petal.startFrame;
        if (localFrame < 0 || localFrame > petal.duration) return null;

        const progress = localFrame / petal.duration;
        const xOffset = interpolate(progress, [0, 1], [0, petal.xDist * layerMultiplier]);
        const yOffset = interpolate(progress, [0, 1], [0, petal.yDist]);
        const sway = Math.sin(localFrame / 14) * 12;
        const rotation = interpolate(progress, [0, 1], [petal.rotStart, petal.rotEnd]);
        const fade = interpolate(progress, [0, 0.15, 0.85, 1], [0, petal.opacity, petal.opacity, 0]);

        return (
          <div
            key={petal.id}
            style={{
              position: 'absolute',
              left: petal.startX + xOffset + sway,
              top: petal.startY + yOffset,
              transform: `scale(${petal.scale}) rotate(${rotation}deg)`,
              opacity: fade,
              filter: 'drop-shadow(0 2px 4px rgba(68,55,47,0.12))',
            }}
          >
            <svg width="28" height="34" viewBox="0 0 28 34" fill="none">
              <path
                d="M14 0C18 7 28 12 28 22C28 28.6274 21.732 34 14 34C6.26801 34 0 28.6274 0 22C0 12 10 7 14 0Z"
                fill="url(#sakuraGradient)"
              />
              <defs>
                <linearGradient id="sakuraGradient" x1="14" y1="0" x2="14" y2="34" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#FFF5F7" />
                  <stop offset="0.6" stopColor="#F7CAD0" />
                  <stop offset="1" stopColor="#E09CA7" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        );
      })}
    </div>
  );
};
