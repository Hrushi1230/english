import React, { useMemo } from 'react';
import { useCurrentFrame } from 'remotion';

interface Particle {
  id: number;
  baseX: number;
  baseY: number;
  radius: number;
  speedY: number;
  driftX: number;
  phase: number;
  opacity: number;
}

export const DustParticles: React.FC<{ count?: number }> = ({ count = 28 }) => {
  const frame = useCurrentFrame();

  const particles = useMemo<Particle[]>(() => {
    const list: Particle[] = [];
    for (let i = 0; i < count; i++) {
      list.push({
        id: i,
        // Concentrate inside the sunbeam area (upper-left to center-right)
        baseX: 180 + ((i * 53) % 1100),
        baseY: 100 + ((i * 37) % 750),
        radius: 1.2 + (i % 3) * 0.7,
        speedY: 0.18 + (i % 5) * 0.05,
        driftX: 8 + (i % 4) * 4,
        phase: i * 1.7,
        opacity: 0.25 + ((i % 4) * 0.12),
      });
    }
    return list;
  }, [count]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 36,
        overflow: 'hidden',
      }}
    >
      {particles.map((p) => {
        const yOffset = ((frame * p.speedY) % 300);
        const yPos = (p.baseY - yOffset + 750) % 750 + 100;
        const xOffset = Math.sin((frame + p.phase * 30) / 40) * p.driftX;
        const pulse = 0.7 + Math.sin((frame + p.phase * 20) / 25) * 0.3;

        return (
          <div
            key={p.id}
            style={{
              position: 'absolute',
              left: p.baseX + xOffset,
              top: yPos,
              width: p.radius * 2,
              height: p.radius * 2,
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 245, 220, 0.9)',
              boxShadow: '0 0 6px 1px rgba(255, 226, 166, 0.45)',
              opacity: p.opacity * pulse,
            }}
          />
        );
      })}
    </div>
  );
};
