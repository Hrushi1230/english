import React from 'react';
import { useCurrentFrame, interpolate, Easing } from 'remotion';
import { ShojiRoom } from '../environment/ShojiRoom';
import { SunRays } from '../environment/SunRays';
import { DustParticles } from '../environment/DustParticles';
import { CoffeeSteam } from '../environment/CoffeeSteam';
import { SakuraPetals } from '../environment/SakuraPetals';

export const DetailMontage: React.FC = () => {
  const frame = useCurrentFrame();

  // Part 1: Notebook macro (relative frames 0–14 / master 180–194)
  const isNotebook = frame < 15;

  // Part 2: Microphone amber LED macro (relative frames 15–29 / master 195–209)
  const isMic = frame >= 15 && frame < 30;

  // Part 3: Coffee Steam macro wipe (relative frames 30–44 / master 210–224)
  const isSteamWipe = frame >= 30 && frame < 45;

  // Part 4: Emerging Two-Shot with dialogue on canonical artwork (relative frames 45–89 / master 225–269)
  const isTwoShot = frame >= 45;

  // Notebook camera glide & pencil roll
  const nbGlideX = interpolate(frame, [0, 14], [-14, 18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const pencilRoll = interpolate(frame, [0, 14], [0, 4], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Microphone status light warmth
  const micGlow = interpolate(frame, [15, 22, 29], [0, 0.95, 0.85], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Two-shot camera framing smoothly pulling back to establish wide composition
  const twoShotScale = interpolate(frame, [45, 89], [1.14, 1.025], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden' }}>
      {/* Emerging Two-Shot on the Canonical Artwork (Frames 225–269) */}
      {isTwoShot && (
        <>
          <ShojiRoom
            cameraScale={twoShotScale}
            origin="50% 50%"
          />

          {/* Coffee steam rising from both mugs */}
          <div style={{ position: 'absolute', left: 210, top: 760, zIndex: 25 }}>
            <CoffeeSteam scale={0.75} activeFromFrame={0} />
          </div>
          <div style={{ position: 'absolute', left: 1690, top: 780, zIndex: 25 }}>
            <CoffeeSteam scale={0.75} activeFromFrame={0} />
          </div>

          <SunRays baseOpacity={0.68} />
          <DustParticles count={26} />
          <SakuraPetals layerMultiplier={1.0} />
        </>
      )}

      {/* Detail Shot 1: Notebook with "listen" */}
      {isNotebook && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#F5EFE4',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `translateX(${nbGlideX}px)`,
          }}
        >
          {/* Natural Oak Wooden Table Background */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(ellipse at 50% 40%, #B88B68 0%, #8A5F40 85%, #593D28 100%)',
            }}
          />

          {/* Open Linen Journal with Subtle Grid Lines */}
          <div
            style={{
              position: 'relative',
              width: 1040,
              height: 640,
              backgroundColor: '#FFF9F0',
              borderRadius: 18,
              boxShadow: '0 24px 60px rgba(68, 55, 47, 0.35)',
              display: 'flex',
              padding: '60px 80px',
              border: '3px solid #E8DCCB',
              overflow: 'hidden',
            }}
          >
            {/* Delicate Paper Dot Grid */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: 'radial-gradient(rgba(167, 123, 88, 0.15) 1px, transparent 1px)',
                backgroundSize: '24px 24px',
                opacity: 0.8,
              }}
            />

            {/* Center Spine */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                left: '50%',
                width: 6,
                background: 'linear-gradient(90deg, #D4BEA7 0%, #A9937E 50%, #D4BEA7 100%)',
                boxShadow: '0 0 10px rgba(68, 55, 47, 0.15)',
                transform: 'translateX(-50%)',
              }}
            />

            {/* Handwritten "listen" in Soft Graphite Pencil */}
            <div
              style={{
                margin: 'auto',
                fontFamily: '"Cormorant Garamond", serif',
                fontStyle: 'italic',
                fontSize: 96,
                fontWeight: 600,
                color: '#44372F',
                letterSpacing: '0.08em',
                textShadow: '0 2px 4px rgba(68, 55, 47, 0.15)',
                zIndex: 2,
              }}
            >
              listen
            </div>

            {/* Japanese Washi Tape Accent */}
            <div
              style={{
                position: 'absolute',
                top: -8,
                right: 220,
                width: 90,
                height: 32,
                backgroundColor: 'rgba(235, 200, 204, 0.75)',
                transform: 'rotate(4deg)',
                boxShadow: '0 2px 6px rgba(68, 55, 47, 0.1)',
              }}
            />

            {/* Cedar Graphite Studio Pencil */}
            <div
              style={{
                position: 'absolute',
                bottom: 85,
                right: 120 + pencilRoll,
                width: 280,
                height: 14,
                borderRadius: 7,
                background: 'linear-gradient(90deg, #C58D6B 0%, #DCA582 70%, #A77B58 85%, #EBC8CC 92%, #44372F 100%)',
                boxShadow: '0 6px 14px rgba(68, 55, 47, 0.25)',
                transform: 'rotate(-6deg)',
                zIndex: 3,
              }}
            />
          </div>

          {/* Sweeping Diagonal Morning Sunlight */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(135deg, rgba(255, 238, 186, 0.45) 0%, rgba(255, 226, 166, 0.15) 50%, transparent 80%)',
              pointerEvents: 'none',
              mixBlendMode: 'screen',
            }}
          />
        </div>
      )}

      {/* Detail Shot 2: Studio Microphone Macro */}
      {isMic && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#FFF9F0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(circle at 50% 50%, #F5EFE4 0%, #C9B29B 100%)',
            }}
          />

          <div
            style={{
              position: 'relative',
              width: 520,
              height: 720,
              background: 'linear-gradient(180deg, #44372F 0%, #30241C 100%)',
              borderRadius: '260px 260px 60px 60px',
              border: '6px solid #735848',
              boxShadow: '0 30px 80px rgba(68, 55, 47, 0.45)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              paddingTop: 70,
            }}
          >
            <div
              style={{
                position: 'absolute',
                top: 290,
                width: '100%',
                height: 12,
                background: 'linear-gradient(90deg, #A77B58 0%, #FFE2A6 50%, #A77B58 100%)',
                boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
              }}
            />

            <div
              style={{
                width: 380,
                height: 290,
                borderRadius: '190px 190px 20px 20px',
                background: 'repeating-linear-gradient(0deg, #5C483A 0px, #5C483A 3px, #2A1F18 3px, #2A1F18 6px)',
                border: '3px solid #8C6A54',
              }}
            />

            <div
              style={{
                marginTop: 65,
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                backgroundColor: 'rgba(35, 26, 20, 0.65)',
                padding: '8px 24px',
                borderRadius: 24,
                border: '1px solid rgba(167, 123, 88, 0.4)',
              }}
            >
              <div
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: '50%',
                  backgroundColor: '#FFE2A6',
                  boxShadow: `0 0 ${22 * micGlow}px ${10 * micGlow}px rgba(255, 226, 166, ${micGlow})`,
                  border: '2px solid #C58D6B',
                  opacity: 0.25 + micGlow * 0.75,
                }}
              />
              <span
                style={{
                  fontFamily: '"Manrope", sans-serif',
                  fontSize: 16,
                  fontWeight: 700,
                  letterSpacing: '0.2em',
                  color: '#FFF9F0',
                  opacity: 0.9,
                }}
              >
                ON AIR
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Detail Shot 3: Coffee Steam Transition Wipe */}
      {isSteamWipe && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#F5EFE4',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              position: 'relative',
              width: 340,
              height: 380,
              backgroundColor: '#A77B58',
              borderRadius: '20px 20px 80px 80px',
              border: '6px solid #FFF9F0',
              boxShadow: '0 20px 50px rgba(68, 55, 47, 0.3)',
              marginTop: 180,
            }}
          >
            <div style={{ position: 'absolute', top: -140, left: 110 }}>
              <CoffeeSteam scale={2.8} activeFromFrame={0} />
            </div>
          </div>

          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(ellipse at center, rgba(255, 249, 240, 0.9) 0%, rgba(245, 239, 228, 0.45) 60%, transparent 100%)',
              filter: 'blur(20px)',
              opacity: interpolate(frame, [30, 44], [0.3, 0.96]),
            }}
          />
        </div>
      )}
    </div>
  );
};
