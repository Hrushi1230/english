export const INTRO_CONFIG = {
  width: 1920,
  height: 1080,
  fps: 30,
  durationInFrames: 450, // 15.0 seconds

  colors: {
    warmPaper: '#F5EFE4',
    ivory: '#FFF9F0',
    softPeach: '#F4D5BC',
    morningSky: '#BFDCE8',
    sakura: '#EBC8CC',
    naturalWood: '#A77B58',
    deepBrown: '#44372F',
    sageGreen: '#A9B9A1',
    sunlight: '#FFE2A6',
    mutedClay: '#C58D6B',
  },

  fonts: {
    title: '"Cormorant Garamond", "DM Serif Display", serif',
    body: '"Manrope", "Inter", sans-serif',
  },

  scenes: {
    morningEstablishing: { from: 0, duration: 90 },
    hostPreparation: { from: 90, duration: 90 },
    detailMontage: { from: 180, duration: 90 },
    heroComposition: { from: 270, duration: 60 },
    episodeTitleReveal: { from: 330, duration: 60 },
    episodeTransition: { from: 390, duration: 60 },
  },

  parallax: {
    foregroundSakura: 1.35,
    foregroundPlant: 1.15,
    hosts: 1.0,
    interiorWall: 0.72,
    gardenSky: 0.45,
  },

  safeZone: {
    aanyaX: { min: 220, max: 590 },
    arjunX: { min: 1320, max: 1700 },
    centerTextX: { min: 650, max: 1270 },
    maxTitleWidth: 620,
  },
} as const;

export type IntroConfig = typeof INTRO_CONFIG;
