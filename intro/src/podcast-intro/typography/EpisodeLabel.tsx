import React from 'react';
import { useCurrentFrame, interpolate, Easing } from 'remotion';

export const EpisodeLabel: React.FC<{ text?: string }> = ({ text = 'EPISODE 01' }) => {
  const frame = useCurrentFrame();

  const opacity = interpolate(frame, [0, 14], [0, 0.78], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const translateY = interpolate(frame, [0, 14], [8, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const letterSpacing = interpolate(frame, [0, 14], [0.28, 0.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${translateY}px)`,
        letterSpacing: `${letterSpacing}em`,
        fontFamily: '"Manrope", sans-serif',
        fontSize: 16,
        fontWeight: 700,
        textTransform: 'uppercase',
        color: 'rgba(68, 55, 47, 0.78)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
      }}
    >
      <span style={{ width: 18, height: 1.5, backgroundColor: '#A77B58', display: 'inline-block' }} />
      <span>{text}</span>
      <span style={{ width: 18, height: 1.5, backgroundColor: '#A77B58', display: 'inline-block' }} />
    </div>
  );
};
