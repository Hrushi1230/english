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

export const EpisodeTitleReveal: React.FC = () => {
  const frame = useCurrentFrame();

  const cameraScale = interpolate(frame, [0, 59], [1.01, 1.005], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      {/* Canonical Japanese Podcast Scene */}
      <ShojiRoom cameraScale={cameraScale} origin="50% 50%" />

      {/* Living coffee steam */}
      <div style={{ position: 'absolute', left: 210, top: 760, zIndex: 25 }}>
        <CoffeeSteam scale={0.75} activeFromFrame={0} />
      </div>
      <div style={{ position: 'absolute', left: 1690, top: 780, zIndex: 25 }}>
        <CoffeeSteam scale={0.75} activeFromFrame={0} />
      </div>

      <CurtainMotion />

      {/* Center Negative Space: Editorial Episode Title directly on warm wall */}
      <div
        style={{
          position: 'absolute',
          top: 260,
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
        <EpisodeLabel text="EPISODE 01" />
        <EpisodeTitle
          line1="Why Do I Understand English"
          line2="But Can't Speak It?"
        />
      </div>

      {/* Atmospheric lighting and sakura */}
      <SunRays baseOpacity={0.7} />
      <DustParticles count={30} />
      <SakuraPetals layerMultiplier={1.0} />
    </div>
  );
};
