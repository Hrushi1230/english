import { staticFile } from 'remotion';

export const INTRO_ASSETS = {
  images: {
    canonicalCover: staticFile('assets/canonical_cover.png'),
    roomBackground: staticFile('assets/canonical_cover.png'),
    aanya: staticFile('assets/canonical_cover.png'),
    arjun: staticFile('assets/canonical_cover.png'),
  },
  audio: {
    morningAmbience: staticFile('audio/morning_ambience.mp3'),
    morningMusic: staticFile('audio/morning_music.mp3'),
    arjunReady: staticFile('audio/arjun_ready.mp3'),
    aanyaLetsGo: staticFile('audio/aanya_lets_go.mp3'),
    foleyCup: staticFile('audio/foley_cup.mp3'),
    foleyMic: staticFile('audio/foley_mic.mp3'),
    foleyCloth: staticFile('audio/foley_cloth.mp3'),
  },
};
