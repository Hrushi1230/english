import React from 'react';
import { useCurrentFrame, interpolate, Easing } from 'remotion';

export const BrandLockup: React.FC = () => {
  const frame = useCurrentFrame();

  const opacity = interpolate(frame, [0, 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const translateY = interpolate(frame, [0, 18], [6, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        opacity,
        transform: `translateY(${translateY}px)`,
        textAlign: 'center',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
        }}
      >
        <div style={{ width: 28, height: 1, backgroundColor: '#A77B58' }} />
        <span
          style={{
            fontFamily: '"Cormorant Garamond", "DM Serif Display", serif',
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: '0.22em',
            color: '#44372F',
            textTransform: 'uppercase',
          }}
        >
          ENGLISH SPACE
        </span>
        <div style={{ width: 28, height: 1, backgroundColor: '#A77B58' }} />
      </div>

      <div
        style={{
          fontFamily: '"Manrope", sans-serif',
          fontSize: 14,
          fontWeight: 500,
          letterSpacing: '0.12em',
          color: 'rgba(68, 55, 47, 0.72)',
          marginTop: 4,
          textTransform: 'lowercase',
        }}
      >
        conversations for better English
      </div>
    </div>
  );
};
