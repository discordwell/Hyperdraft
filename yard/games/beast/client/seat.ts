// SCP-096 on the floor (2026-12-25): until a card is aimed at it, it sits, not much over half as high as it stands. Its next move is
// over its head there and not where that will be once it is up, and the rope of a Site Security's net goes by behind it.

import { keyOf } from "../mechanics/cage/foes/index.ts";
import type { CageThing } from "./shape.tsx";

/** Whether it sits in the room: SCP-096, loose, and no card has been aimed at it. */
export const isSeated = (enemy: string, x: CageThing | null): boolean => keyOf(enemy as never) === "scp_096" && x !== null && !x.inCage && x.foe?.spent !== true;
/** How much lower its next move is then, in its heights as it stands. */
export const SEAT_LOW = 0.37;
/** Its outline there, in hundredths of that height, from the middle of its place on the floor (big/scp_096.ts `sits`). */
export const SEAT_SHAPE = "M-19-34L-17-42L-8-48L2-52L3-57L9-58L16-55L21-50L20-42L15-37L24-26L37-15L54-6L54-4L35-2L30-4L31-11L14-23L9-29L1-16L-1-6L-8-3L-14-7L-18-20Z";
