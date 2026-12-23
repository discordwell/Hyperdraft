// Where a note of a fight stands. This is the one place that says what is free: whoever draws says what is taken, in `Taken`, and a note never lies on any of it (asked for so, 2026-12-23: it lay on her hanging hands).
import type { Spot } from '../client/fight/arms-types.ts';

export type Round = Spot & { readonly r: number };
export type Box = Spot & { readonly w: number; readonly h: number };
export type Taken = { readonly rounds: readonly Round[]; readonly boxes: readonly Box[] };
export type Size = { readonly w: number; readonly h: number };
/** The nth of the sizes it could have, and its upper left corner. */
export type Place = Spot & { readonly nth: number };

/** The window in squares of so many pixels, and so much room round a note. */
const CELL = 8, GAP = 10;
/** Nearer than this, in shares of the width, a note belongs to what it speaks of; else it stands in the upper left. */
const NEAR = 0.2;

/** `sizes`: the note in its shapes, the best one first. `by`: what it speaks of, as places along it. `top`: under the bar. `had`: where it stands already, and there it stays while that is free. Null: there is no room for any of them. */
export function noteAt(sizes: readonly Size[], by: readonly Spot[], { rounds, boxes }: Taken, page: Size & { readonly top: number }, had: Place | null = null): Place | null {
  const across = Math.ceil(page.w / CELL), down = Math.ceil(page.h / CELL), full = new Uint8Array(across * down);
  const fill = (l: number, t: number, r: number, b: number, is: (x: number, y: number) => boolean): void => { for (let j = Math.max(0, Math.floor(t / CELL)); j < Math.min(down, Math.ceil(b / CELL)); j++) for (let i = Math.max(0, Math.floor(l / CELL)); i < Math.min(across, Math.ceil(r / CELL)); i++) if (is(i * CELL, j * CELL)) full[j * across + i] = 1; };
  for (const { x, y, w, h } of boxes) fill(x - GAP, y - GAP, x + w + GAP, y + h + GAP, () => true);
  for (const { x, y, r } of rounds) { const R = r + GAP; fill(x - R, y - R, x + R, y + R, (l, t) => Math.hypot(Math.max(l - x, 0, x - l - CELL), Math.max(t - y, 0, y - t - CELL)) < R); }
  // How much is taken above and left of each square: so a whole note is asked for in one step.
  const sums = new Int32Array((across + 1) * (down + 1)), at = (i: number, j: number): number => sums[j * (across + 1) + i]!;
  for (let j = 0; j < down; j++) for (let i = 0; i < across; i++) sums[(j + 1) * (across + 1) + i + 1] = full[j * across + i]! + at(i, j + 1) + at(i + 1, j) - at(i, j);
  const free = (x: number, y: number, W: number, H: number): boolean => x >= 0 && y >= 0 && x + W <= across && y + H <= down && at(x + W, y + H) - at(x, y + H) - at(x + W, y) + at(x, y) === 0;
  const old = had === null ? undefined : sizes[had.nth]; if (had !== null && old !== undefined && free(had.x / CELL, had.y / CELL, Math.ceil(old.w / CELL), Math.ceil(old.h / CELL))) return had;
  let best: Place | null = null, least = Infinity; const near = NEAR * page.w;
  sizes.forEach(({ w, h }, nth) => {
    const W = Math.ceil(w / CELL), H = Math.ceil(h / CELL), last = Math.floor((page.w - GAP) / CELL) - W, low = Math.floor((page.h - GAP) / CELL) - H;
    for (let j = Math.ceil((page.top + GAP) / CELL); j <= low; j++) for (let i = Math.ceil(GAP / CELL); i <= last; i++) {
      if (!free(i, j, W, H)) continue;
      const x = i * CELL, y = j * CELL, far = Math.min(...by.map((q) => Math.hypot(Math.max(x - q.x, 0, q.x - x - w), Math.max(y - q.y, 0, q.y - y - h)))), cost = (far <= near ? far : near + 0.2 * Math.hypot(x, y - page.top)) + 24 * nth;
      if (cost < least) { least = cost; best = { x, y, nth }; }
    }
  });
  return best;
}
