import React from 'react';
import { useCurrentFrame, interpolate } from 'remotion';

export const SunRays: React.FC<{ baseOpacity?: number; peakFrame?: number }> = ({
  baseOpacity = 0.65,
  peakFrame = 405,
}) => {
  const frame = useCurrentFrame();

  // Gentle breathing: low frequency sine wave
  const breathe = Math.sin(frame / 35) * 0.06;

  // Gentle peak around scene 6 (frames 405-419)
  const peakIntensity = interpolate(
    frame,
    [peakFrame - 20, peakFrame, peakFrame + 20],
    [0, 0.12, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const opacity = Math.min(0.85, Math.max(0.45, baseOpacity + breathe + peakIntensity));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 35,
        overflow: 'hidden',
        mixBlendMode: 'screen',
      }}
    >
      {/* Primary Sweeping Sunbeam */}
      <div
        style={{
          position: 'absolute',
          top: -200,
          left: -150,
          width: 1400,
          height: 1500,
          transform: 'rotate(-28deg)',
          background: 'radial-gradient(ellipse at top left, rgba(255, 238, 186, 0.55) 0%, rgba(255, 226, 166, 0.28) 42%, rgba(255, 213, 188, 0) 75%)',
          filter: 'blur(45px)',
          opacity,
        }}
      />

      {/* Secondary Soft Rim Light Beam */}
      <div
        style={{
          position: 'absolute',
          top: -100,
          left: 150,
          width: 800,
          height: 1200,
          transform: 'rotate(-24deg)',
          background: 'linear-gradient(135deg, rgba(255, 245, 215, 0.35) 0%, rgba(255, 230, 180, 0.12) 50%, transparent 80%)',
          filter: 'blur(35px)',
          opacity: opacity * 0.75,
        }}
      />
    </div>
  );
};
