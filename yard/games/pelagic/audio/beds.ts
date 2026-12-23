// The beds, one a place: the three depths she goes down through, a fight in each, and those who hold them; then the title,
// the stops she makes on the way, and how a run ends. A bed is written in scores.ts and built by build.ts into
// built/<id>.webm and built/<id>.m4a. Data only: the client reads it for which there are, and it imports nothing.

export type BedId = "blue" | "blue-fight" | "broadbill" | "gloves" | "sparks" | "sparks-fight" | "glim" | "holdfast" | "bottom" | "bottom-fight" | "carmine" | "title" | "shop" | "den" | "unknown" | "blue-lost" | "sparks-lost" | "bottom-lost" | "won";

export type Bed = {
  readonly id: BedId;
  readonly seconds: number;
  /** Its integrated loudness as built, LUFS. A boss stands a little over the water. */
  readonly lufs: number;
};

/**
 * Each closes to nothing over some seconds, so that where its file comes round, whatever gap a browser leaves there, is a
 * breath and not a seam. It opens at once: the page's turn brings it up (mix.ts `riseMs`), and a slow opening under that
 * left a hole of 5 to 10 dB between the last page's music and its own (2026-12-23).
 */
export const BEDS: readonly Bed[] = [
  { id: "blue", seconds: 176, lufs: -20 },
  { id: "blue-fight", seconds: 146, lufs: -20 },
  { id: "broadbill", seconds: 150, lufs: -19 },
  { id: "gloves", seconds: 152, lufs: -19 },
  { id: "sparks", seconds: 172, lufs: -20 },
  { id: "sparks-fight", seconds: 146, lufs: -20 },
  { id: "glim", seconds: 153, lufs: -19 },
  { id: "holdfast", seconds: 156, lufs: -19 },
  { id: "bottom", seconds: 178, lufs: -20 },
  { id: "bottom-fight", seconds: 148, lufs: -20 },
  { id: "carmine", seconds: 160, lufs: -19 },
  { id: "title", seconds: 92, lufs: -20 },
  { id: "shop", seconds: 77, lufs: -21 },
  { id: "den", seconds: 80, lufs: -27 },
  { id: "unknown", seconds: 84, lufs: -22 },
  { id: "blue-lost", seconds: 72, lufs: -23 },
  { id: "sparks-lost", seconds: 72, lufs: -23 },
  { id: "bottom-lost", seconds: 74, lufs: -23 },
  { id: "won", seconds: 84, lufs: -20 },
];
