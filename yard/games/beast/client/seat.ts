// SCP-096 on the floor (2026-12-25): until a card is aimed at it, it sits, not much over half as high as it stands. Its next move is
// over its head there and not where that will be once it is up, and the rope of a Site Security's net goes by behind it.

import { keyOf } from "../mechanics/cage/foes/index.ts";
import type { CageThing } from "./shape.tsx";

/** Whether it sits in the room: SCP-096, loose, and no card has been aimed at it. */
export const isSeated = (enemy: string, x: CageThing | null): boolean => keyOf(enemy as never) === "scp_096" && x !== null && !x.inCage && x.foe?.spent !== true;
/** How much lower its next move is then, in its heights as it stands. */
export const SEAT_LOW = 0.37;
/** Its outline there, in hundredths of that height, from the middle of its place on the floor (big/scp_096.ts `sits`). */
export const SEAT_SHAPE = "M-31 -34L-29 -42L-20 -48L-10 -52L-9 -57L-3 -58L4 -55L9 -50L8 -42L3 -37L12 -26L25 -15L42 -6L42 -4L23 -2L18 -4L19 -11L2 -23L-3 -29L-11 -16L-13 -6L-20 -3L-26 -7L-30 -20Z";
