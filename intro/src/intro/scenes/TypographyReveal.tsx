import React from 'react';
import { useCurrentFrame, interpolate, Easing } from 'remotion';
import { StudioDeskEnv } from '../graphics/StudioDeskEnv';
import { EnsoBrushCircle } from '../graphics/EnsoBrushCircle';
import { SunBloom } from '../graphics/SunBloom';
import { MountFuji } from '../graphics/MountFuji';
import { SakuraBonsai } from '../graphics/SakuraBonsai';
import { MicSilhouette } from '../graphics/MicSilhouette';
import { Wordmark } from '../brand/Wordmark';
import { Subtitle } from '../brand/Subtitle';
import { SakuraPetals } from '../../podcast-intro/environment/SakuraPetals';
import { DustParticles } from '../../podcast-intro/environment/DustParticles';
import { CoffeeSteam } from '../../podcast-intro/environment/CoffeeSteam';

export const TypographyReveal: React.FC = () => {
  const frame = useCurrentFrame();

  // ENGLISH SPACE reveal (relative frames 0–32)
  const wmOpacity = interpolate(frame, [0, 26], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const wmY = interpolate(frame, [0, 26], [14, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const wmBlur = interpolate(frame, [0, 26], [7, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const wmTracking = interpolate(frame, [0, 32], [0.24, 0.18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Subtitle reveal (relative frames 22–48)
  const subOpacity = interpolate(frame, [22, 48], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const subY = interpolate(frame, [22, 48], [10, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <StudioDeskEnv
        cameraScale={1.004}
        origin="50% 45%"
        logoOpacity={0}
      />

      {/* Established Logo Mark */}
      <SunBloom opacity={0.95} scale={1.0} />
      <EnsoBrushCircle progress={1.0} opacity={1.0} />
      <MountFuji opacity={0.95} />
      <SakuraBonsai opacity={0.95} bloomProgress={1.0} />
      <MicSilhouette opacity={1.0} scale={1.0} />

      {/* Crisp Editorial Typography on Spotless Wall */}
      <Wordmark
        opacity={wmOpacity}
        tracking={wmTracking}
        yOffset={wmY}
        blur={wmBlur}
      />

      <Subtitle
        opacity={subOpacity}
        yOffset={subY}
      />

      {/* Living Environment */}
      <div style={{ position: 'absolute', left: 1685, top: 790, zIndex: 20 }}>
        <CoffeeSteam scale={0.7} activeFromFrame={0} />
      </div>

      <DustParticles count={26} />
      <SakuraPetals layerMultiplier={1.0} />
    </div>
  );
};
