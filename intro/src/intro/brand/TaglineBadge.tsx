import React from 'react';

interface TaglineBadgeProps {
  opacity: number;
  yOffset?: number;
  scale?: number;
}

export const TaglineBadge: React.FC<TaglineBadgeProps> = ({
  opacity,
  yOffset = 0,
  scale = 1.0,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 738 + yOffset,
        left: 0,
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: 'center center',
        pointerEvents: 'none',
        zIndex: 15,
      }}
    >
      <div
        style={{
          backgroundColor: '#B86B52',
          padding: '11px 46px',
          borderRadius: 24,
          boxShadow: '0 4px 14px rgba(184, 107, 82, 0.3)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span
          style={{
            fontFamily: '"Manrope", sans-serif',
            fontSize: 17,
            fontWeight: 700,
            color: '#FFF9F0',
            letterSpacing: '0.26em',
            textTransform: 'uppercase',
          }}
        >
          LISTEN • SPEAK • GROW
        </span>
      </div>
    </div>
  );
};
