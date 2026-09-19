import React from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, Easing } from 'remotion';
import { CaptionChunk, ChunkWord } from './types';

export interface EpisodeCaptionsProps {
  cues: CaptionChunk[];
  perceptualOffsetSec?: number; // default -50ms (0.05s) for natural sync
}

interface MeasuredWord extends ChunkWord {
  width: number;
  left: number;
  pillLeft: number;
  pillWidth: number;
}

interface MeasuredLine {
  words: MeasuredWord[];
  totalWidth: number;
  lineStart: number;
  lineEnd: number;
}

const FONT_SPEC = "750 44px 'Plus Jakarta Sans', 'Outfit', sans-serif";
const WORD_GAP = 14; // gap between words in px
const PILL_PADDING_X = 12; // padding on left and right of pill

const measureTextWidth = (text: string): number => {
  if (typeof document === 'undefined') {
    return text.length * 26;
  }
  const canvas =
    (measureTextWidth as any).canvas ||
    ((measureTextWidth as any).canvas = document.createElement('canvas'));
  const ctx = canvas.getContext('2d');
  if (!ctx) return text.length * 26;
  ctx.font = FONT_SPEC;
  return ctx.measureText(text).width;
};

export const EpisodeCaptions: React.FC<EpisodeCaptionsProps> = ({
  cues,
  perceptualOffsetSec = 0.05,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  // Active time tuned with perceptual offset
  const syncedTime = currentTime + perceptualOffsetSec;

  // Find active chunk
  const activeChunk = cues.find(
    (c) => syncedTime >= c.start - 0.1 && syncedTime <= c.end + 0.25
  );

  if (!activeChunk) {
    return null;
  }

  // Smooth easing for chunk entry & exit
  const chunkStartSec = activeChunk.start;
  const chunkEndSec = activeChunk.end;
  const chunkStartFrame = Math.round(chunkStartSec * fps);
  const chunkEndFrame = Math.round(chunkEndSec * fps);
  const fadeDurationFrames = 6;

  let chunkOpacity = 1;
  if (frame < chunkStartFrame + fadeDurationFrames) {
    chunkOpacity = interpolate(
      frame,
      [chunkStartFrame - 2, chunkStartFrame + fadeDurationFrames],
      [0, 1],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) }
    );
  } else if (frame > chunkEndFrame - fadeDurationFrames) {
    chunkOpacity = interpolate(
      frame,
      [chunkEndFrame - fadeDurationFrames, chunkEndFrame + 4],
      [1, 0],
      { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) }
    );
  }

  // Measure word widths directly (fast and deterministic)
  const measuredLines: MeasuredLine[] = activeChunk.lines.map((line) => {
    let currentX = 0;
    const words: MeasuredWord[] = line.map((w) => {
      const width = Math.ceil(measureTextWidth(w.text));
      const left = currentX;
      const pillLeft = left - PILL_PADDING_X;
      const pillWidth = width + PILL_PADDING_X * 2;
      currentX += width + WORD_GAP;
      return {
        ...w,
        width,
        left,
        pillLeft,
        pillWidth,
      };
    });

    const totalWidth = currentX > 0 ? currentX - WORD_GAP : 0;
    const lineStart = words.length > 0 ? words[0].start : 0;
    const lineEnd = words.length > 0 ? words[words.length - 1].end : 0;

    return {
      words,
      totalWidth,
      lineStart,
      lineEnd,
    };
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '37.5%',
        transform: 'translate(-50%, -50%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 25,
        opacity: chunkOpacity,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Left Decorative Pink Whiskers */}
        <div
          style={{
            position: 'absolute',
            left: '-32px',
            top: '50%',
            transform: 'translateY(-50%)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            alignItems: 'flex-end',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              width: '24px',
              height: '5px',
              backgroundColor: '#E08594',
              borderRadius: '6px',
              transform: 'rotate(-32deg)',
            }}
          />
          <div
            style={{
              width: '16px',
              height: '5px',
              backgroundColor: '#E08594',
              borderRadius: '6px',
              transform: 'rotate(-18deg)',
              marginRight: '2px',
            }}
          />
        </div>

        {/* Soft Cream Rounded Box */}
        <div
          style={{
            backgroundColor: 'rgba(255, 248, 240, 0.96)',
            backdropFilter: 'blur(8px)',
            borderRadius: '26px',
            padding: '16px 36px',
            boxShadow:
              '0 10px 32px rgba(60, 35, 25, 0.08), 0 2px 8px rgba(0, 0, 0, 0.03)',
            border: '1.5px solid rgba(255, 255, 255, 0.85)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            maxWidth: '740px',
            width: 'max-content',
            boxSizing: 'border-box',
            overflow: 'hidden',
            fontFamily: "'Plus Jakarta Sans', 'Outfit', sans-serif",
            fontSize: '44px',
            lineHeight: 1.28,
            letterSpacing: '-0.015em',
            textAlign: 'center',
          }}
        >
          {measuredLines.map((lineData, lineIdx) => {
            const { words, totalWidth, lineStart, lineEnd } = lineData;
            if (words.length === 0) return null;

            // Compute strictly monotonic sliding pill position
            let pillOpacity = 0;
            let pillLeft = words[0].pillLeft;
            let pillWidth = words[0].pillWidth;

            const isLineActive =
              syncedTime >= lineStart - 0.12 && syncedTime <= lineEnd + 0.2;

            if (isLineActive) {
              if (syncedTime < words[0].start) {
                // Fading in at the first word of the line
                pillOpacity = interpolate(
                  syncedTime,
                  [words[0].start - 0.1, words[0].start],
                  [0, 1],
                  { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                );
                pillLeft = words[0].pillLeft;
                pillWidth = words[0].pillWidth;
              } else if (syncedTime > words[words.length - 1].end) {
                // Fading out at the last word of the line
                pillOpacity = interpolate(
                  syncedTime,
                  [words[words.length - 1].end, words[words.length - 1].end + 0.15],
                  [1, 0],
                  { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
                );
                pillLeft = words[words.length - 1].pillLeft;
                pillWidth = words[words.length - 1].pillWidth;
              } else {
                pillOpacity = 1;

                // Find active word index strictly monotonically (NO skipping to end)
                let activeIdx = 0;
                for (let i = 0; i < words.length; i++) {
                  if (syncedTime >= words[i].start) {
                    activeIdx = i;
                  }
                }

                const currentW = words[activeIdx];
                const nextW =
                  activeIdx < words.length - 1 ? words[activeIdx + 1] : null;

                if (!nextW) {
                  // Locked on the last word of this line
                  pillLeft = currentW.pillLeft;
                  pillWidth = currentW.pillWidth;
                } else {
                  // Transition smoothly towards next word
                  const transitionDuration = Math.min(
                    0.16,
                    Math.max(0.08, (nextW.start - currentW.start) * 0.4)
                  );
                  const transStart = Math.max(
                    currentW.start + 0.05,
                    nextW.start - transitionDuration
                  );
                  const transEnd = nextW.start + 0.02;

                  if (syncedTime < transStart) {
                    // Stay locked on current word (even across pauses)
                    pillLeft = currentW.pillLeft;
                    pillWidth = currentW.pillWidth;
                  } else if (syncedTime <= transEnd) {
                    // Smoothly slide left-to-right to the next word
                    const slideT = interpolate(
                      syncedTime,
                      [transStart, transEnd],
                      [0, 1],
                      {
                        extrapolateLeft: 'clamp',
                        extrapolateRight: 'clamp',
                        easing: Easing.bezier(0.25, 0.1, 0.25, 1.0),
                      }
                    );
                    pillLeft =
                      currentW.pillLeft +
                      (nextW.pillLeft - currentW.pillLeft) * slideT;
                    pillWidth =
                      currentW.pillWidth +
                      (nextW.pillWidth - currentW.pillWidth) * slideT;
                  } else {
                    pillLeft = nextW.pillLeft;
                    pillWidth = nextW.pillWidth;
                  }
                }
              }
            }

            const pillCenterX = pillLeft + pillWidth / 2;

            return (
              <div
                key={lineIdx}
                style={{
                  position: 'relative',
                  width: `${totalWidth}px`,
                  height: '58px',
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
              >
                {/* Single Continuous Sliding Highlight Pill (Strict Left-to-Right Glide) */}
                <div
                  style={{
                    position: 'absolute',
                    left: `${pillLeft}px`,
                    width: `${pillWidth}px`,
                    top: '2px',
                    height: '54px',
                    backgroundColor: '#E9798D',
                    borderRadius: '14px',
                    boxShadow: `0 4px 14px rgba(233, 121, 141, ${0.42 * pillOpacity})`,
                    opacity: pillOpacity,
                    zIndex: 1,
                    pointerEvents: 'none',
                  }}
                />

                {/* Line Words */}
                {words.map((w, wIdx) => {
                  const wordCenterX = w.left + w.width / 2;
                  const dist = Math.abs(pillCenterX - wordCenterX);
                  let textWhiteProgress = 0;
                  if (pillOpacity > 0.05) {
                    const radius = w.width / 2 + PILL_PADDING_X;
                    if (dist < radius) {
                      textWhiteProgress = 1 - dist / radius;
                      textWhiteProgress = Math.max(
                        0,
                        Math.min(1, textWhiteProgress * 1.5)
                      );
                    }
                  }

                  return (
                    <div
                      key={wIdx}
                      style={{
                        position: 'absolute',
                        left: `${w.left}px`,
                        width: `${w.width}px`,
                        top: 0,
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {/* Base Word Text: Warm Dark Brown #32211A */}
                      <span
                        style={{
                          position: 'relative',
                          zIndex: 2,
                          color: '#32211A',
                          fontWeight: 750,
                          display: 'inline-block',
                        }}
                      >
                        {w.text}
                      </span>

                      {/* Overlaid Word Text: Pure White #FFFFFF as sliding pill glides over */}
                      <span
                        style={{
                          position: 'absolute',
                          left: 0,
                          top: 0,
                          right: 0,
                          bottom: 0,
                          zIndex: 3,
                          color: '#FFFFFF',
                          fontWeight: 750,
                          opacity: textWhiteProgress,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          pointerEvents: 'none',
                        }}
                      >
                        {w.text}
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>

        {/* Right Decorative Pink Whiskers */}
        <div
          style={{
            position: 'absolute',
            right: '-32px',
            top: '50%',
            transform: 'translateY(-50%)',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            alignItems: 'flex-start',
            pointerEvents: 'none',
          }}
        >
          <div
            style={{
              width: '24px',
              height: '5px',
              backgroundColor: '#E08594',
              borderRadius: '6px',
              transform: 'rotate(32deg)',
            }}
          />
          <div
            style={{
              width: '16px',
              height: '5px',
              backgroundColor: '#E08594',
              borderRadius: '6px',
              transform: 'rotate(18deg)',
              marginLeft: '2px',
            }}
          />
        </div>
      </div>
    </div>
  );
};
