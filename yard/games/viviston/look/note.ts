// Where a note of a fight stands. This is the one place that says what is free: whoever draws says what is taken, in `Taken`, and a note never lies on any of it. It is narrow, stands at the one side of the window or the other, and a thin line leads from it to what it speaks of (asked for so, 2026-12-23: it lay on her hanging hands).
import type { Spot } from '../client/fight/arms-types.ts';

export type Round = Spot & { readonly r: number };
export type Box = Spot & { readonly w: number; readonly h: number };
/** `read`: what is taken and must be seen whole, so that the line too goes round it: numbers, words, hands. */
export type Taken = { readonly read: readonly Round[]; readonly rounds: readonly Round[]; readonly boxes: readonly Box[] };
export type Size = { readonly w: number; readonly h: number };
export type Line = { readonly from: Spot; readonly to: Spot };
/** The nth of the sizes it could have, its upper left corner, and its line. */
export type Place = Spot & { readonly nth: number; readonly line: Line | null };

/** The window in squares of so many pixels, and so much room round a note. */
const CELL = 8, GAP = 10;
/** So many pixels of way round is it worth not to lead the line over one square of a number or a hand, or of anything else. */
const OVER = { read: 90, rest: 2 } as const;

/** From the edge of the note that is nearest to it to the edge of what it speaks of. */
function lineTo({ x, y }: Spot, { w, h }: Size, q: Round): Line | null {
  const inside = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v)), level = q.x > x && q.x < x + w;
  const from = level ? { x: q.x, y: q.y < y ? y : y + h } : { x: q.x < x ? x : x + w, y: inside(q.y, y + 14, y + h - 14) }, far = Math.hypot(q.x - from.x, q.y - from.y);
  return far < q.r + 12 ? null : { from, to: { x: q.x + ((from.x - q.x) * q.r) / far, y: q.y + ((from.y - q.y) * q.r) / far } };
}

/** `sizes`: the note in its shapes, the best one first. `by`: what it speaks of, as places along it. `top`: under the bar. `had`: where it stands already, and there it stays while that is free. Null: there is no room for any of them. */
export function noteAt(sizes: readonly Size[], by: readonly Round[], { read, rounds, boxes }: Taken, page: Size & { readonly top: number }, had: Place | null = null, /** It is a caption of the comic: it lies at one side of the page, as near a corner as there is room, and a line leads from it only to what is close. */ caption = false): Place | null {
  const across = Math.ceil(page.w / CELL), down = Math.ceil(page.h / CELL), full = new Uint8Array(across * down);
  const fill = (l: number, t: number, r: number, b: number, as: number, is: (x: number, y: number) => boolean): void => { for (let j = Math.max(0, Math.floor(t / CELL)); j < Math.min(down, Math.ceil(b / CELL)); j++) for (let i = Math.max(0, Math.floor(l / CELL)); i < Math.min(across, Math.ceil(r / CELL)); i++) if (is(i * CELL, j * CELL)) full[j * across + i] = as; };
  const round = ({ x, y, r }: Round, as: number): void => { const R = r + GAP; fill(x - R, y - R, x + R, y + R, as, (l, t) => Math.hypot(Math.max(l - x, 0, x - l - CELL), Math.max(t - y, 0, y - t - CELL)) < R); };
  for (const { x, y, w, h } of boxes) fill(x - GAP, y - GAP, x + w + GAP, y + h + GAP, 1, () => true);
  for (const it of rounds) round(it, 1);
  for (const it of read) round(it, 2);
  // How much is taken above and left of each square: so a whole note is asked for in one step.
  const sums = new Int32Array((across + 1) * (down + 1)), at = (i: number, j: number): number => sums[j * (across + 1) + i]!;
  for (let j = 0; j < down; j++) for (let i = 0; i < across; i++) sums[(j + 1) * (across + 1) + i + 1] = Number(full[j * across + i]! > 0) + at(i, j + 1) + at(i + 1, j) - at(i, j);
  const free = (x: number, y: number, W: number, H: number): boolean => x >= 0 && y >= 0 && x + W <= across && y + H <= down && at(x + W, y + H) - at(x, y + H) - at(x + W, y) + at(x, y) === 0;
  const old = had === null ? undefined : sizes[had.nth]; if (had !== null && old !== undefined && free(had.x / CELL, had.y / CELL, Math.ceil(old.w / CELL), Math.ceil(old.h / CELL))) return had;
  const costs = ({ from: a, to: b }: Line): number => { const far = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(far / CELL); let sum = far; for (let i = 1; i < n; i++) { const is = full[Math.floor((a.y + ((b.y - a.y) * i) / n) / CELL) * across + Math.floor((a.x + ((b.x - a.x) * i) / n) / CELL)]; sum += is === 2 ? OVER.read : is === 1 ? OVER.rest : 0; } return sum; };
  let best: Place | null = null, least = Infinity;
  sizes.forEach(({ w, h }, nth) => {
    const W = Math.ceil(w / CELL), H = Math.ceil(h / CELL), last = Math.floor((page.w - GAP) / CELL) - W, low = Math.floor((page.h - GAP) / CELL) - H;
    for (let j = Math.ceil((page.top + GAP) / CELL); j <= low; j += 2) for (let i = Math.ceil(GAP / CELL); i <= last; i += caption ? Math.max(1, last - Math.ceil(GAP / CELL)) : 1) {
      if (!free(i, j, W, H)) continue;
      for (const q of by) { const x = i * CELL, y = j * CELL, line = lineTo({ x, y }, { w, h }, q), far = line === null ? 0 : Math.hypot(line.to.x - line.from.x, line.to.y - line.from.y), cost = (line === null ? 0 : caption ? 0.25 * far : costs(line)) + (caption ? Math.min(y - page.top, page.h - y - h) : 0) + 24 * nth; if (cost < least) { least = cost; best = { x, y, nth, line: caption && far > 240 ? null : line }; } }
    }
  });
  return best;
}
