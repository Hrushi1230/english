import React from 'react';
import { useCurrentFrame, interpolate, Img } from 'remotion';
import { INTRO_ASSETS } from '../assets';

interface AanyaProps {
  x?: number;
  y?: number;
  scale?: number;
  opacity?: number;
  isAdjustingHeadphones?: boolean;
  isLookingAtArjun?: boolean;
  blinkFrames?: number[];
  style?: React.CSSProperties;
}

export const Aanya: React.FC<AanyaProps> = ({
  x = 260,
  y = 230,
  scale = 1.0,
  opacity = 1.0,
  isAdjustingHeadphones = false,
  isLookingAtArjun = false,
  blinkFrames = [84, 286],
  style,
}) => {
  const frame = useCurrentFrame();

  // Subtle natural breathing (Section 18)
  const breathY = Math.sin(frame / 18) * 1.5;

  // Eyeline / head angle turn toward Arjun (Section 7 & 10)
  const lookAngle = isLookingAtArjun ? 1.8 : 0;
  const lookShiftX = isLookingAtArjun ? 6 : 0;

  // Headphone adjust gesture micro-shift
  const adjustArmY = isAdjustingHeadphones
    ? interpolate(frame, [60, 75, 95], [10, -6, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Blink logic: natural 6-frame cycle (Section 6)
  let isBlinking = false;
  for (const bFrame of blinkFrames) {
    if (frame >= bFrame && frame <= bFrame + 5) {
      isBlinking = true;
      break;
    }
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: x + lookShiftX,
        top: y + breathY + adjustArmY,
        transform: `scale(${scale}) rotate(${lookAngle}deg)`,
        transformOrigin: 'bottom center',
        opacity,
        zIndex: 28,
        filter: 'drop-shadow(0 10px 24px rgba(68, 55, 47, 0.22))',
        ...style,
      }}
    >
      {/* Character Portrait with Studio Framing */}
      <div
        style={{
          position: 'relative',
          width: 500,
          height: 560,
          borderRadius: 24,
          overflow: 'hidden',
          border: '2px solid rgba(255, 249, 240, 0.75)',
          boxShadow: '0 12px 36px rgba(68, 55, 47, 0.2)',
          background: '#FFF9F0',
          maskImage: 'linear-gradient(to bottom, black 88%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 88%, transparent 100%)',
        }}
      >
        <Img
          src={INTRO_ASSETS.images.aanya}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 18%',
          }}
        />

        {/* Blink eyelid overlay simulation */}
        {isBlinking && (
          <div
            style={{
              position: 'absolute',
              top: '25%',
              left: '38%',
              width: '28%',
              height: '8%',
              background: 'radial-gradient(ellipse, #F4D5BC 70%, transparent 100%)',
              opacity: 0.92,
              filter: 'blur(1px)',
            }}
          />
        )}

        {/* Warm Morning Sunlight Edge Highlight */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(135deg, rgba(255, 226, 166, 0.28) 0%, transparent 45%, rgba(68, 55, 47, 0.08) 100%)',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Host Nameplate / Editorial Tag */}
      <div
        style={{
          position: 'absolute',
          bottom: -18,
          left: 40,
          backgroundColor: '#FFF9F0',
          padding: '4px 18px',
          borderRadius: 20,
          border: '1.5px solid #A77B58',
          boxShadow: '0 4px 12px rgba(68, 55, 47, 0.12)',
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#C58D6B' }} />
        <span
          style={{
            fontFamily: '"Manrope", sans-serif',
            fontSize: 15,
            fontWeight: 600,
            color: '#44372F',
            letterSpacing: '0.08em',
          }}
        >
          AANYA
        </span>
      </div>
    </div>
  );
};
