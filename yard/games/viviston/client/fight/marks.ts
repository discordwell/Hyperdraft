// Where what is read stands, so that no number lies on another and no note on a number.

import type { Spot } from "./arms-types.ts";

/** Something that is read, and the room it takes round its middle. */
export type Mark = Spot & { readonly r: number };

/** Of a shot's number, which belongs `at` the end of its shot: that place, or the next free one back along the shot and to its sides. It stays where it was (`had`) while that is as good. On another ship (`ships`) it would read as that one's. */
export function aside(at: Spot, from: Spot, read: readonly Mark[], had: Spot | undefined, z: number, ships: readonly Mark[] = []): Spot {
  const far = Math.hypot(from.x - at.x, from.y - at.y) || 1, x = (from.x - at.x) / far, y = (from.y - at.y) / far;
  let best = at, least = Infinity;
  for (const back of [0, 30, 60, 90, 120, 160]) for (const side of [0, -30, 30, -56, 56]) {
    const p = { x: at.x + (x * back - y * side) * z, y: at.y + (y * back + x * side) * z };
    let bad = back + Math.abs(side) * 1.2 - (had !== undefined && Math.hypot(had.x - p.x, had.y - p.y) < 12 * z ? 24 : 0);
    for (const q of read) { const into = (q.r + 20 * z - Math.hypot(q.x - p.x, q.y - p.y)) / z; if (into > 0) bad += 60 + into * into; }
    if (ships.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < q.r)) bad += 90;
    if (bad < least) { least = bad; best = p; }
  }
  return best;
}

/** The corner of a note `w` by `h` that stands `gap` beside something, not on it, on no number if that can be, on as little of the shapes as can be, and inside the page. It stays where it was (`had`) while it lies on no number there. `rounds`: how far out it looks, and past the fifth only for a place that is on no number. */
export function beside(at: Mark, w: number, h: number, numbers: readonly Mark[], shapes: readonly Mark[], gap: number, page: Spot & { readonly right: number; readonly low: number }, had: Spot | null = null, rounds = 5): Spot & { readonly clear: boolean } {
  const into = (q: Mark, x: number, y: number): number => Math.max(0, q.r - Math.hypot(Math.max(x - q.x, 0, q.x - x - w), Math.max(y - q.y, 0, q.y - y - h))) ** 2;
  if (had !== null && had.x + w <= page.right && had.y + h <= page.low && [at, ...numbers].every((q) => into(q, had.x, had.y) === 0)) return { x: had.x, y: had.y, clear: true };
  let best = { x: page.x, y: page.y, clear: false }, least = Infinity;
  for (let i = 0; i < 16 * rounds; i++) {
    const turn = (i / 16) * Math.PI * 2 - Math.PI / 2, c = Math.cos(turn), s = Math.sin(turn), off = at.r + gap * (1 + 3 * Math.floor(i / 16));
    const x = Math.max(page.x, Math.min(page.right - w, at.x + c * off + (c - 1) * w * 0.5)), y = Math.max(page.y, Math.min(page.low - h, at.y + s * off + (s - 1) * h * 0.5));
    const over = (q: Mark): number => into(q, x, y);
    const bad = i * 0.5 + 25 * Math.max(0, i - 79) + 9 * over(at) + shapes.reduce((n, q) => n + over(q), 0) + numbers.reduce((n, q) => n + (over(q) > 0 ? 4000 : 0) + over(q), 0);
    if (bad < least) { least = bad; best = { x, y, clear: numbers.every((q) => over(q) === 0) }; }
  }
  return best;
}
