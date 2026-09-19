import React from 'react';
import { interpolate, useCurrentFrame, Easing } from 'remotion';

interface ParallaxProps {
  camX: number;
  camY: number;
}

export const Z40_LogoSystem: React.FC<ParallaxProps> = ({ camX, camY }) => {
  const frame = useCurrentFrame();

  // Parallax multiplier for Logo: 1.00x
  const pX = camX * 1.00;
  const pY = camY * 1.00;

  // ─────────────────────────────────────────────────────────────
  // 19 — ENSO CIRCLE (4.20–5.40s / Frames 126–162)
  // Non-linear draw: 0% at F126 -> 40% at F140 -> 85% at F153 -> 100% at F162
  // Opacity: 0.35 -> 0.88
  // ─────────────────────────────────────────────────────────────
  const ensoProgress = interpolate(
    frame,
    [126, 140, 153, 162],
    [0.0, 0.40, 0.85, 1.0],
    {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    }
  );

  const ensoOpacity = frame < 126 ? 0 : interpolate(
    frame,
    [126, 162],
    [0.35, 0.88],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const pathLen = 2700;
  const ensoDashOffset = (1 - ensoProgress) * pathLen;

  // ─────────────────────────────────────────────────────────────
  // 20 — SUNRISE (4.80–5.90s / Frames 144–177)
  // Starts while Enso is still drawing!
  // Y: +32px -> 0, opacity: 0 -> 0.92, scale: 0.94 -> 1.0
  // ─────────────────────────────────────────────────────────────
  const sunOpacity = interpolate(frame, [144, 177], [0, 0.92], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const sunYOffset = interpolate(frame, [144, 177], [32, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const sunScale = interpolate(frame, [144, 177], [0.94, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // ─────────────────────────────────────────────────────────────
  // 21 — MOUNTAIN (5.15–6.15s / Frames 155–185)
  // Vertical mask: 0 -> 100%, Y: +10px -> 0, opacity: 0 -> 0.82
  // Color: #6D6A66
  // ─────────────────────────────────────────────────────────────
  const mtnOpacity = interpolate(frame, [155, 185], [0, 0.82], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const mtnYOffset = interpolate(frame, [155, 185], [10, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const mtnMaskPct = interpolate(frame, [155, 185], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // ─────────────────────────────────────────────────────────────
  // 22 — SAKURA LOGO (5.15–6.15s / Frames 155–185)
  // Branch path draw first (F155–172), then blossoms staggered
  // scale .96 -> 1, opacity 0 -> 1 (no scale popping)
  // Color: #EBC8CC
  // ─────────────────────────────────────────────────────────────
  const sakuraBranchProg = interpolate(frame, [155, 172], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const sakuraBranchDash = (1 - sakuraBranchProg) * 1200;

  // Staggered blossom appearances
  const b1Op = interpolate(frame, [166, 175], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const b2Op = interpolate(frame, [168, 177], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const b3Op = interpolate(frame, [170, 179], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const b4Op = interpolate(frame, [172, 181], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const b5Op = interpolate(frame, [174, 183], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const b6Op = interpolate(frame, [176, 185], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const bScale = interpolate(frame, [166, 185], [0.96, 1.0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // ─────────────────────────────────────────────────────────────
  // 23 — MICROPHONE MARK (5.65–6.50s / Frames 170–195)
  // Final logo piece: blur 7px -> 0, opacity 0 -> 1, Y: +14px -> 0, scale .98 -> 1
  // Color: #44372F
  // ─────────────────────────────────────────────────────────────
  const micOpacity = interpolate(frame, [170, 195], [0, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const micYOffset = interpolate(frame, [170, 195], [14, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const micScale = interpolate(frame, [170, 195], [0.98, 1.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const micBlur = interpolate(frame, [170, 195], [7, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // ─────────────────────────────────────────────────────────────
  // 24 — DECORATION (7.40–8.25s / Frames 222–248)
  // Positioned at Y: 640 so line is at Y: 688 between Title (Y 600-670) and Subtitle (Y 708)
  // Grows outward from center dot: left -> left, right -> right
  // ─────────────────────────────────────────────────────────────
  const decoProg = interpolate(frame, [222, 248], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const decoLineDash = (1 - decoProg) * 550;
  const decoDotOpacity = interpolate(frame, [222, 236], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {/* Centered circular logo mark: moved 20px upward and scaled 0.95x */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(0px, -20px) scale(0.95)`,
          transformOrigin: '960px 335px',
        }}
      >
        {/* 20 — SUNRISE (Z 41) */}
        {sunOpacity > 0 && (
          <div
            style={{
              position: 'absolute',
              left: 852 + pX,
              top: 257 + sunYOffset + pY,
              width: 215,
              height: 215,
              zIndex: 41,
              opacity: sunOpacity,
              transform: `scale(${sunScale})`,
              transformOrigin: 'center center',
            }}
          >
            <svg viewBox="0 0 1000 1000" width="215" height="215">
              <defs>
                <linearGradient id="sunGradCinematic" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#E97955" />
                  <stop offset=".48" stopColor="#F58D55" />
                  <stop offset="1" stopColor="#FFD27D" />
                </linearGradient>
                <linearGradient id="waterGradCinematic" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#F7B479" stopOpacity=".25" />
                  <stop offset=".5" stopColor="#FFDFA4" />
                  <stop offset="1" stopColor="#F7B479" stopOpacity=".25" />
                </linearGradient>
              </defs>
              <circle cx="500" cy="405" r="245" fill="url(#sunGradCinematic)" />
              <g fill="url(#waterGradCinematic)">
                <rect x="175" y="660" width="650" height="20" rx="10" />
                <rect x="245" y="705" width="510" height="18" rx="9" />
                <rect x="315" y="748" width="370" height="16" rx="8" />
                <rect x="390" y="787" width="220" height="14" rx="7" />
              </g>
            </svg>
          </div>
        )}

        {/* 21 — MOUNTAIN (Z 42) */}
        {mtnOpacity > 0 && (
          <div
            style={{
              position: 'absolute',
              left: 1010 + pX,
              top: 318 + mtnYOffset + pY,
              width: 165,
              height: 165,
              zIndex: 42,
              opacity: mtnOpacity,
              clipPath: `inset(${100 - mtnMaskPct}% 0 0 0)`,
            }}
          >
            <svg viewBox="0 0 1000 1000" width="165" height="165">
              <defs>
                <linearGradient id="mtnGradCinematic" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#6D6A66" />
                  <stop offset="1" stopColor="#8B857E" />
                </linearGradient>
              </defs>
              <path d="M92 710 C204 686 286 620 356 520 L500 272 L650 520 C720 620 798 683 908 710 Z" fill="url(#mtnGradCinematic)" />
              <path d="M412 424L500 272L588 424 L553 404L523 454L496 421L468 455L443 406Z" fill="#FFF8EE" />
              <g fill="none" stroke="#AAA49D" strokeLinecap="round">
                <path d="M168 770h235" strokeWidth="22" opacity=".65" />
                <path d="M600 770h231" strokeWidth="22" opacity=".65" />
                <path d="M269 824h466" strokeWidth="14" opacity=".43" />
                <path d="M375 868h250" strokeWidth="10" opacity=".28" />
              </g>
            </svg>
          </div>
        )}

        {/* 22 — SAKURA LOGO (Z 43) */}
        {sakuraBranchProg > 0 && (
          <div
            style={{
              position: 'absolute',
              left: 748 + pX,
              top: 316 + pY,
              width: 170,
              height: 170,
              zIndex: 43,
            }}
          >
            <svg viewBox="0 0 1000 1000" width="170" height="170">
              {/* Ink Branches */}
              <g fill="none" stroke="#4A3427" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1200} strokeDashoffset={sakuraBranchDash}>
                <path d="M190 850C274 734 313 586 337 413C353 293 439 199 563 150" strokeWidth="34" />
                <path d="M328 520C447 495 564 414 674 312" strokeWidth="25" />
                <path d="M358 413C292 359 249 300 223 229" strokeWidth="20" />
                <path d="M508 356C624 362 716 406 790 481" strokeWidth="18" />
                <path d="M453 603C554 586 644 601 736 656" strokeWidth="16" />
              </g>

              {/* Staggered Cherry Blossoms */}
              <g fill="#EBC8CC" stroke="#D88F99" strokeWidth="4" transform={`scale(${bScale})`}>
                <g transform="translate(568 152)" opacity={b1Op}><circle r="30" /><circle cx="29" cy="12" r="25" /><circle cx="-26" cy="17" r="25" /><circle cx="3" cy="-27" r="25" /><circle cx="3" cy="28" r="23" /></g>
                <g transform="translate(675 312)" opacity={b2Op}><circle r="27" /><circle cx="25" cy="10" r="22" /><circle cx="-23" cy="15" r="22" /><circle cx="2" cy="-24" r="22" /></g>
                <g transform="translate(790 481)" opacity={b3Op}><circle r="26" /><circle cx="24" cy="10" r="21" /><circle cx="-21" cy="13" r="21" /><circle cy="-23" r="21" /></g>
                <g transform="translate(223 229)" opacity={b4Op}><circle r="25" /><circle cx="23" cy="11" r="20" /><circle cx="-21" cy="13" r="20" /><circle cy="-22" r="20" /></g>
                <g transform="translate(339 520)" opacity={b5Op}><circle r="24" /><circle cx="22" cy="9" r="19" /><circle cx="-19" cy="12" r="19" /><circle cy="-21" r="19" /></g>
                <g transform="translate(735 656)" opacity={b6Op}><circle r="23" /><circle cx="21" cy="9" r="18" /><circle cx="-18" cy="11" r="18" /><circle cy="-20" r="18" /></g>
              </g>
            </svg>
          </div>
        )}

        {/* 23 — MICROPHONE MARK (Z 44) */}
        {micOpacity > 0 && (
          <div
            style={{
              position: 'absolute',
              left: 866 + pX,
              top: 292 + micYOffset + pY,
              width: 188,
              height: 188,
              zIndex: 44,
              opacity: micOpacity,
              transform: `scale(${micScale})`,
              transformOrigin: 'center center',
              filter: micBlur > 0.1 ? `blur(${micBlur}px)` : undefined,
            }}
          >
            <svg viewBox="0 0 1000 1000" width="188" height="188">
              <g fill="none" stroke="#44372F" strokeWidth="38" strokeLinecap="round" strokeLinejoin="round">
                <rect x="340" y="125" width="320" height="500" rx="155" />
                <path d="M247 468v65c0 148 112 267 253 267s253-119 253-267v-65" />
                <path d="M500 800v112" />
                <path d="M385 912h230" />
                <path d="M392 258h86M522 258h86M392 347h86M522 347h86M392 436h86M522 436h86" />
              </g>
            </svg>
          </div>
        )}

        {/* 19 — ENSO CIRCLE (Z 40) */}
        {ensoOpacity > 0 && (
          <div
            style={{
              position: 'absolute',
              left: 730 + pX,
              top: 105 + pY,
              width: 460,
              height: 460,
              zIndex: 40,
              opacity: ensoOpacity,
            }}
          >
            <svg viewBox="0 0 1000 1000" width="460" height="460">
              <defs>
                <linearGradient id="ensoGradCinematic" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#D8BA93" />
                  <stop offset=".42" stopColor="#C39A70" />
                  <stop offset="1" stopColor="#8A5F3E" />
                </linearGradient>
              </defs>
              <path
                d="M816 728 C731 867 542 927 374 856 C204 785 114 596 170 423 C226 249 406 137 584 172 C751 205 868 353 855 522 C849 600 842 660 816 728"
                fill="none"
                stroke="url(#ensoGradCinematic)"
                strokeWidth="46"
                strokeLinecap="round"
                strokeDasharray={pathLen}
                strokeDashoffset={ensoDashOffset}
              />
              <path
                d="M792 700 C708 818 550 862 414 817 C267 769 183 620 213 472 C244 320 385 217 536 217"
                fill="none"
                stroke="#DAB98B"
                strokeWidth="10"
                opacity=".58"
                strokeLinecap="round"
                strokeDasharray={pathLen}
                strokeDashoffset={ensoDashOffset}
              />
              <path
                d="M205 637C165 567 160 489 182 414"
                fill="none"
                stroke="#A87350"
                strokeWidth="8"
                opacity=".45"
                strokeLinecap="round"
                strokeDasharray={pathLen}
                strokeDashoffset={ensoDashOffset}
              />
            </svg>
          </div>
        )}
      </div>

      {/* 24 — DECORATION (Z 45) — Placed cleanly at Y: 640 so line is at Y: 688 between title (600-670) and subtitle (708) */}
      {decoProg > 0 && (
        <div
          style={{
            position: 'absolute',
            left: 705 + pX,
            top: 640 + pY,
            width: 510,
            height: 96,
            zIndex: 45,
          }}
        >
          <svg viewBox="0 0 1600 300" width="510" height="96">
            <g fill="none" stroke="#C96F4A" strokeWidth="10" strokeLinecap="round">
              <path
                d="M645 150H100"
                strokeDasharray={545}
                strokeDashoffset={decoLineDash}
              />
              <path
                d="M955 150H1500"
                strokeDasharray={545}
                strokeDashoffset={decoLineDash}
              />
            </g>
            <circle cx="800" cy="150" r="28" fill="#C96F4A" opacity={decoDotOpacity} />
            <circle cx="800" cy="150" r="44" fill="none" stroke="#E9B18F" strokeWidth="4" opacity={decoDotOpacity * 0.55} />
          </svg>
        </div>
      )}
    </div>
  );
};
