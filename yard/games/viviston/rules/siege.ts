// The siege tightens. Every quarter of the city that goes dark frees guns to look for her, so each time ten more are out
// the first blow of each foe in a turn is harder. One table: the fight adds it (`planned`), the bar says it where its lights are pointed at,
// the wiki prints it.

export type Tightening = {
  /** With this many quarters lit, or fewer. */
  readonly lights: number;
  /** The first blow of each foe in a turn is this much harder. */
  readonly harder: number;
};

export const SIEGE: readonly Tightening[] = [
  { lights: 30, harder: 1 },
  { lights: 20, harder: 2 },
  { lights: 10, harder: 3 },
  { lights: 0, harder: 4 },
];

/** How much harder the first blow of each foe in a turn is with so many quarters lit. */
export const harderAt = (lights: number): number => SIEGE.reduce((most, t) => (lights <= t.lights ? Math.max(most, t.harder) : most), 0);

/** The next step of the siege, or null when it has come to its last. */
export const nextAt = (lights: number): Tightening | null => SIEGE.find((t) => t.lights < lights) ?? null;
