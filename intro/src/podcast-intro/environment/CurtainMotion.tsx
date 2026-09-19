import React from 'react';
import { useCurrentFrame } from 'remotion';

export const CurtainMotion: React.FC<{ style?: React.CSSProperties }> = ({ style }) => {
  const frame = useCurrentFrame();
  const curtainX = Math.sin(frame / 32) * 3.5;
  const curtainRot = Math.sin(frame / 42) * 0.25;

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: 260,
        height: '100%',
        pointerEvents: 'none',
        zIndex: 22,
        transform: `translateX(${curtainX}px) rotate(${curtainRot}deg)`,
        transformOrigin: 'top left',
        ...style,
      }}
    >
      {/* Sheer Linen Linen Curtain Overlay */}
      <div
        style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(90deg, rgba(255, 249, 240, 0.48) 0%, rgba(245, 239, 228, 0.22) 75%, transparent 100%)',
          backdropFilter: 'blur(1.5px)',
          boxShadow: 'inset 2px 0 10px rgba(167, 123, 88, 0.08)',
        }}
      />
    </div>
  );
};
