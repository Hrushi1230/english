import React from 'react';
import { useCurrentFrame, interpolate, Img } from 'remotion';
import { INTRO_ASSETS } from '../assets';
import { CoffeeSteam } from '../environment/CoffeeSteam';

interface ArjunProps {
  x?: number;
  y?: number;
  scale?: number;
  opacity?: number;
  isPlacingCup?: boolean;
  isLookingAtAanya?: boolean;
  blinkFrames?: number[];
  style?: React.CSSProperties;
}

export const Arjun: React.FC<ArjunProps> = ({
  x = 1140,
  y = 230,
  scale = 1.0,
  opacity = 1.0,
  isPlacingCup = false,
  isLookingAtAanya = false,
  blinkFrames = [112, 298],
  style,
}) => {
  const frame = useCurrentFrame();

  // Subtle natural breathing (offset from Aanya so not robotic)
  const breathY = Math.sin((frame + 6) / 18) * 1.5;

  // Eyeline / head angle turn toward Aanya (leftwards)
  const lookAngle = isLookingAtAanya ? -1.8 : 0;
  const lookShiftX = isLookingAtAanya ? -6 : 0;

  // Cup placement micro-motion (frames 120–149)
  const cupPlacementY = isPlacingCup
    ? interpolate(frame, [120, 143, 160], [-18, 0, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // Blink logic: natural 6-frame cycle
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
        top: y + breathY + cupPlacementY,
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
          src={INTRO_ASSETS.images.arjun}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 18%',
          }}
        />

        {/* Coffee Steam rising from his mug */}
        <div style={{ position: 'absolute', bottom: 100, left: 190, zIndex: 30 }}>
          <CoffeeSteam x={0} y={0} scale={0.8} activeFromFrame={143} />
        </div>

        {/* Blink eyelid overlay simulation */}
        {isBlinking && (
          <div
            style={{
              position: 'absolute',
              top: '25%',
              left: '42%',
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
            background: 'linear-gradient(225deg, rgba(255, 226, 166, 0.25) 0%, transparent 45%, rgba(68, 55, 47, 0.08) 100%)',
            pointerEvents: 'none',
          }}
        />
      </div>

      {/* Host Nameplate / Editorial Tag */}
      <div
        style={{
          position: 'absolute',
          bottom: -18,
          right: 40,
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
        <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#A9B9A1' }} />
        <span
          style={{
            fontFamily: '"Manrope", sans-serif',
            fontSize: 15,
            fontWeight: 600,
            color: '#44372F',
            letterSpacing: '0.08em',
          }}
        >
          ARJUN
        </span>
      </div>
    </div>
  );
};
