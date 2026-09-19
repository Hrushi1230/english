import React from 'react';
import { useCurrentFrame, interpolate } from 'remotion';
import { ShojiRoom } from '../environment/ShojiRoom';
import { CurtainMotion } from '../environment/CurtainMotion';
import { SunRays } from '../environment/SunRays';
import { DustParticles } from '../environment/DustParticles';
import { SakuraPetals } from '../environment/SakuraPetals';
import { CoffeeSteam } from '../environment/CoffeeSteam';
import { EpisodeLabel } from '../typography/EpisodeLabel';
import { EpisodeTitle } from '../typography/EpisodeTitle';
import { BrandLockup } from '../typography/BrandLockup';

export const EpisodeTransition: React.FC = () => {
  const frame = useCurrentFrame();

  // Gentle settle to exact 1.00 scale at frame 449 (matching cover.png 1:1)
  const cameraScale = interpolate(frame, [0, 59], [1.005, 1.000], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Soft transition of episode title dominance (relative frames 30–48 / master 420–438)
  const titleOpacity = interpolate(frame, [30, 48], [1.0, 0.85], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      {/* Canonical Japanese Podcast Room — Seamless 1:1 match to cover.png */}
      <ShojiRoom cameraScale={cameraScale} origin="50% 50%" />

      {/* Coffee steam gently rising */}
      <div style={{ position: 'absolute', left: 210, top: 760, zIndex: 25 }}>
        <CoffeeSteam scale={0.75} activeFromFrame={0} />
      </div>
      <div style={{ position: 'absolute', left: 1690, top: 780, zIndex: 25 }}>
        <CoffeeSteam scale={0.75} activeFromFrame={0} />
      </div>

      <CurtainMotion />

      {/* Center Layout: Brand Lockup & Settled Episode Title */}
      <div
        style={{
          position: 'absolute',
          top: 200,
          left: 640,
          width: 640,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          zIndex: 38,
          pointerEvents: 'none',
        }}
      >
        {/* Brand Lockup: ENGLISH SPACE */}
        <BrandLockup />

        <div style={{ width: 140, height: 1, backgroundColor: 'rgba(167, 123, 88, 0.35)', margin: '4px 0' }} />

        {/* Settled Episode Title */}
        <div style={{ opacity: titleOpacity, transform: 'scale(0.94)' }}>
          <EpisodeLabel text="EPISODE 01" />
          <EpisodeTitle
            line1="Why Do I Understand English"
            line2="But Can't Speak It?"
          />
        </div>
      </div>

      {/* Sunlight peak and drifting sakura petals */}
      <SunRays baseOpacity={0.72} peakFrame={15} />
      <DustParticles count={32} />
      <SakuraPetals layerMultiplier={1.0} />
    </div>
  );
};
