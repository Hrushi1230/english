import React from 'react';
import { useCurrentFrame, interpolate, Easing } from 'remotion';
import { StudioDeskEnv } from '../graphics/StudioDeskEnv';
import { SakuraPetals } from '../../podcast-intro/environment/SakuraPetals';
import { DustParticles } from '../../podcast-intro/environment/DustParticles';
import { CoffeeSteam } from '../../podcast-intro/environment/CoffeeSteam';

export const PaperAtmosphere: React.FC = () => {
  const frame = useCurrentFrame();

  // Subtle camera push: 1.025 -> 1.012
  const camScale = interpolate(frame, [0, 59], [1.025, 1.012], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      {/* Pristine Japanese Studio Desk Environment */}
      <StudioDeskEnv
        cameraScale={camScale}
        origin="50% 45%"
        logoOpacity={0}
      />

      {/* Coffee steam from the ceramic mug on the right */}
      <div style={{ position: 'absolute', left: 1685, top: 790, zIndex: 20 }}>
        <CoffeeSteam scale={0.7} activeFromFrame={0} />
      </div>

      {/* Subtle floating dust motes and drifting sakura petals */}
      <DustParticles count={20} />
      <SakuraPetals layerMultiplier={0.85} />
    </div>
  );
};
