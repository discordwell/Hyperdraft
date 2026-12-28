// Where the sign of what a present brings hangs at each house of the map: over its roof if it can, beside it if not, and never over a street, a house, a
// snowman, a flag or another sign. The name is on it in one line or in two; where there is room for neither the picture is alone.

import type { Board, Box, Lot } from "./board.ts";
import { boxOf } from "./board.ts";
import type { Size } from "./ink.tsx";

export type GiftSign = Box & { /** The lines of its name: none where the picture is alone. */ readonly lines: readonly string[]; readonly pic: number; readonly font: number };

const NARROW = /[iljtfI1',.:() ]/, WIDE = /[mwMW]/, HIGH = /[A-Z0-9]/;
/** How wide a line in the page's bold letters is, in its own size: a little more rather than less. */
const long = (s: string): number => [...s].reduce((n, c) => n + (NARROW.test(c) ? 0.29 : WIDE.test(c) ? 0.79 : HIGH.test(c) ? 0.57 : 0.49), 0);
/** The words in two lines, as even as they can be. */
function halved(name: string): readonly string[] {
  const words = name.split(" ");
  if (words.length < 2) return [name];
  return words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]).reduce((a, b) => (Math.max(...b.map(long)) < Math.max(...a.map(long)) ? b : a));
}
const meet = (a: Box, b: Box, room: number): boolean => a.x < b.x + b.w + room && a.x + a.w > b.x - room && a.y < b.y + b.h + room && a.y + a.h > b.y - room;
const between = (a: Box, b: Box): number => Math.hypot(Math.max(0, b.x - a.x - a.w, a.x - b.x - b.w), Math.max(0, b.y - a.y - a.h, a.y - b.y - b.h));

/** A sign for each of these stops, by the name on it. `kept`: what else none may cover. */
export function giftSigns(l: Board, stops: readonly string[], of: ReadonlyMap<string, string>, { w, h }: Size, top: number, kept: readonly Box[]): ReadonlyMap<string, GiftSign> {
  const { u } = l, small = h < 480, out = new Map<string, GiftSign>(), lots = new Map<string, Lot>(stops.map((id) => [id, l.at(id)])), houses = new Map<string, Box>([...lots].map(([id, lot]) => { const b = boxOf(lot); return [id, { x: b.x + 1, y: b.y + 1, w: b.w - 2, h: b.h - 2 }]; }));
  const men = stops.flatMap((id) => { const m = l.snowman(id); return m === null ? [] : [{ x: m.x - m.h * 0.3, y: m.y - m.h, w: m.h * 0.6, h: m.h }]; }), near = l.wide / 2 + 5 * u;
  // The flag stands at the left of a house's foot.
  const flags = [...houses.values()].map((b): Box => ({ x: b.x + b.w * 0.05 - 12 * u, y: b.y + b.h - 56 * u, w: 52 * u, h: 74 * u })), walls = [...houses.values(), ...men, ...flags, ...kept];
  const lines = [...l.streets.values()].map((s) => ({ points: s.points, x0: Math.min(...s.points.map((p) => p[0])) - near, x1: Math.max(...s.points.map((p) => p[0])) + near, y0: Math.min(...s.points.map((p) => p[1])) - near, y1: Math.max(...s.points.map((p) => p[1])) + near }));
  const onStreet = (b: Box): boolean => lines.some((s) => b.x < s.x1 && b.x + b.w > s.x0 && b.y < s.y1 && b.y + b.h > s.y0 && s.points.some((p, i) => { const q = s.points[i + 1] ?? p, n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / (6 * u))); for (let k = 0; k < n; k++) { const x = p[0] + ((q[0] - p[0]) * k) / n, y = p[1] + ((q[1] - p[1]) * k) / n; if (Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h)) < near) return true; } return false; }));
  const free = (id: string, b: Box, any: boolean, own = false): boolean => b.x > 3 && b.y > top + 2 && b.x + b.w < w - 3 && b.y + b.h < h - 2 && !walls.some((o) => meet(b, o, 1) && !(own && o === houses.get(id))) && ![...out.values()].some((o) => meet(b, o, 2)) && (own || !onStreet(b))
    // Nobody takes it for another house's.
    && (any || [...houses].every(([other, o]) => other === id || between(b, o) > between(b, houses.get(id)!) + 2));
  const sizes = (name: string): readonly Omit<GiftSign, "x" | "y">[] => {
    const one = (font: number, tall: number, text: readonly string[]): Omit<GiftSign, "x" | "y"> => { const pic = tall - 4; return { lines: text, pic, font, h: tall, w: pic + 4 + (text.length === 0 ? 0 : 7 + Math.ceil(Math.max(...text.map(long)) * font)) }; }, two = halved(name);
    return small ? [one(11, 19, [name]), ...(two.length > 1 ? [one(11, 25, two)] : []), one(11, 23, []), one(11, 19, []), one(11, 16, [])] : [one(13, 25, [name]), ...(two.length > 1 ? [one(12.5, 28, two), one(11, 26, two)] : []), one(13, 28, []), one(13, 22, [])];
  };
  // Those with the least room first: the tall houses, then from the middle of the page.
  const order = [...of].filter(([id]) => lots.has(id));
  // First every name there is room for beside its house, then on its own roof, then the pictures alone, and at the last wherever there is room at all.
  // Regression (a player at a desk, 2026-12-27): of one house in seven the sign was a small picture and no word, and he could not make it out.
  for (const [alone, any, own] of [[false, false, false], [false, false, true], [true, false, false], [true, true, false]] as const) for (const [id, name] of order) {
    if (out.has(id)) continue;
    const b = houses.get(id)!, x0 = b.x + b.w / 2, man = l.snowman(id) === null ? 0 : 10 * u;
    let best: GiftSign | null = null, least = Infinity;
    sizes(name).forEach((s, n) => {
      if ((s.lines.length === 0) !== alone) return;
      const tries: (readonly [number, number, number])[] = [];
      for (let up = 0; up <= 4; up++) for (let dx = -8; dx <= 8; dx++) tries.push([x0 + dx * 7 * u - s.w / 2, b.y - 2 - s.h - up * 7 * u, Math.abs(dx) + up * 3]);
      for (let down = 0; down <= 6; down++) for (const gap of [3, 10, 18]) tries.push([b.x + b.w + man + gap * u, b.y + (down / 6) * (b.h - s.h), 14 + gap * 0.3 + down], [b.x - gap * u - s.w, b.y + (down / 6) * (b.h - s.h), 15 + gap * 0.3 + down]);
      for (let dx = -3; dx <= 3; dx++) tries.push([x0 + dx * 8 * u - s.w / 2, b.y + b.h + 18 * u + near + 3 * u, 22 + Math.abs(dx)]);
      if (own) for (let down = -2; down <= 3; down++) for (let dx = -8; dx <= 8; dx++) tries.push([x0 + dx * 6 * u - s.w / 2, b.y + down * b.h * 0.1, 30 + Math.abs(dx) + down + 2]);
      for (const [x, y, far] of tries) { const bad = far + n * 4; if (bad >= least) continue; const at = { x, y, w: s.w, h: s.h }; if (free(id, at, any, own)) { least = bad; best = { ...s, x, y }; } }
    });
    if (best !== null) out.set(id, best);
  }
  return out;
}
