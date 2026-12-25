// What stands behind the pages and the fights (ground.ts) as they use it: each painted once, and the last few kept. What the
// ways on from a page may show first is painted beside the page while that still stands, and held as plain numbers, four of
// them in the room of one picture; what she went past is let go. One that is not there yet is painted at once.
//
// 2026-12-23, as asked: "the picture never stops for longer than a blink that nobody sees". The first painting of a place
// held the page for 100 to 230 ms.

import type { Drawn, Size } from "../../../../packages/shell/src/game.ts";
import type { Ground, Hour } from "../plan.ts";
import type { Lighting } from "../skin.tsx";
import { groundKey, paintGround, painterOf, unpacked, type Cells, type Painter } from "./ground.ts";
import { surface } from "./paint.ts";
import { askGround } from "./stills.ts";
import { BLOCK } from "./rooms.ts";
import { cached, type Raster } from "./voxels.ts";

export { groundKey };

/** How many of a painter's last ones are kept: as many as one page shows by turns, and its window dragged to another size. */
const KEPT: Readonly<Record<Painter, number>> = { fight: 3, brink: 3, garden: 1, stall: 1, bunk: 6, stop: 8, gate: 1 };
const kept = new Map<string, Raster>();
/** What was painted ahead and not shown yet; null while it is on its way. */
const ahead = new Map<string, Cells | null>();

function keep(key: string, paints: () => Raster): Raster {
  const had = kept.get(key);
  if (had !== undefined) return had;
  const made = paints(), by = painterOf(key), alike = [...kept.keys()].filter((k) => painterOf(k) === by);
  if (alike.length >= KEPT[by]) kept.delete(alike[0]!);
  kept.set(key, made);
  return made;
}

/** The painting `key`, as it was kept, painted ahead, or else painted now. */
export function groundBy(key: string): Raster {
  return keep(key, () => {
    const cells = ahead.get(key) ?? null;
    ahead.delete(key);
    return cells === null ? paintGround(key) : unpacked(cells);
  });
}

/** Whether the painting `key` is here, so that nothing waits for it to be painted. */
export const isPainted = (key: string): boolean => kept.has(key) || (ahead.get(key) ?? null) !== null;

/** Has the painting `key`, which a way on from here may show first, painted beside the page. */
export function groundAhead(key: string): void {
  if (ahead.has(key) || kept.has(key)) return;
  ahead.set(key, null);
  askGround(key, (cells) => void (ahead.has(key) && ahead.set(key, cells)));
}
/** Lets go of all that was painted ahead but `next`, what the ways on from here may show. */
export function groundsPast(next: readonly string[]): void {
  for (const key of ahead.keys()) if (!next.includes(key)) ahead.delete(key);
}

/** Has the painting `key` made beside the page for one who keeps what comes of it, and not the painting; where there is no worker, in an idle moment. Until then he may paint it himself. */
export function groundLater(key: string, tell: (paints: () => Raster) => void): void {
  if (askGround(key, (cells) => tell(() => unpacked(cells)))) return;
  if (typeof requestIdleCallback === "function") requestIdleCallback(() => tell(() => paintGround(key)));
}

/** Has the painting `key`, which the page that stands now shows next, made beside it, kept, and laid on its canvas in the light it will stand in; what is given back calls that off. */
export function groundSoon(key: string, light: Lighting = 0): () => void {
  let wanted = true;
  if (kept.has(key)) return () => {};
  groundLater(key, (paints) => void (wanted && surface(keep(key, paints), light)));
  return () => void (wanted = false);
}

/** The ground's cut face under a fight's stage (../fight.tsx `CutFace`), `size` px large, a block of it `block` px. */
export const facePainted = (place: Ground, block: number, { w, h }: Size, hour?: Hour): string => groundKey("brink", place, Math.ceil(w * BLOCK / block), Math.ceil(h * BLOCK / block), ...(hour === undefined ? [] : [hour]) as [Hour?]);
const cut = cached(6, key => {
  const [of, size] = JSON.parse(key) as [string, Size];
  return groundBy(of).svg(size);
});
export const strata = (place: Ground, block: number, hour?: Hour): Drawn => (size) => cut(JSON.stringify([facePainted(place, block, size, hour), { w: size.w, h: size.h }]));
