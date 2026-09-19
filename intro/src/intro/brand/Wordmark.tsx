import React from 'react';

interface WordmarkProps {
  opacity: number;
  tracking?: number; // em
  yOffset?: number;
  blur?: number;
}

export const Wordmark: React.FC<WordmarkProps> = ({
  opacity,
  tracking = 0.18,
  yOffset = 0,
  blur = 0,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 532 + yOffset,
        left: 0,
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        opacity,
        filter: blur > 0.1 ? `blur(${blur}px)` : undefined,
        pointerEvents: 'none',
        zIndex: 15,
      }}
    >
      <span
        style={{
          fontFamily: '"Manrope", "Montserrat", "Inter", sans-serif',
          fontSize: 68,
          fontWeight: 800,
          color: '#261C16',
          letterSpacing: `${tracking}em`,
          textTransform: 'uppercase',
          textShadow: '0 2px 8px rgba(255, 249, 240, 0.9), 0 1px 2px rgba(68, 55, 47, 0.15)',
        }}
      >
        ENGLISH SPACE
      </span>
    </div>
  );
};
