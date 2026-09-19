import React from 'react';
import { Composition, Series, getInputProps } from 'remotion';
import './index.css';
import { EnglishSpaceIntro } from './intro/EnglishSpaceIntro';
import { INTRO_10S_CONFIG } from './intro/introConfig';
import { EpisodeVideo } from './EpisodeVideo';
import captionsEp04 from './captions/captions_ep04.json';
import captionsEp05 from './captions/captions_ep05.json';
import captionsEp06 from './captions/captions_ep06.json';
import captionsEp07 from './captions/captions_ep07.json';

const INTRO_DURATION_FRAMES = INTRO_10S_CONFIG.durationInFrames; // 300 frames (10.0s)

// EP04: Audio is 470.87s @ 30 FPS = 14127 frames
const EP04_DURATION_FRAMES = 14127;
const TOTAL_EP04_FRAMES = INTRO_DURATION_FRAMES + EP04_DURATION_FRAMES; // 14427 frames (480.9s)

// EP05: Audio is 521.63s @ 30 FPS = 15649 frames
const EP05_DURATION_FRAMES = 15649;
const TOTAL_EP05_FRAMES = INTRO_DURATION_FRAMES + EP05_DURATION_FRAMES; // 15949 frames (531.6s)

// EP06: Audio is 661.62s @ 30 FPS = 19849 frames
const EP06_DURATION_FRAMES = 19849;
const TOTAL_EP06_FRAMES = INTRO_DURATION_FRAMES + EP06_DURATION_FRAMES; // 20149 frames (671.6s)

// EP07: Audio is 593.60s @ 30 FPS = 17809 frames
const EP07_DEFAULT_FRAMES = 17809;
const TOTAL_EP07_FRAMES = INTRO_DURATION_FRAMES + EP07_DEFAULT_FRAMES; // 18109 frames (603.6s)

export const Episode4FullVideo: React.FC = () => {
  return (
    <Series>
      <Series.Sequence durationInFrames={INTRO_DURATION_FRAMES}>
        <EnglishSpaceIntro />
      </Series.Sequence>
      <Series.Sequence durationInFrames={EP04_DURATION_FRAMES}>
        <EpisodeVideo
          coverImage="bgimage.png"
          audioFile="narration_ep04.wav"
          cues={captionsEp04 as any}
        />
      </Series.Sequence>
    </Series>
  );
};

export const Episode5FullVideo: React.FC = () => {
  return (
    <Series>
      <Series.Sequence durationInFrames={INTRO_DURATION_FRAMES}>
        <EnglishSpaceIntro />
      </Series.Sequence>
      <Series.Sequence durationInFrames={EP05_DURATION_FRAMES}>
        <EpisodeVideo
          coverImage="bgimage.png"
          audioFile="narration_ep05.wav"
          cues={captionsEp05 as any}
        />
      </Series.Sequence>
    </Series>
  );
};

export const Episode6FullVideo: React.FC = () => {
  const inputProps = getInputProps() as any;
  const contentFrames = inputProps?.contentDurationInFrames ?? EP06_DURATION_FRAMES;
  const cues = inputProps?.cues ?? (captionsEp06 as any);
  const coverImage = inputProps?.coverImage ?? 'bgimage.png';
  const audioFile = inputProps?.audioFile ?? 'narration_ep06.wav';

  return (
    <Series>
      <Series.Sequence durationInFrames={INTRO_DURATION_FRAMES}>
        <EnglishSpaceIntro />
      </Series.Sequence>
      <Series.Sequence durationInFrames={contentFrames}>
        <EpisodeVideo
          coverImage={coverImage}
          audioFile={audioFile}
          cues={cues}
        />
      </Series.Sequence>
    </Series>
  );
};

export const Episode7FullVideo: React.FC = () => {
  const inputProps = getInputProps() as any;
  const contentFrames = inputProps?.contentDurationInFrames ?? EP07_DEFAULT_FRAMES;
  const cues = inputProps?.cues ?? (captionsEp07 as any);
  const coverImage = inputProps?.coverImage ?? 'bgimage.png';
  const audioFile = inputProps?.audioFile ?? 'narration_ep07.wav';

  return (
    <Series>
      <Series.Sequence durationInFrames={INTRO_DURATION_FRAMES}>
        <EnglishSpaceIntro />
      </Series.Sequence>
      <Series.Sequence durationInFrames={contentFrames}>
        <EpisodeVideo
          coverImage={coverImage}
          audioFile={audioFile}
          cues={cues}
        />
      </Series.Sequence>
    </Series>
  );
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="EnglishSpaceIntro"
        component={EnglishSpaceIntro}
        durationInFrames={INTRO_DURATION_FRAMES}
        fps={INTRO_10S_CONFIG.fps}
        width={INTRO_10S_CONFIG.width}
        height={INTRO_10S_CONFIG.height}
      />

      <Composition
        id="Episode4Video"
        component={Episode4FullVideo}
        durationInFrames={TOTAL_EP04_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      <Composition
        id="Episode4ContentOnly"
        component={EpisodeVideo}
        durationInFrames={EP04_DURATION_FRAMES}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          coverImage: 'bgimage.png',
          audioFile: 'narration_ep04.wav',
          cues: captionsEp04 as any,
        }}
      />

      <Composition
        id="Episode5Video"
        component={Episode5FullVideo}
        durationInFrames={TOTAL_EP05_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      <Composition
        id="Episode5ContentOnly"
        component={EpisodeVideo}
        durationInFrames={EP05_DURATION_FRAMES}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          coverImage: 'bgimage.png',
          audioFile: 'narration_ep05.wav',
          cues: captionsEp05 as any,
        }}
      />

      <Composition
        id="Episode6Video"
        component={Episode6FullVideo}
        durationInFrames={TOTAL_EP06_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      <Composition
        id="Episode6ContentOnly"
        component={EpisodeVideo}
        durationInFrames={EP06_DURATION_FRAMES}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          coverImage: 'bgimage.png',
          audioFile: 'narration_ep06.wav',
          cues: captionsEp06 as any,
        }}
      />

      <Composition
        id="Episode7Video"
        component={Episode7FullVideo}
        durationInFrames={TOTAL_EP07_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />

      <Composition
        id="Episode7ContentOnly"
        component={EpisodeVideo}
        durationInFrames={EP07_DEFAULT_FRAMES}
        fps={30}
        width={1920}
        height={1080}
        defaultProps={{
          coverImage: 'bgimage.png',
          audioFile: 'narration_ep07.wav',
          cues: captionsEp07 as any,
        }}
      />
    </>
  );
};

