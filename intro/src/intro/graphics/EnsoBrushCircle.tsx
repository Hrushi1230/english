import React from 'react';

interface EnsoBrushCircleProps {
  progress: number; // 0 to 1
  opacity?: number;
  scale?: number;
}

export const EnsoBrushCircle: React.FC<EnsoBrushCircleProps> = ({
  progress,
  opacity = 1,
  scale = 1.0,
}) => {
  const pathLength = 1520;
  const dashOffset = (1 - Math.min(1, Math.max(0, progress))) * pathLength;

  return (
    <div
      style={{
        position: 'absolute',
        top: 368 - 250,
        left: 960 - 250,
        width: 500,
        height: 500,
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: 'center center',
        pointerEvents: 'none',
        zIndex: 10,
      }}
    >
      <svg width="500" height="500" viewBox="0 0 500 500" fill="none">
        {/* Soft brush under-layer glow */}
        <circle
          cx="250"
          cy="250"
          r="225"
          stroke="rgba(197, 141, 107, 0.25)"
          strokeWidth="38"
          strokeLinecap="round"
          strokeDasharray={pathLength}
          strokeDashoffset={dashOffset}
          filter="blur(8px)"
        />

        {/* Primary Calligraphy Enso Path */}
        <path
          d="M 250 25 
             C 375 25, 475 125, 475 250 
             C 475 375, 375 475, 250 475 
             C 125 475, 25 375, 25 250 
             C 25 140, 105 50, 210 28"
          stroke="url(#ensoGrad)"
          strokeWidth="34"
          strokeLinecap="round"
          strokeDasharray={pathLength}
          strokeDashoffset={dashOffset}
        />

        {/* Secondary organic bristle stroke */}
        <path
          d="M 260 32 
             C 380 32, 470 130, 470 250 
             C 470 370, 372 468, 250 468 
             C 130 468, 32 370, 32 250 
             C 32 148, 110 58, 216 34"
          stroke="rgba(167, 123, 88, 0.75)"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={pathLength}
          strokeDashoffset={dashOffset}
        />

        <defs>
          <linearGradient id="ensoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C58D6B" />
            <stop offset="50%" stopColor="#B88B68" />
            <stop offset="100%" stopColor="#8A5F40" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};
