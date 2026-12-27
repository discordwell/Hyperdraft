// Where her racks are along her, and what colour the container in each of them is. It draws nothing and needs no ship.

import { NEW_LOOK } from "./weapons.ts";

export const boxPart = (i: number): string => `box:${i}`;
/** Where along her a rack is, 0 the bow. She lies with her bow to the right, so the bar's first rack is her last. */
export const along = (rack: number, racks: number): number => 0.83 - (0.66 * (rack + 0.5)) / racks;

/** So many of them are drawn on her, and no more. */
export const SLOTS = 16;
/** Which of her sixteen berths each container lies in, and the colour of that berth: both as the ship has them (`racksOf`, `PAINT` and `PAINTS` in `ship/plan.ts`). */
/* On trial they have the colours of the new look (asked for so, 2026-12-23). */
const BERTHS: readonly string[] = NEW_LOOK ? ["#30498f", "#646a35", "#9a2f2b", "#c4611f", "#4577b4", "#dba21c", "#c4611f", "#30498f", "#646a35", "#9a2f2b", "#4577b4", "#c4611f", "#dba21c", "#30498f", "#9a2f2b", "#646a35"]
  : ["#4d7fae", "#5f8a4e", "#a8403a", "#d8d2c2", "#5b8fb8", "#c9a63c", "#d8d2c2", "#4d7fae", "#5f8a4e", "#a8403a", "#5b8fb8", "#d8d2c2", "#c9a63c", "#4d7fae", "#a8403a", "#5f8a4e"];
/** Which of the six paints this is: the first six berths have one each. The picture of such a container is `art/box/<number>.webp`, and in the new look `art/box/look-<number>.webp`. */
export const paintNumber = (paint: string): number => BERTHS.findIndex((p) => p === paint);
/** The colour of the container in this rack, so that it has one colour on her side, in the bar and wherever else it is drawn. */
export function boxPaint(rack: number, racks = SLOTS): string {
  const free = new Set(Array.from({ length: SLOTS }, (_, i) => i));
  let at = rack % SLOTS;
  for (let i = 0; i <= rack && rack < SLOTS; i++) {
    const want = Math.round(((along(i, racks) - 0.17) / 0.66) * SLOTS - 0.5);
    at = [...free].reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a));
    free.delete(at);
  }
  return BERTHS[at] as string;
}
