import React from 'react';
import { Img, staticFile } from 'remotion';

interface StudioDeskEnvProps {
  cameraScale?: number;
  cameraX?: number;
  cameraY?: number;
  origin?: string;
  logoOpacity?: number;
  blur?: number;
}

export const StudioDeskEnv: React.FC<StudioDeskEnvProps> = ({
  cameraScale = 1.0,
  cameraX = 0,
  cameraY = 0,
  origin = '50% 50%',
  logoOpacity = 0,
  blur = 0,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        zIndex: 1,
      }}
    >
      {/* Camera Motion Container */}
      <div
        style={{
          width: '100%',
          height: '100%',
          transform: `scale(${cameraScale}) translate(${cameraX}px, ${cameraY}px)`,
          transformOrigin: origin,
          filter: blur > 0 ? `blur(${blur}px)` : undefined,
        }}
      >
        {/* Base Layer: Clean Japanese Desk Environment */}
        <Img
          src={staticFile('assets/desk_clean_background.jpg')}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />

        {/* Master Reference Layer with Full Hand-Painted Logo & Text */}
        {logoOpacity > 0 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              opacity: logoOpacity,
              transition: 'opacity 0.05s linear',
            }}
          >
            <Img
              src={staticFile('assets/desk_reference_1080p.jpg')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          </div>
        )}
      </div>

      {/* Atmospheric Morning Sunlight & Soft Glow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(135deg, rgba(255, 238, 186, 0.16) 0%, rgba(255, 213, 188, 0.06) 45%, transparent 80%)',
          pointerEvents: 'none',
          mixBlendMode: 'screen',
        }}
      />
    </div>
  );
};
