// The red splash: health she loses. Over a foe and on a control it carries its number (cost.tsx `Splash`); as a sign, in the
// wiki and in a rule, it is the same splash bare, struck out where he doesn't hit her (the owner's sheet, 2026-12-24).

import { COSTS } from "./palette.ts";

/** Six uneven stars of eleven points, in a box of 100 about its middle. */
export const STARS = [
  "M40 -3L33 6L44 28L20 24L26 45L8 34L-3 52L-11 34L-27 30L-27 15L-37 15L-33 1L-51 -12L-29 -17L-32 -41L-12 -30L-6 -52L8 -35L16 -37L22 -29L35 -19L35 -7Z",
  "M40 3L31 10L44 24L23 22L22 38L6 34L-10 49L-16 29L-25 31L-28 18L-51 11L-36 -3L-43 -10L-27 -14L-30 -32L-14 -29L-6 -44L7 -33L20 -46L22 -24L46 -24L34 -8Z",
  "M44 -2L33 8L33 22L22 28L19 40L6 34L-8 51L-15 32L-27 35L-28 18L-39 10L-36 0L-39 -8L-28 -16L-33 -40L-14 -33L-8 -51L6 -31L16 -37L19 -25L46 -24L35 -6Z",
  "M40 -2L32 9L35 19L26 25L15 37L4 33L-4 44L-13 29L-29 28L-32 15L-43 10L-32 -1L-47 -17L-28 -19L-28 -34L-14 -30L-11 -49L0 -32L22 -45L24 -24L42 -28L30 -10Z",
  "M50 1L34 12L33 23L21 28L18 36L4 31L-6 44L-12 29L-27 35L-26 19L-51 11L-35 -1L-51 -11L-27 -14L-26 -35L-12 -34L-9 -43L2 -36L19 -40L23 -28L42 -30L31 -12Z",
  "M40 2L30 11L46 24L24 25L18 36L7 34L-10 51L-17 29L-30 40L-28 20L-49 18L-31 3L-47 -17L-25 -18L-35 -36L-16 -27L-3 -50L8 -35L15 -37L20 -25L42 -28L30 -9Z",
] as const;

/** The splash in a box of 100 about its middle, `struck` or whole: red with a bright edge, over ink. */
export const splash = (struck = false): string =>
  `<g stroke-linejoin="round"><path d="${STARS[0]}" fill="${COSTS.ink}" stroke="${COSTS.ink}" stroke-width="12"/><path d="${STARS[0]}" fill="${COSTS.theirs}" stroke="${COSTS.rim}" stroke-width="4"/>${struck ? `<path d="M-46 40L46 -40" fill="none" stroke="${COSTS.bone}" stroke-width="11"/>` : ""}</g>`;
