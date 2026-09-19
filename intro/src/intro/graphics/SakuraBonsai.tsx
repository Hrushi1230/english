import React from 'react';

interface SakuraBonsaiProps {
  opacity: number;
  bloomProgress?: number;
}

export const SakuraBonsai: React.FC<SakuraBonsaiProps> = ({
  opacity,
  bloomProgress = 1,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 310,
        left: 740,
        width: 160,
        height: 160,
        opacity,
        pointerEvents: 'none',
        zIndex: 9,
      }}
    >
      <svg width="160" height="160" viewBox="0 0 160 160" fill="none">
        {/* Ink Bonsai Trunk & Branches */}
        <path
          d="M 65 145 
             C 65 130, 55 115, 60 95 
             C 65 75, 45 60, 50 40 
             M 60 95 C 75 85, 95 80, 110 70
             M 50 65 C 40 50, 30 45, 25 40"
          stroke="#44372F"
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        {/* Small Island Base */}
        <ellipse cx="65" cy="146" rx="35" ry="6" fill="#7A6553" opacity="0.8" />

        {/* Blooming Sakura Flowers with bloomProgress scale */}
        <g style={{ transform: `scale(${bloomProgress})`, transformOrigin: '65px 65px' }}>
          <circle cx="25" cy="40" r="7" fill="#EBC8CC" opacity="0.9" />
          <circle cx="25" cy="40" r="2.5" fill="#D46850" />

          <circle cx="50" cy="38" r="8" fill="#F4D5BC" opacity="0.9" />
          <circle cx="50" cy="38" r="3" fill="#D46850" />

          <circle cx="75" cy="50" r="7.5" fill="#EBC8CC" opacity="0.9" />
          <circle cx="75" cy="50" r="2.5" fill="#D46850" />

          <circle cx="110" cy="70" r="8" fill="#F4D5BC" opacity="0.9" />
          <circle cx="110" cy="70" r="3" fill="#D46850" />

          <circle cx="95" cy="60" r="6.5" fill="#EBC8CC" opacity="0.9" />
          <circle cx="95" cy="60" r="2" fill="#D46850" />
        </g>
      </svg>
    </div>
  );
};
