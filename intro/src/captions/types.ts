export interface Word {
  text: string;
  start: number;
  end: number;
}

export interface ChunkWord extends Word {
  lineIndex: number;
  wordIndex: number;
}

export interface CaptionChunk {
  id: string;
  start: number;
  end: number;
  lines: ChunkWord[][];
}
