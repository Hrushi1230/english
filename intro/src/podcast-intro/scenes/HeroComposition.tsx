import React from 'react';
import { useCurrentFrame, interpolate } from 'remotion';
import { ShojiRoom } from '../environment/ShojiRoom';
import { CurtainMotion } from '../environment/CurtainMotion';
import { SunRays } from '../environment/SunRays';
import { DustParticles } from '../environment/DustParticles';
import { SakuraPetals } from '../environment/SakuraPetals';
import { CoffeeSteam } from '../environment/CoffeeSteam';

export const HeroComposition: React.FC = () => {
  const frame = useCurrentFrame();

  // Subtle camera settle: 1.022 -> 1.01
  const cameraScale = interpolate(frame, [0, 59], [1.022, 1.01], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      {/* Full Canonical Japanese Podcast Scene */}
      <ShojiRoom cameraScale={cameraScale} origin="50% 50%" />

      {/* Coffee steam rising from both hosts' ceramic mugs */}
      <div style={{ position: 'absolute', left: 210, top: 760, zIndex: 25 }}>
        <CoffeeSteam scale={0.75} activeFromFrame={0} />
      </div>
      <div style={{ position: 'absolute', left: 1690, top: 780, zIndex: 25 }}>
        <CoffeeSteam scale={0.75} activeFromFrame={0} />
      </div>

      <CurtainMotion />

      {/* Atmospheric lighting and organic drifting sakura */}
      <SunRays baseOpacity={0.68} />
      <DustParticles count={28} />
      <SakuraPetals layerMultiplier={1.0} />
    </div>
  );
};
