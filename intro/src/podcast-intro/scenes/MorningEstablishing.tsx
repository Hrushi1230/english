import React from 'react';
import { useCurrentFrame, interpolate, Easing } from 'remotion';
import { ShojiRoom } from '../environment/ShojiRoom';
import { SakuraBranch } from '../environment/SakuraBranch';
import { SakuraPetals } from '../environment/SakuraPetals';
import { SunRays } from '../environment/SunRays';
import { DustParticles } from '../environment/DustParticles';
import { CurtainMotion } from '../environment/CurtainMotion';
import { CoffeeSteam } from '../environment/CoffeeSteam';

export const MorningEstablishing: React.FC = () => {
  const frame = useCurrentFrame();

  // Camera starts focused on Shoji window with blooming sakura, then smoothly pans right toward Aanya
  const camScale = interpolate(frame, [0, 89], [1.38, 1.25], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const camOriginX = interpolate(frame, [0, 89], [14, 26], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const camOriginY = interpolate(frame, [0, 89], [38, 52], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Focus simulation: blur 7px -> 0px across frames 0–40
  const bgBlur = interpolate(frame, [0, 40], [7, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Foreground Sakura branch parallax shift (multiplier 1.35x)
  const sakuraXShift = interpolate(frame, [0, 89], [0, -55], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Aanya blink around frames 83–88
  const isAanyaBlinking = frame >= 83 && frame <= 88;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      {/* Canonical Japanese Podcast Room with Camera Reframing */}
      <ShojiRoom
        cameraScale={camScale}
        origin={`${camOriginX}% ${camOriginY}%`}
        blur={bgBlur}
      />

      {/* Coffee steam rising from Aanya's mug */}
      <div style={{ position: 'absolute', left: 210, top: 760, zIndex: 25 }}>
        <CoffeeSteam scale={0.7} activeFromFrame={30} />
      </div>

      {/* Aanya Micro-Blink Overlay on Canonical Artwork */}
      {isAanyaBlinking && (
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

      {/* Sheer Linen Curtain with gentle breathing drift */}
      <CurtainMotion />

      {/* Atmospheric Morning Sunbeam & Dust Particles */}
      <SunRays baseOpacity={0.62} />
      <DustParticles count={24} />

      {/* Drifting Sakura Petals */}
      <SakuraPetals layerMultiplier={1.35} />

      {/* Extreme Foreground Sakura Branch (1.35x multiplier) */}
      <SakuraBranch
        blur={interpolate(frame, [0, 35], [5, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}
        xShift={sakuraXShift}
      />
    </div>
  );
};
