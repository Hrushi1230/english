export const INTRO_10S_CONFIG = {
  durationInFrames: 300,
  fps: 30,
  width: 1920,
  height: 1080,
  scenes: {
    paperAtmosphere: { from: 0, duration: 60 },   // 000–059 (0.00–2.00s)
    graphicFormation: { from: 60, duration: 60 },  // 060–119 (2.00–4.00s)
    logoConstruction: { from: 120, duration: 60 }, // 120–179 (4.00–6.00s)
    typographyReveal: { from: 180, duration: 60 }, // 180–239 (6.00–8.00s)
    brandLockup: { from: 240, duration: 60 },      // 240–299 (8.00–10.00s)
  },
  colors: {
    warmPaper: '#F5EFE4',
    ivory: '#FFF9F0',
    softPeach: '#F4D5BC',
    morningSky: '#BFDCE8',
    sakura: '#EBC8CC',
    woodAccent: '#A77B58',
    deepBrown: '#2D231E',
    terracotta: '#C58D6B',
    coralSun: '#E07A5F',
    sunlight: '#FFE2A6',
    badgeRust: '#B86B52',
  },
};
