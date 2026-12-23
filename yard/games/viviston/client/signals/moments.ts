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
  /** The container is turned with its end to us; its door falls open; a plate of its floor slips, and there is iron under it. */
  turns: 340, falls: 600, slips: 850, glints: 1000,
  /** A ship comes as if to strike, stands, puts its engine out, and lights one window. */
  stands: 480, dark: 640, window: 960,
  /** The windows of a school ship, one after another. */
  wakes: [500, 600, 690, 780, 880, 1000],
  /** A hand of hers stirs, he starts back, and keeps that far. */
  stirs: 560, shies: 650, keeps: 1080,
  /** A shutter opens. */
  moors: 460, opening: 540, open: 960,
  /** The joint of a crane gives, and it hangs; her hand goes to it, and stops half way. At the other dock her hand closes, and goes back. */
  gives: 420, hung: 700, half: 960, closes: 760,
  /** Mirrors turn their light on something. */
  five: [360, 510, 660, 810, 960], three: [600, 800, 1000],
} as const;
