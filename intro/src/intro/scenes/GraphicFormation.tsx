import React from 'react';
import { useCurrentFrame, interpolate, Easing } from 'remotion';
import { StudioDeskEnv } from '../graphics/StudioDeskEnv';
import { EnsoBrushCircle } from '../graphics/EnsoBrushCircle';
import { SunBloom } from '../graphics/SunBloom';
import { SakuraPetals } from '../../podcast-intro/environment/SakuraPetals';
import { DustParticles } from '../../podcast-intro/environment/DustParticles';
import { CoffeeSteam } from '../../podcast-intro/environment/CoffeeSteam';

export const GraphicFormation: React.FC = () => {
  const frame = useCurrentFrame();

  // Enso Circle path trim: progress 0 -> 1 across frames 0–45
  const ensoProgress = interpolate(frame, [0, 45], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Rising Sun emergence: starts at frame 15, reaches full warm glow by frame 55
  const sunOpacity = interpolate(frame, [15, 55], [0, 0.9], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const sunScale = interpolate(frame, [15, 55], [0.82, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      <StudioDeskEnv
        cameraScale={1.012}
        origin="50% 45%"
        logoOpacity={0}
      />

      {/* Terracotta Rising Sun */}
      <SunBloom opacity={sunOpacity} scale={sunScale} />

      {/* Calligraphy Enso Brush Circle Path Drawing */}
      <EnsoBrushCircle progress={ensoProgress} opacity={1} />

      {/* Living Environment */}
      <div style={{ position: 'absolute', left: 1685, top: 790, zIndex: 20 }}>
        <CoffeeSteam scale={0.7} activeFromFrame={0} />
      </div>

      <DustParticles count={22} />
      <SakuraPetals layerMultiplier={1.0} />
    </div>
  );
};
