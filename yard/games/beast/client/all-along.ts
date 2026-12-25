// Who comes in out of the dark, and how dark it is (lamps.tsx draws it).

import { thingId } from "../content/keys.ts";
import type { Model } from "./shape.tsx";
import { ALL_ALONG, LAYS, LIT_AT_LEAST, SNAPS } from "./skin/room-acts.ts";

export const GREY_MAN = thingId("grey") as string;
/** The sign over the wall's door in his fight, in the place of the block's. */
export const HIS_SIGN = "THE GREY MAN";

/** Whether he is still to be seen: he has no plate and no sign yet; and whether no light has been on his front. */
export const comesInDark = (m: Pick<Model, "told">): boolean => m.told?.lamps !== undefined;
export const unlit = (m: Pick<Model, "told">): boolean => m.told?.lamps === "out";

/** The move the lamps sink for, all of the turn it comes in (content/things.ts). */
export const WIPE_IT_CLEAN = "Wipe It Clean";

export const DARK = 0.98;
const { out, first, second, third, blink } = ALL_ALONG;
/** How dark it is `ms` in: each stutter comes on at once, is whole for as long as a light may be short, and dies away. */
export function darkAt(ms: number): number {
  if (ms < out || ms >= third) return 0;
  for (const on of [first, second]) if (ms >= on && ms < on + blink) return DARK * Math.max(0, (ms - on - LIT_AT_LEAST) / (blink - LIT_AT_LEAST));
  return DARK;
}

/** How dark it is `ms` into his first blow (his-lights.tsx): out at once, on with his palm on the Beast, and out once more while he is put back. */
export const laysDark = (ms: number): number => (ms < LAYS.on || (ms >= LAYS.off && ms < LAYS.ends) ? DARK : 0);
/** The same as SCP-173 moves: one blink to him, and one back. */
export const snapsDark = (ms: number): number => (ms < SNAPS.on || (ms >= SNAPS.off && ms < SNAPS.ends) ? DARK : 0);
