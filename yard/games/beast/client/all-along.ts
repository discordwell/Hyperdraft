// Who comes in out of the dark, and how dark it is (lamps.tsx draws it).

import { thingId } from "../content/keys.ts";
import type { Model } from "./shape.tsx";
import { ALL_ALONG } from "./skin/room-acts.ts";

export const GREY_MAN = thingId("grey") as string;
/** The sign over the wall's door in his fight, in the place of the block's. */
export const HIS_SIGN = "THE GREY MAN";

/** Whether he is still to be seen: he has no plate and no sign yet; and whether no light has been on his front. */
export const comesInDark = (m: Pick<Model, "told">): boolean => m.told?.lamps !== undefined;
export const unlit = (m: Pick<Model, "told">): boolean => m.told?.lamps === "out";

const DARK = 0.98;
const { out, first, second, third, blink } = ALL_ALONG;
/** How dark it is `ms` in: each stutter comes on at once and dies away slower. */
export function darkAt(ms: number): number {
  if (ms < out || ms >= third) return 0;
  for (const on of [first, second]) if (ms >= on && ms < on + blink) return DARK * Math.max(0, (ms - on) / blink) ** 3;
  return DARK;
}
