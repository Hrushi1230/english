import React from 'react';
import { useCurrentFrame } from 'remotion';

export const SakuraBranch: React.FC<{ blur?: number; xShift?: number; opacity?: number }> = ({
  blur = 0,
  xShift = 0,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();
  const branchSway = Math.sin(frame / 22) * 2.5;

  return (
    <div
      style={{
        position: 'absolute',
        top: -60,
        left: -80 + xShift,
        width: 620,
        height: 520,
        transform: `translateY(${branchSway}px)`,
        filter: blur > 0 ? `blur(${blur}px)` : undefined,
        opacity,
        zIndex: 50,
        pointerEvents: 'none',
      }}
    >
      <svg width="620" height="520" viewBox="0 0 620 520" fill="none">
        {/* Main Branch */}
        <path
          d="M0 40C120 70 240 130 380 160C450 175 530 165 600 130"
          stroke="#684732"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <path
          d="M200 115C250 80 320 60 390 50"
          stroke="#684732"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M340 150C390 200 450 250 490 290"
          stroke="#684732"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M260 135C290 170 330 210 360 230"
          stroke="#523624"
          strokeWidth="6"
          strokeLinecap="round"
        />

        {/* Blossom Clusters */}
        {[
          { cx: 160, cy: 90, r: 24, scale: 1.1 },
          { cx: 220, cy: 75, r: 22, scale: 0.9 },
          { cx: 280, cy: 60, r: 26, scale: 1.2 },
          { cx: 360, cy: 50, r: 20, scale: 0.85 },
          { cx: 270, cy: 140, r: 28, scale: 1.3 },
          { cx: 330, cy: 155, r: 25, scale: 1.0 },
          { cx: 410, cy: 165, r: 27, scale: 1.15 },
          { cx: 480, cy: 150, r: 23, scale: 0.95 },
          { cx: 560, cy: 135, r: 21, scale: 0.8 },
          { cx: 350, cy: 210, r: 24, scale: 1.05 },
          { cx: 440, cy: 240, r: 26, scale: 1.1 },
          { cx: 490, cy: 285, r: 22, scale: 0.9 },
        ].map((blossom, idx) => (
          <g key={idx} transform={`translate(${blossom.cx}, ${blossom.cy}) scale(${blossom.scale})`}>
            {/* 5 Petals */}
            {[0, 72, 144, 216, 288].map((angle, pIdx) => (
              <path
                key={pIdx}
                d="M0 0 C-10 -15 -18 -26 0 -36 C18 -26 10 -15 0 0"
                fill="url(#branchPetalGrad)"
                transform={`rotate(${angle})`}
                opacity={0.92}
              />
            ))}
            {/* Center Pistils */}
            <circle cx="0" cy="0" r="4.5" fill="#E88C9C" />
            <circle cx="0" cy="0" r="2.5" fill="#FDE2E6" />
          </g>
        ))}

        <defs>
          <linearGradient id="branchPetalGrad" x1="0" y1="-36" x2="0" y2="0" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFF7F9" />
            <stop offset="0.7" stopColor="#F9CAD3" />
            <stop offset="1" stopColor="#E49CA9" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};
