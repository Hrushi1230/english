import React from 'react';
import { useCurrentFrame, interpolate, Easing } from 'remotion';
import { ShojiRoom } from '../environment/ShojiRoom';
import { CurtainMotion } from '../environment/CurtainMotion';
import { SunRays } from '../environment/SunRays';
import { DustParticles } from '../environment/DustParticles';
import { SakuraPetals } from '../environment/SakuraPetals';
import { CoffeeSteam } from '../environment/CoffeeSteam';

export const HostPreparation: React.FC = () => {
  const frame = useCurrentFrame();

  // Shot 2A: Medium shot on Aanya (frames 0–29 / master 90–119)
  // Shot 2B: Eyeline cut to Arjun (frames 30–89 / master 120–179)
  const isAanyaShot = frame < 30;

  // Aanya camera slow push-in: 1.62 -> 1.66
  const aanyaScale = interpolate(frame, [0, 29], [1.62, 1.66], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Arjun camera slow push-in: 1.62 -> 1.67
  const arjunScale = interpolate(frame, [30, 89], [1.62, 1.67], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Blinking states
  const isAanyaBlink = isAanyaShot && frame >= 16 && frame <= 21;
  const isArjunBlink = !isAanyaShot && frame >= 52 && frame <= 57;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      {/* Canonical Japanese Artwork reframed to respective hosts */}
      {isAanyaShot ? (
        <>
          <ShojiRoom
            cameraScale={aanyaScale}
            origin="20% 55%"
          />
          <CurtainMotion />

          {/* Coffee steam rising from Aanya's mug */}
          <div style={{ position: 'absolute', left: 420, top: 780, zIndex: 25 }}>
            <CoffeeSteam scale={0.8} activeFromFrame={0} />
          </div>

          {/* Aanya Micro-Blink */}
          {isAanyaBlink && (
            <div
              style={{
                position: 'absolute',
                left: 338,
                top: 452,
                width: 58,
                height: 14,
                borderRadius: '50%',
                background: 'radial-gradient(ellipse, #F4D5BC 80%, transparent 100%)',
                opacity: 0.95,
                zIndex: 26,
                filter: 'blur(0.8px)',
              }}
            />
          )}
        </>
      ) : (
        <>
          <ShojiRoom
            cameraScale={arjunScale}
            origin="86% 55%"
          />

          {/* Coffee steam rising from Arjun's mug (contact sound at frame 143 / relative frame 53) */}
          <div style={{ position: 'absolute', left: 1480, top: 780, zIndex: 25 }}>
            <CoffeeSteam scale={0.85} activeFromFrame={53} />
          </div>

          {/* Paper lantern ambient warm pulse in Arjun's background */}
          <div
            style={{
              position: 'absolute',
              right: 80,
              top: 40,
              width: 220,
              height: 220,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(255, 238, 186, 0.28) 0%, transparent 70%)',
              mixBlendMode: 'screen',
              pointerEvents: 'none',
            }}
          />

          {/* Arjun Micro-Blink */}
          {isArjunBlink && (
            <div
              style={{
                position: 'absolute',
                right: 320,
                top: 430,
                width: 56,
                height: 14,
                borderRadius: '50%',
                background: 'radial-gradient(ellipse, #F4D5BC 80%, transparent 100%)',
                opacity: 0.95,
                zIndex: 26,
                filter: 'blur(0.8px)',
              }}
            />
          )}
        </>
      )}

      {/* Atmospheric lighting & drifting petals */}
      <SunRays baseOpacity={0.65} />
      <DustParticles count={22} />
      <SakuraPetals layerMultiplier={1.1} />
    </div>
  );
};
