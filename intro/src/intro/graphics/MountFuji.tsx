import React from 'react';

interface MountFujiProps {
  opacity: number;
  yOffset?: number;
}

export const MountFuji: React.FC<MountFujiProps> = ({
  opacity,
  yOffset = 0,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 365 + yOffset,
        left: 990,
        width: 220,
        height: 100,
        opacity,
        pointerEvents: 'none',
        zIndex: 9,
      }}
    >
      <svg width="220" height="100" viewBox="0 0 220 100" fill="none">
        {/* Mountain Body */}
        <polygon
          points="110,8 215,82 5,82"
          fill="#848E88"
          opacity="0.88"
        />

        {/* Snow Cap Peak */}
        <polygon
          points="110,8 135,35 120,30 110,36 98,30 85,35"
          fill="#FFF9F0"
          opacity="0.95"
        />

        {/* Misty Lake Ripple Lines */}
        <line x1="25" y1="88" x2="200" y2="88" stroke="#A77B58" strokeWidth="2.5" strokeLinecap="round" opacity="0.6" />
        <line x1="60" y1="94" x2="165" y2="94" stroke="#A77B58" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      </svg>
    </div>
  );
};
