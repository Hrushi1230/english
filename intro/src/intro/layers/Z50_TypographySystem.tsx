import React from 'react';
import { interpolate, useCurrentFrame, Easing } from 'remotion';

interface ParallaxProps {
  camX: number;
  camY: number;
}

export const Z50_TypographySystem: React.FC<ParallaxProps> = ({ camX, camY }) => {
  const frame = useCurrentFrame();

  // Typography parallax multiplier: 1.00x
  const pX = camX * 1.00;
  const pY = camY * 1.00;

  // ─────────────────────────────────────────────────────────────
  // A. Micro Label: "SLOW ENGLISH • REAL CONVERSATIONS"
  // 6.20–7.00s (Frames 186–210)
  // opacity: 0 -> 0.75 (increased from too faint)
  // blur: 5px -> 0, y: +9px -> 0, letter-spacing: 0.28em -> 0.20em
  // ─────────────────────────────────────────────────────────────
  const microOpacity = interpolate(frame, [186, 210], [0, 0.75], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const microBlur = interpolate(frame, [186, 210], [5, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const microYOffset = interpolate(frame, [186, 210], [9, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const microSpacing = interpolate(frame, [186, 210], [0.28, 0.20], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // ─────────────────────────────────────────────────────────────
  // B. Main Brand Title: "ENGLISH SPACE"
  // Moved 14px upward: Top Y: 600
  // 6.60–7.70s (Frames 198–231)
  // opacity: 0 -> 1, blur: 10px -> 0, y: +22px -> 0, letterSpacing: 0.18em -> 0.10em
  // Premium horizontal mask width: 0% -> 100% from center
  // ─────────────────────────────────────────────────────────────
  const titleOpacity = interpolate(frame, [198, 231], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const titleBlur = interpolate(frame, [198, 231], [10, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const titleYOffset = interpolate(frame, [198, 231], [22, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const titleSpacing = interpolate(frame, [198, 231], [0.18, 0.10], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const titleMaskProgress = interpolate(frame, [198, 226], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const titleInsetX = (1 - titleMaskProgress) * 50;

  // ─────────────────────────────────────────────────────────────
  // C. Subtitle: "SIMPLE ENGLISH. REAL CONVERSATIONS."
  // 7.75–8.55s (Frames 232–256)
  // opacity: 0 -> 0.72, y: +10px -> 0, blur: 3px -> 0
  // ─────────────────────────────────────────────────────────────
  const subOpacity = interpolate(frame, [232, 256], [0, 0.72], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const subYOffset = interpolate(frame, [232, 256], [10, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const subBlur = interpolate(frame, [232, 256], [3, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // ─────────────────────────────────────────────────────────────
  // D. Tagline Badge: "LISTEN • SPEAK • GROW"
  // 8.20–8.90s (Frames 246–267)
  // Pill: clip-path inset(0 50% 0 50%) -> inset(0 0% 0 0%)
  // Text: opacity 0 -> 1 with 6-frame delay (F252–F267)
  // ─────────────────────────────────────────────────────────────
  const badgeProgress = interpolate(frame, [246, 267], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const badgeInsetX = (1 - badgeProgress) * 50;

  const badgeTextOpacity = interpolate(frame, [252, 267], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {/* Micro Label (Z 50) */}
      {microOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 460 + pX,
            top: 568 + microYOffset + pY,
            width: 1000,
            textAlign: 'center',
            zIndex: 50,
            opacity: microOpacity,
            fontFamily: "'Manrope', sans-serif",
            fontWeight: 600,
            fontSize: 18,
            letterSpacing: `${microSpacing}em`,
            color: '#6D594B',
            textTransform: 'uppercase',
            filter: microBlur > 0.1 ? `blur(${microBlur}px)` : undefined,
          }}
        >
          SLOW ENGLISH • REAL CONVERSATIONS
        </div>
      )}

      {/* Main Brand Title: ENGLISH SPACE (Z 51) — moved 14px up to tighter lockup */}
      {titleOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 360 + pX,
            top: 600 + titleYOffset + pY,
            width: 1200,
            textAlign: 'center',
            zIndex: 51,
            opacity: titleOpacity,
            fontFamily: "'Cormorant Garamond', serif",
            fontWeight: 600,
            fontSize: 76,
            lineHeight: 1.0,
            letterSpacing: `${titleSpacing}em`,
            color: '#44372F',
            filter: titleBlur > 0.1 ? `blur(${titleBlur}px)` : undefined,
            clipPath: `inset(0 ${titleInsetX}% 0 ${titleInsetX}%)`,
          }}
        >
          ENGLISH SPACE
        </div>
      )}

      {/* Subtitle: SIMPLE ENGLISH. REAL CONVERSATIONS. (Z 52) */}
      {subOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 510 + pX,
            top: 708 + subYOffset + pY,
            width: 900,
            textAlign: 'center',
            zIndex: 52,
            opacity: subOpacity,
            fontFamily: "'Manrope', sans-serif",
            fontWeight: 500,
            fontSize: 18,
            letterSpacing: '0.16em',
            color: 'rgba(68, 55, 47, 0.75)',
            textTransform: 'uppercase',
            filter: subBlur > 0.1 ? `blur(${subBlur}px)` : undefined,
          }}
        >
          SIMPLE ENGLISH. REAL CONVERSATIONS.
        </div>
      )}

      {/* Tagline Badge: LISTEN • SPEAK • GROW (Z 53) — center outward reveal */}
      {badgeProgress > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 960 - 190 + pX,
            top: 756 + pY,
            width: 380,
            height: 48,
            zIndex: 53,
            backgroundColor: '#C96F4A',
            borderRadius: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            clipPath: `inset(0 ${badgeInsetX}% 0 ${badgeInsetX}%)`,
            boxShadow: '0 4px 18px rgba(201, 111, 74, 0.22)',
          }}
        >
          <span
            style={{
              fontFamily: "'Manrope', sans-serif",
              fontWeight: 600,
              fontSize: 17,
              letterSpacing: '0.20em',
              color: '#FFF9F0',
              textTransform: 'uppercase',
              opacity: badgeTextOpacity,
            }}
          >
            LISTEN • SPEAK • GROW
          </span>
        </div>
      )}
    </div>
  );
};
