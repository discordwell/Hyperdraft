// When what happens, in ms since the page stood, as drawn at the usual speed: one count for what is seen (`kinds/`) and
// what is heard (`heard.ts`). All of it is over by `OVER`.

export const OVER = 1200;
export const AT = {
  /** A container is held out, jolts, somebody knocks three times, and there is light behind its door. */
  out: 60, jolt: 400, knocks: [560, 730, 940], light: 1010,
  /** A fuse flares and ticks three times. */
  flares: 200, ticks: [330, 600, 870],
  /** A hand has the letter, and opens. */
  has: 620, opens: 860,
  /** Half of her hands pull forward, the other half let go. */
  pulls: 220, lets: 520,
  /** He is there; the line behind him goes taut; what he tows knocks on her side. */
  there: 700, taut: 780, strikes: 1000,
} as const;
