import React from 'react';
import { Img, staticFile, Audio, useCurrentFrame, interpolate, Easing } from 'remotion';
import { EpisodeCaptions } from './captions/EpisodeCaptions';
import { CaptionChunk } from './captions/types';

export interface EpisodeVideoProps {
  coverImage?: string;
  audioFile?: string;
  cues?: CaptionChunk[];
}

export const EpisodeVideo: React.FC<EpisodeVideoProps> = ({
  coverImage = 'bgimage.png',
  audioFile = 'narration.wav',
  cues = [],
}) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.25, 0.1, 0.25, 1),
  });

  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: '#000000',
        opacity: fadeIn,
      }}
    >
      {/* 16:9 Cover Image */}
      {coverImage && (
        <Img
          src={staticFile(coverImage)}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      )}

      {/* Synchronized Narration Audio */}
      {audioFile && <Audio src={staticFile(audioFile)} />}

      {/* Floating Karaoke Captions */}
      {cues && cues.length > 0 && <EpisodeCaptions cues={cues} />}
    </div>
  );
};
