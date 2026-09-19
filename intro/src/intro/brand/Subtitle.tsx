import React from 'react';

interface SubtitleProps {
  opacity: number;
  yOffset?: number;
}

export const Subtitle: React.FC<SubtitleProps> = ({
  opacity,
  yOffset = 0,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 646 + yOffset,
        left: 0,
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 14,
        opacity,
        pointerEvents: 'none',
        zIndex: 15,
      }}
    >
      {/* Divider rule with centered terracotta dot */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          width: 460,
        }}
      >
        <div style={{ flex: 1, height: 1.5, backgroundColor: '#C58D6B', opacity: 0.7 }} />
        <div
          style={{
            width: 7,
            height: 7,
            borderRadius: '50%',
            backgroundColor: '#C58D6B',
          }}
        />
        <div style={{ flex: 1, height: 1.5, backgroundColor: '#C58D6B', opacity: 0.7 }} />
      </div>

      {/* Subtitle Text */}
      <span
        style={{
          fontFamily: '"Manrope", "Inter", sans-serif',
          fontSize: 17,
          fontWeight: 700,
          color: '#382A20',
          letterSpacing: '0.23em',
          textTransform: 'uppercase',
          textShadow: '0 1px 4px rgba(255, 249, 240, 0.9)',
        }}
      >
        SIMPLE ENGLISH. REAL CONVERSATIONS.
      </span>
    </div>
  );
};
