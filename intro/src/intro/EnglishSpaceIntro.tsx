import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, Easing } from 'remotion';
import { Z00_Background } from './layers/Z00_Background';
import { Z01_PaperTexture } from './layers/Z01_PaperTexture';
import { Z02_Shoji } from './layers/Z02_Shoji';
import { Z04_SunlightRays } from './layers/Z04_SunlightRays';
import { Z10_SakuraSecondary } from './layers/Z10_SakuraSecondary';
import { Z11_Lantern } from './layers/Z11_Lantern';
import { Z12_SakuraMain } from './layers/Z12_SakuraMain';
import { Z13_FloatingPetals } from './layers/Z13_FloatingPetals';
import { Z20_Plants } from './layers/Z20_Plants';
import { Z21_ForegroundProps } from './layers/Z21_ForegroundProps';
import { Z40_LogoSystem } from './layers/Z40_LogoSystem';
import { Z50_TypographySystem } from './layers/Z50_TypographySystem';
import { AudioMaster } from './layers/AudioMaster';
import { DustParticles } from '../podcast-intro/environment/DustParticles';

export const EnglishSpaceIntro: React.FC = () => {
  const frame = useCurrentFrame();

  // ─────────────────────────────────────────────────────────────
  // MASTER CAMERA (All 10.0 seconds / Frames 0–299)
  // scale: 1.035 -> 1.065
  // camera X: -10px -> +8px
  // camera Y: -4px -> +3px
  // Very slow, subtle push-in
  // ─────────────────────────────────────────────────────────────
  const camScale = interpolate(frame, [0, 299], [1.035, 1.065], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const camX = interpolate(frame, [0, 299], [-10, 8], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  const camY = interpolate(frame, [0, 299], [-4, 3], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  // Smooth cinematic dissolve into the episode (Frames 285–299)
  const introOpacity = interpolate(frame, [285, 299], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });

  return (
    <AbsoluteFill
      style={{
        width: 1920,
        height: 1080,
        backgroundColor: '#EBD8C1',
        overflow: 'hidden',
        opacity: introOpacity,
      }}
    >
      {/* 5-Track Precision Audio Engine */}
      <AudioMaster />

      {/* Z 00: Base Room Background (Parallax 0.15x) */}
      <Z00_Background camX={camX} camY={camY} camScale={camScale} />

      {/* Z 01: Japanese Washi Paper Texture (Multiply blend, Parallax 0.10x) */}
      <Z01_PaperTexture camX={camX} camY={camY} />

      {/* Z 02 & Z 03: Shoji Sliding Screens (Parallax 0.30x) */}
      <Z02_Shoji camX={camX} camY={camY} />

      {/* Z 04: Screen-Blended Morning Sunlight Beams (Parallax 0.35x) */}
      <Z04_SunlightRays camX={camX} camY={camY} />

      {/* Ambient Floating Dust Motes in Sunlight (3.00–10.00s) */}
      <DustParticles />

      {/* Z 10: Secondary Sakura Branch (Parallax 0.65x, size +10%) */}
      <Z10_SakuraSecondary camX={camX} camY={camY} />

      {/* Z 11: Paper Lantern with Natural Pendulum Sway (Parallax 0.60x) */}
      <Z11_Lantern camX={camX} camY={camY} />

      {/* Z 12: Main Sakura Foreground Branch (Parallax 1.35x) */}
      <Z12_SakuraMain camX={camX} camY={camY} />

      {/* Z 13: Floating Sakura Petals (Parallax 1.55x) */}
      <Z13_FloatingPetals camX={camX} camY={camY} />

      {/* Z 20: Left & Right Potted Houseplants (Parallax 0.80x) */}
      <Z20_Plants camX={camX} camY={camY} />

      {/* Z 21–Z 25: Wooden Desk & Foreground Props (Parallax 1.08x–1.18x) */}
      <Z21_ForegroundProps camX={camX} camY={camY} />

      {/* Z 40–Z 45: Master Logo System (Shifted -20px up, scale 0.95x, Parallax 1.00x) */}
      <Z40_LogoSystem camX={camX} camY={camY} />

      {/* Z 50–Z 53: Live Editorial Typography (Shifted -14px up, Parallax 1.00x) */}
      <Z50_TypographySystem camX={camX} camY={camY} />
    </AbsoluteFill>
  );
};
