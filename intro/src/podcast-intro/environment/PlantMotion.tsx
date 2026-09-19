import React from 'react';
import { useCurrentFrame } from 'remotion';

export const PlantMotion: React.FC<{
  x?: number;
  y?: number;
  scale?: number;
  type?: 'bonsai' | 'fern';
  zIndex?: number;
}> = ({ x = 1600, y = 350, scale = 1, type = 'bonsai', zIndex = 20 }) => {
  const frame = useCurrentFrame();
  const plantRotate = Math.sin(frame / 28) * 0.55;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `scale(${scale}) rotate(${plantRotate}deg)`,
        transformOrigin: 'bottom center',
        pointerEvents: 'none',
        zIndex,
      }}
    >
      <svg width="140" height="160" viewBox="0 0 140 160" fill="none">
        {type === 'bonsai' ? (
          <>
            {/* Ceramic Pot */}
            <path d="M 35 130 L 105 130 L 95 155 L 45 155 Z" fill="#6E4A35" />
            <rect x="30" y="125" width="80" height="7" rx="3" fill="#875E44" />
            {/* Trunk */}
            <path d="M 70 125 Q 75 95 60 75 Q 45 55 70 40" stroke="#4A3428" strokeWidth="10" strokeLinecap="round" fill="none" />
            <path d="M 62 80 Q 85 70 95 65" stroke="#4A3428" strokeWidth="6" strokeLinecap="round" fill="none" />
            {/* Foliage Pads */}
            <ellipse cx="68" cy="35" rx="32" ry="16" fill="#68805E" />
            <ellipse cx="68" cy="32" rx="26" ry="12" fill="#85A278" />
            <ellipse cx="98" cy="62" rx="24" ry="14" fill="#68805E" />
            <ellipse cx="98" cy="60" rx="20" ry="10" fill="#85A278" />
            <ellipse cx="44" cy="65" rx="22" ry="12" fill="#75936B" />
          </>
        ) : (
          <>
            {/* Potted Fern */}
            <path d="M 45 120 L 95 120 L 88 150 L 52 150 Z" fill="#C58D6B" />
            <path d="M 70 120 Q 30 70 15 50" stroke="#728F66" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M 70 120 Q 70 60 65 30" stroke="#87A97A" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M 70 120 Q 110 70 125 45" stroke="#728F66" strokeWidth="4" strokeLinecap="round" fill="none" />
          </>
        )}
      </svg>
    </div>
  );
};
