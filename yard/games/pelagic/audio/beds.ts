// The beds, one a place: the three depths she goes down through, a fight in each, and those who hold them; then the title,
// the stops she makes on the way, and how a run ends. A bed is written in scores.ts and built by build.ts into
// built/<id>.webm and built/<id>.m4a. Data only: the client reads it for which there are, and it imports nothing.

/** The samples a second every bed is made at, and kept at by the page: all of it is dark. */
export const TAPE_RATE = 24_000;

/** The pieces heard in a hunt. */
export type Hunted = "blue-fight" | "broadbill" | "gloves" | "sparks-fight" | "glim" | "holdfast" | "bottom-fight" | "carmine";
/** The voices that come into a hunt's piece and go out of it: the hunter's at its second stage and at its third, and one of Maren's own while END TURN would take her last arm. Each by its loudness, LUFS. */
export const VOICES = { hunts: -26, frenzies: -25, dies: -25 } as const;
export type Voice = keyof typeof VOICES;
export const VOICE_IDS = Object.keys(VOICES) as readonly Voice[];
/** A piece that plays by itself. */
export type Piece = Hunted | "blue" | "sparks" | "bottom" | "title" | "shop" | "den" | "unknown" | "blue-lost" | "sparks-lost" | "bottom-lost" | "won";
export type BedId = Piece | `${Hunted}-${Voice}`;

/**
 * How a hunt's piece is counted: when its first bar begins and how long a bar is, s, and how many bars a round of its
 * voices takes. The piece is so many rounds long and no more, so a voice that lies on it is in step however often either
 * comes round.
 */
export type Measure = { readonly at: number; readonly bar: number; readonly bars: number; readonly rounds: number };
export const MEASURE: { readonly [K in Hunted]: Measure } = {
  "blue-fight": { at: 1.4, bar: 240 / 63, bars: 4, rounds: 9 },
  broadbill: { at: 1, bar: 120 / 92, bars: 8, rounds: 14 },
  gloves: { at: 1.2, bar: 180 / 80, bars: 4, rounds: 17 },
  "sparks-fight": { at: 1.6, bar: 300 / 76, bars: 4, rounds: 9 },
  glim: { at: 1.2, bar: 2.7, bars: 4, rounds: 14 },
  holdfast: { at: 1.4, bar: 240 / 63, bars: 4, rounds: 10 },
  "bottom-fight": { at: 1.4, bar: 240 / 52, bars: 4, rounds: 8 },
  carmine: { at: 1.4, bar: 240 / 66, bars: 4, rounds: 11 },
};
export const isHunted = (id: BedId): id is Hunted => Object.hasOwn(MEASURE, id);
/** A bed that goes into itself with no end and no beginning, kept whole by the page: a hunt's piece, and each voice on it. */
export const isRound = (b: Bed): boolean => b.over !== undefined || isHunted(b.id);
/** How far a round's file runs on into its own beginning, s: it fades in over that and out over that, and the page lays the end over the beginning (the shell's `tail`), so that no seam is where a codec begins or ends. */
export const LAP = 0.05;

const roundOf = (id: Hunted): number => MEASURE[id].bar * MEASURE[id].bars;
const HUNTED = Object.keys(MEASURE) as Hunted[];

/** A bed as it is built: `lufs`, its integrated loudness. A boss stands a little over the water. */
type Built = { readonly seconds: number; readonly lufs: number };
/** A voice of a hunt's piece is one round of it long. */
export type Bed = Built & ({ readonly id: Piece; readonly over?: undefined } | { readonly id: `${Hunted}-${Voice}`; readonly over: Hunted; readonly voice: Voice });

/**
 * Each that is played from its file closes to nothing over some seconds, so that where its file comes round, whatever gap a browser leaves there, is a
 * breath and not a seam. It opens at once: the page's turn brings it up (mix.ts `riseMs`), and a slow opening under that
 * left a hole of 5 to 10 dB between the last page's music and its own (2026-12-23).
 */
const hunted = (id: Hunted, lufs: number): Bed => ({ id, seconds: roundOf(id) * MEASURE[id].rounds, lufs });
export const BEDS: readonly Bed[] = [
  { id: "blue", seconds: 176, lufs: -20 },
  hunted("blue-fight", -20),
  hunted("broadbill", -19),
  hunted("gloves", -19),
  { id: "sparks", seconds: 172, lufs: -20 },
  hunted("sparks-fight", -20),
  hunted("glim", -19),
  hunted("holdfast", -19),
  { id: "bottom", seconds: 178, lufs: -20 },
  hunted("bottom-fight", -20),
  hunted("carmine", -19),
  { id: "title", seconds: 92, lufs: -20 },
  { id: "shop", seconds: 77, lufs: -21 },
  { id: "den", seconds: 80, lufs: -27 },
  { id: "unknown", seconds: 84, lufs: -22 },
  { id: "blue-lost", seconds: 72, lufs: -23 },
  { id: "sparks-lost", seconds: 72, lufs: -23 },
  { id: "bottom-lost", seconds: 74, lufs: -23 },
  { id: "won", seconds: 84, lufs: -20 },
  ...HUNTED.flatMap((over) => VOICE_IDS.map((voice): Bed => ({ id: `${over}-${voice}`, seconds: roundOf(over), lufs: VOICES[voice], over, voice }))),
];
