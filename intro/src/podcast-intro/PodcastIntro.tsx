import React from 'react';
import { Sequence } from 'remotion';
import { INTRO_CONFIG } from './config';
import { MorningEstablishing } from './scenes/MorningEstablishing';
import { HostPreparation } from './scenes/HostPreparation';
import { DetailMontage } from './scenes/DetailMontage';
import { HeroComposition } from './scenes/HeroComposition';
import { EpisodeTitleReveal } from './scenes/EpisodeTitleReveal';
import { EpisodeTransition } from './scenes/EpisodeTransition';
import { AmbientBed } from './audio/AmbientBed';
import { Foley } from './audio/Foley';
import { DialogueBed } from './audio/DialogueBed';

export const PodcastIntro: React.FC = () => {
  const { scenes } = INTRO_CONFIG;

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        backgroundColor: '#F5EFE4',
        overflow: 'hidden',
      }}
    >
      {/* ================= AUDIO CHANNELS ================= */}
      <AmbientBed />
      <Foley />
      <DialogueBed />

      {/* ================= VISUAL SCENES (450 CONTIGUOUS FRAMES) ================= */}

      {/* SCENE 01: Frames 000–089 (Morning Establishing) */}
      <Sequence from={scenes.morningEstablishing.from} durationInFrames={scenes.morningEstablishing.duration}>
        <MorningEstablishing />
      </Sequence>

      {/* SCENE 02: Frames 090–179 (Host Preparation) */}
      <Sequence from={scenes.hostPreparation.from} durationInFrames={scenes.hostPreparation.duration}>
        <HostPreparation />
      </Sequence>

      {/* SCENE 03: Frames 180–269 (Detail Montage) */}
      <Sequence from={scenes.detailMontage.from} durationInFrames={scenes.detailMontage.duration}>
        <DetailMontage />
      </Sequence>

      {/* SCENE 04: Frames 270–329 (Hero Composition) */}
      <Sequence from={scenes.heroComposition.from} durationInFrames={scenes.heroComposition.duration}>
        <HeroComposition />
      </Sequence>

      {/* SCENE 05: Frames 330–389 (Episode Title Reveal) */}
      <Sequence from={scenes.episodeTitleReveal.from} durationInFrames={scenes.episodeTitleReveal.duration}>
        <EpisodeTitleReveal />
      </Sequence>

      {/* SCENE 06: Frames 390–449 (Brand Lockup & Continuous Episode Handoff) */}
      <Sequence from={scenes.episodeTransition.from} durationInFrames={scenes.episodeTransition.duration}>
        <EpisodeTransition />
      </Sequence>
    </div>
  );
};
