// SCP-096 on the floor (2026-12-25): until a card is aimed at it, it sits, less than half as high as it stands. Its next move is
// over its head there and not where that will be once it is up, and the rope of a Site Security's net goes by behind it.

import { keyOf } from "../mechanics/cage/foes/index.ts";
import type { CageThing } from "./shape.tsx";

/** Whether it sits in the room: SCP-096, loose, and no card has been aimed at it. */
export const isSeated = (enemy: string, x: CageThing | null): boolean => keyOf(enemy as never) === "scp_096" && x !== null && !x.inCage && x.foe?.spent !== true;
/** How much lower its next move is then, in its heights as it stands. */
export const SEAT_LOW = 0.55;
/** Its outline there, in hundredths of that height, from the middle of its place on the floor (its photograph, skin/figures/film/scp_096_1.webp). */
export const SEAT_SHAPE = "M5 -40L9 -39L12 -35L19 -33L22 -29L25 -18L25 -10L21 -1L15 0L8 -11L6 -18L0 -11L-4 -6L-4 0L-21 0L-23 -2L-13 -5L-5 -14L3 -24L-2 -28L-3 -34L5 -40Z";
