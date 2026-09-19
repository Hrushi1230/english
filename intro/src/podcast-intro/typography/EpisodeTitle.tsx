import React from 'react';
import { useCurrentFrame, interpolate, Easing } from 'remotion';

interface EpisodeTitleProps {
  line1?: string;
  line2?: string;
}

export const EpisodeTitle: React.FC<EpisodeTitleProps> = ({
  line1 = 'Why Do I Understand English',
  line2 = "But Can't Speak It?",
}) => {
  const frame = useCurrentFrame();

  // Line 1: Starts at relative frame 15 (frames 345-359 of master)
  const l1Opacity = interpolate(frame, [15, 27], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const l1Y = interpolate(frame, [15, 29], [16, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const l1Blur = interpolate(frame, [15, 27], [7, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Line 2: Starts at relative frame 30 (frames 360-374 of master)
  const l2Opacity = interpolate(frame, [30, 42], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const l2Y = interpolate(frame, [30, 44], [14, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const l2Blur = interpolate(frame, [30, 42], [7, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        maxWidth: 620,
        margin: '0 auto',
      }}
    >
      <div
        style={{
          fontFamily: '"Cormorant Garamond", "DM Serif Display", serif',
          fontSize: 44,
          fontWeight: 600,
          lineHeight: 1.15,
          color: '#44372F',
          opacity: l1Opacity,
          transform: `translateY(${l1Y}px)`,
          filter: l1Blur > 0.1 ? `blur(${l1Blur}px)` : undefined,
          textShadow: '0 2px 10px rgba(255, 249, 240, 0.8)',
        }}
      >
        {line1}
      </div>

      <div
        style={{
          fontFamily: '"Cormorant Garamond", "DM Serif Display", serif',
          fontSize: 42,
          fontWeight: 600,
          fontStyle: 'italic',
          lineHeight: 1.2,
          marginTop: 6,
          color: '#A77B58',
          opacity: l2Opacity,
          transform: `translateY(${l2Y}px)`,
          filter: l2Blur > 0.1 ? `blur(${l2Blur}px)` : undefined,
          textShadow: '0 2px 10px rgba(255, 249, 240, 0.8)',
        }}
      >
        {line2}
      </div>
    </div>
  );
};
