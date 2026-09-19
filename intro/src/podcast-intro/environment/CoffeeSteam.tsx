import React from 'react';
import { useCurrentFrame, interpolate } from 'remotion';

interface CoffeeSteamProps {
  x?: number;
  y?: number;
  scale?: number;
  activeFromFrame?: number;
}

export const CoffeeSteam: React.FC<CoffeeSteamProps> = ({
  x = 0,
  y = 0,
  scale = 1,
  activeFromFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const relFrame = frame - activeFromFrame;

  if (relFrame < 0) return null;

  const paths = [
    { id: 1, cycleOffset: 0, xDrift: 7, width: 14, speed: 28, delay: 0 },
    { id: 2, cycleOffset: 12, xDrift: -9, width: 18, speed: 34, delay: 10 },
    { id: 3, cycleOffset: 24, xDrift: 5, width: 12, speed: 25, delay: 18 },
  ];

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `scale(${scale})`,
        pointerEvents: 'none',
        zIndex: 25,
      }}
    >
      <svg width="120" height="180" viewBox="0 0 120 180" fill="none">
        {paths.map((p) => {
          const t = ((relFrame + p.cycleOffset) % 60) / 60;
          const yRise = interpolate(t, [0, 1], [0, -75]);
          const opacity = interpolate(t, [0, 0.25, 0.7, 1], [0, 0.45, 0.28, 0]);
          const sinWave = Math.sin(t * Math.PI * 2.5) * p.xDrift;

          return (
            <path
              key={p.id}
              d={`M 60 160 Q ${60 + sinWave} ${120 + yRise * 0.5}, ${60 + sinWave * 1.4} ${80 + yRise} T ${60 + sinWave * 0.6} ${30 + yRise}`}
              stroke="rgba(255, 250, 242, 0.6)"
              strokeWidth={p.width * (1 - t * 0.3)}
              strokeLinecap="round"
              fill="none"
              style={{
                filter: 'blur(6px)',
                opacity,
              }}
            />
          );
        })}
      </svg>
    </div>
  );
};
