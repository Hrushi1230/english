import React from 'react';
import { useCurrentFrame, interpolate, Easing } from 'remotion';
import { StudioDeskEnv } from '../graphics/StudioDeskEnv';
import { EnsoBrushCircle } from '../graphics/EnsoBrushCircle';
import { SunBloom } from '../graphics/SunBloom';
import { MountFuji } from '../graphics/MountFuji';
import { SakuraBonsai } from '../graphics/SakuraBonsai';
import { MicSilhouette } from '../graphics/MicSilhouette';
import { SakuraPetals } from '../../podcast-intro/environment/SakuraPetals';
import { DustParticles } from '../../podcast-intro/environment/DustParticles';
import { CoffeeSteam } from '../../podcast-intro/environment/CoffeeSteam';

export const LogoConstruction: React.FC = () => {
  const frame = useCurrentFrame();

  // Mount Fuji emergence (frames 0–30)
  const fujiOpacity = interpolate(frame, [0, 30], [0, 0.95], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const fujiY = interpolate(frame, [0, 30], [12, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Sakura Bonsai emergence (frames 8–38)
  const bonsaiOpacity = interpolate(frame, [8, 38], [0, 0.95], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const bonsaiBloom = interpolate(frame, [8, 38], [0.75, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Studio Microphone silhouette resolution (frames 18–48)
  const micOpacity = interpolate(frame, [18, 45], [0, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const micScale = interpolate(frame, [18, 45], [0.94, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <StudioDeskEnv
        cameraScale={1.008}
        origin="50% 45%"
        logoOpacity={0}
      />

      {/* Primary Enso Circle & Sun */}
      <SunBloom opacity={0.95} scale={1.0} />
      <EnsoBrushCircle progress={1.0} opacity={1.0} />

      {/* Vector Silhouettes resolving */}
      <MountFuji opacity={fujiOpacity} yOffset={fujiY} />
      <SakuraBonsai opacity={bonsaiOpacity} bloomProgress={bonsaiBloom} />
      <MicSilhouette opacity={micOpacity} scale={micScale} />

      {/* Living Environment */}
      <div style={{ position: 'absolute', left: 1685, top: 790, zIndex: 20 }}>
        <CoffeeSteam scale={0.7} activeFromFrame={0} />
      </div>

      <DustParticles count={24} />
      <SakuraPetals layerMultiplier={1.0} />
    </div>
  );
};
