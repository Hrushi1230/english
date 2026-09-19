import React from 'react';
import { Img } from 'remotion';
import { INTRO_ASSETS } from '../assets';

interface ShojiRoomProps {
  cameraScale?: number;
  cameraX?: number;
  cameraY?: number;
  origin?: string;
  blur?: number;
  opacity?: number;
}

export const ShojiRoom: React.FC<ShojiRoomProps> = ({
  cameraScale = 1.0,
  cameraX = 0,
  cameraY = 0,
  origin = 'center center',
  blur = 0,
  opacity = 1,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        zIndex: 10,
        opacity,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `scale(${cameraScale}) translate(${cameraX}px, ${cameraY}px)`,
          transformOrigin: origin,
          filter: blur > 0 ? `blur(${blur}px)` : undefined,
          transition: 'filter 0.1s ease',
        }}
      >
        {/* Canonical Japanese English Space Podcast Cover Artwork */}
        <Img
          src={INTRO_ASSETS.images.canonicalCover}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </div>

      {/* Atmospheric Warm Morning Ambient Glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(ellipse at 30% 25%, rgba(255, 238, 186, 0.12) 0%, rgba(255, 213, 188, 0.05) 50%, rgba(68, 55, 47, 0.06) 100%)',
          mixBlendMode: 'soft-light',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};
