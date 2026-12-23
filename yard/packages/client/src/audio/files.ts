// Where the audio files live in the static site, and the index that says which
// exist. tools/audio/render-sfx.ts and music.ts write public/audio/index.json;
// the engine reads it when it starts, so it never requests a file that is not
// there. A build holds the index and names the files by their content
// (shared/assets/carried.ts).

import { SOUNDS, fileAt } from "../shared/assets/carried.ts";

export type BedId =
  | "once-in-a-while"
  | "stay-around"
  | "drunken-saloon"
  | "moil"
  | "spy-loop"
  | "passenger"
  | "ambient-horror"
  | "shadows-gather"
  | "rain"
  | "bar"
  | "room-tone";

export type BedFormat = "webm" | "m4a";
/** The effects are rendered as WAV; FLAC is the same samples in two thirds of the bytes, with nothing added at either end. */
export type SfxFormat = "flac" | "wav";

/** One music or ambience file, as tools/audio/music.ts checked and measured it (manifest.gen.ts). */
export type AudioFile = {
  readonly id: BedId;
  /** The file's name under audio/music/, without its format. */
  readonly file: string;
  readonly title: string;
  readonly author: string;
  readonly licence: string;
  /** The page whose licence field music.ts read. */
  readonly evidence: string;
  /** The file music.ts downloaded. */
  readonly source: string;
  /** The day the licence was read. */
  readonly checked: string;
  readonly bus: "music" | "ambience";
  /** "buffer": a loop under 45 s, played from an AudioBuffer; "element": a long track through a media element (SPEC §8.8). */
  readonly play: "buffer" | "element";
  /** What music.ts cut or looped, in words. */
  readonly trim: string;
  /** Measured on the WebM file: integrated loudness, true peak, length. */
  readonly lufs: number;
  readonly truePeak: number;
  readonly seconds: number;
  readonly sha256: string;
};

export type AudioIndex = {
  /** Each rendered cue and its variant count. */
  readonly sfx: Readonly<Record<string, number>>;
  /** What every rendered effect is there as, the lightest first. */
  readonly sfxAs: readonly SfxFormat[];
  /** Each bed on disk and its formats. */
  readonly beds: Readonly<Record<string, readonly BedFormat[]>>;
};

const NOTHING: AudioIndex = { sfx: {}, sfxAs: ["wav"], beds: {} };

/** The index: the build's own, or the file beside the page. */
export const audioIndex = async (): Promise<AudioIndex> => {
  if (SOUNDS !== null) return SOUNDS as AudioIndex;
  const r = await fetch("audio/index.json").catch(() => null);
  return r?.ok === true ? ((await r.json().catch(() => NOTHING)) as AudioIndex) : NOTHING;
};

export const sfxUrl = (id: string, variant: number, format: SfxFormat): string => fileAt(`audio/sfx/${id}.${variant}.${format}`);

export const bedUrl = (id: string, format: BedFormat): string => fileAt(`audio/music/${id}.${format}`);

/** WebM Opus first, AAC in .m4a where the browser cannot play it (SPEC §8.8), by canPlayType. */
export const BED_TYPES: Readonly<Record<BedFormat, string>> = { webm: 'audio/webm; codecs="opus"', m4a: 'audio/mp4; codecs="mp4a.40.2"' };
