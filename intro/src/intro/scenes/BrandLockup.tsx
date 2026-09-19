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
import { TaglineBadge } from '../brand/TaglineBadge';
import { SakuraPetals } from '../../podcast-intro/environment/SakuraPetals';
import { DustParticles } from '../../podcast-intro/environment/DustParticles';
import { CoffeeSteam } from '../../podcast-intro/environment/CoffeeSteam';

export const BrandLockup: React.FC = () => {
  const frame = useCurrentFrame();

  // Tagline badge entrance (frames 0–22)
  const badgeOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const badgeY = interpolate(frame, [0, 20], [10, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const badgeScale = interpolate(frame, [0, 20], [0.94, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Crossfade into authentic reference texture at the climax (frames 24–45)
  const refCrossfade = interpolate(frame, [24, 45], [0, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Vector overlays opacity inversely dims so there is zero doubling during crossfade
  const vectorOpacity = 1.0 - refCrossfade;

  // Camera settles to exact 1.000 for continuous flow into the podcast episode
  const cameraScale = interpolate(frame, [0, 59], [1.004, 1.000], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      {/* Background Environment with Smooth Crossfade to 100% Authentic Reference */}
      <StudioDeskEnv
        cameraScale={cameraScale}
        origin="50% 45%"
        logoOpacity={refCrossfade}
      />

      {/* Vector Elements (fully visible before crossfade, seamlessly melting into reference art) */}
      {vectorOpacity > 0.01 && (
        <div style={{ opacity: vectorOpacity }}>
          <SunBloom opacity={0.95} scale={1.0} />
          <EnsoBrushCircle progress={1.0} opacity={1.0} />
          <MountFuji opacity={0.95} />
          <SakuraBonsai opacity={0.95} bloomProgress={1.0} />
          <MicSilhouette opacity={1.0} scale={1.0} />
          <Wordmark opacity={1} tracking={0.18} />
          <Subtitle opacity={1} />
        </div>
      )}

      {/* Tagline Badge */}
      <TaglineBadge
        opacity={vectorOpacity * badgeOpacity}
        yOffset={badgeY}
        scale={badgeScale}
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
