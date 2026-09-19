import React from 'react';

interface MicSilhouetteProps {
  opacity: number;
  scale?: number;
}

export const MicSilhouette: React.FC<MicSilhouetteProps> = ({
  opacity,
  scale = 1.0,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 250,
        left: 960 - 70,
        width: 140,
        height: 240,
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: 'bottom center',
        pointerEvents: 'none',
        zIndex: 11,
      }}
    >
      <svg width="140" height="240" viewBox="0 0 140 240" fill="none">
        {/* Capsule Dome */}
        <rect
          x="42"
          y="15"
          width="56"
          height="104"
          rx="28"
          fill="#2D231E"
        />

        {/* Grille Slots */}
        <line x1="50" y1="42" x2="90" y2="42" stroke="#FFF9F0" strokeWidth="3" strokeLinecap="round" />
        <line x1="50" y1="55" x2="90" y2="55" stroke="#FFF9F0" strokeWidth="3" strokeLinecap="round" />
        <line x1="50" y1="68" x2="90" y2="68" stroke="#FFF9F0" strokeWidth="3" strokeLinecap="round" />
        <line x1="50" y1="81" x2="90" y2="81" stroke="#FFF9F0" strokeWidth="3" strokeLinecap="round" />
        <line x1="50" y1="94" x2="90" y2="94" stroke="#FFF9F0" strokeWidth="3" strokeLinecap="round" />

        {/* U-Shape Suspension Frame */}
        <path
          d="M 28 65 C 28 135, 112 135, 112 65"
          stroke="#2D231E"
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />

        {/* Stem */}
        <line x1="70" y1="128" x2="70" y2="168" stroke="#2D231E" strokeWidth="8" strokeLinecap="round" />

        {/* Circular Heavy Base */}
        <ellipse cx="70" cy="172" rx="36" ry="8" fill="#2D231E" />
      </svg>
    </div>
  );
};
