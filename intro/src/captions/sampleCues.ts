import { CaptionChunk } from './types';

export const SAMPLE_CUES_EP04: CaptionChunk[] = [
  {
    id: 'chunk-001',
    start: 0.20,
    end: 3.60,
    lines: [
      [
        { text: 'Hello...', start: 0.30, end: 0.75, lineIndex: 0, wordIndex: 0 },
        { text: 'and', start: 0.85, end: 1.05, lineIndex: 0, wordIndex: 1 },
        { text: 'welcome', start: 1.06, end: 1.45, lineIndex: 0, wordIndex: 2 },
        { text: 'back', start: 1.46, end: 1.75, lineIndex: 0, wordIndex: 3 },
      ],
      [
        { text: 'to', start: 1.76, end: 1.95, lineIndex: 1, wordIndex: 0 },
        { text: 'English', start: 1.96, end: 2.45, lineIndex: 1, wordIndex: 1 },
        { text: 'Space.', start: 2.46, end: 3.10, lineIndex: 1, wordIndex: 2 },
      ],
    ],
  },
  {
    id: 'chunk-002',
    start: 3.80,
    end: 5.60,
    lines: [
      [
        { text: "I'm", start: 3.90, end: 4.20, lineIndex: 0, wordIndex: 0 },
        { text: 'Aanya.', start: 4.21, end: 4.80, lineIndex: 0, wordIndex: 1 },
      ],
      [
        { text: 'And', start: 4.90, end: 5.10, lineIndex: 1, wordIndex: 0 },
        { text: "I'm", start: 5.11, end: 5.30, lineIndex: 1, wordIndex: 1 },
        { text: 'Arjun.', start: 5.31, end: 5.80, lineIndex: 1, wordIndex: 2 },
      ],
    ],
  },
];
