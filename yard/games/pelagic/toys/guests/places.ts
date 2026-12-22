// Where her followers stand when some carry guests, which makes one half as tall again and its numbers two lines: each
// of her six has a place of its own behind Maren, there while it is away; and those that strike stand clear of one another
// with all they carry. This is the hardest thing on a phone, where the numbers are wide. In the stage's units. Pure.

import type { Measure, Pt } from "../../client/board/measure.ts";
import { clamp, inZone, lerp, letter } from "../../client/board/measure.ts";
import { plateH } from "../../client/board/pins.ts";
import type { Size } from "../../client/board/size.ts";
import { sizeOf } from "../../client/board/size.ts";
import type { Spots } from "../../client/board/stand.ts";
import { cardDef } from "../base/cards.ts";
import type { Fish } from "../base/fight.ts";
import { FLOOR } from "../base/fight.ts";
import { isGuest } from "./cards.ts";
import { guestSize } from "./riders.ts";
import type { GuestFight } from "./rule.ts";
import { givenOf, guestsOf } from "./rule.ts";
import { seatOf } from "./saddle.ts";

// ---- the water, laid for them ----------------------------------------------------------------------------------------

/** One of her two columns: as wide as the widest line of numbers. */
const column = (m: Measure): number => (m.phone ? 170 : 138);
const TOP = 14;
/** Her water with room behind Maren for six that carry two each: she stands further out, and the zone begins past them. */
export function lays(m: Measure): Measure {
  const wide = 2 * column(m);
  const life = Math.max(320 * m.k, letter(m, 27, 15) * 9.4) / 2 / m.k;
  const l = wide + 10;
  const r = Math.min(l + (m.phone ? 744 : 614), m.front - 200);
  const foot = m.H - 4;
  return {
    ...m,
    maren: { x: wide + 134, y: m.maren.y }, marenBar: { x: wide + 8 + life, y: m.marenBar.y },
    zone: { ...m.zone, l, r, cx: (l + r) / 2 }, meet: lerp(r, m.hunter.x - 190, 0.6),
    food: { x: Math.max(m.food.x, wide + (m.phone ? 390 : 408)), y: m.food.y - (m.phone ? 14 : 0) },
    bed: { ...m.bed, l: wide },
    wait: { x: wide / 2, y: (TOP + foot) / 2, rx: wide / 2 - 3, ry: (foot - TOP) / 2 },
  };
}
/** Whether a follower held there is back with the others that wait. */
export const atHome = (p: Pt, m: Measure): boolean => p.x < m.wait.x + m.wait.rx;

// ---- how much room one takes -----------------------------------------------------------------------------------------

/** How big one that waits is drawn (client/board/scene.ts `direct`). */
const WAITS = 0.88;

/** How big a follower is drawn: as the game has it, and a guest that swims by itself is the small animal it is. */
export function ownSize(x: Pick<Fish, "art" | "key">): Size {
  const { w, h } = sizeOf(x.art, "fish");
  const k = isGuest(x.key) ? 0.76 : 1;
  return { w: w * k, h: h * k };
}
/** How far the highest of its guests stands over a back. */
export const tallest = (f: GuestFight, id: number, m: Measure): number => Math.max(0, ...guestsOf(f, id).map((g) => guestSize(cardDef(g.key).art, m).h));
/** How far it reaches behind its middle, its tail or that of a guest that sits over it. */
function behind(f: GuestFight, x: Fish, m: Measure): number {
  const { w } = ownSize(x);
  const on = guestsOf(f, x.id);
  return Math.max(w / 2, ...on.map((g, i) => guestSize(cardDef(g.key).art, m).w / 2 - seatOf(x.art, i, on.length).x * w));
}

/** What one takes over its middle, and under it with its numbers. */
export type Cell = { readonly up: number; readonly down: number };
export function cell(f: GuestFight, x: Fish, m: Measure, s = 1): Cell {
  const own = ownSize(x);
  const plate = plateH(m);
  return { up: own.h * 0.5 * s + tallest(f, x.id, m) * 0.7, down: own.h * 0.5 * s + plate * 0.86 + (givenOf(f, x).length > 0 ? plate * 0.84 : 0) };
}

// ---- her six places --------------------------------------------------------------------------------------------------

/** Column and row of each, in the order they are taken: there and back, so that each is beside the next. */
const SIX: readonly (readonly [0 | 1, 0 | 1 | 2])[] = [[0, 0], [1, 0], [1, 1], [0, 1], [0, 2], [1, 2]];
/** Whose each place is, by the follower: kept for as long as it is hers, wherever it is sent. */
export type Six = Map<number, number>;

/** Gives whoever has none the first that is free. One more than six has none. */
export function take(six: Six, fish: readonly Fish[]): Six {
  for (const id of [...six.keys()]) if (!fish.some((x) => x.id === id)) six.delete(id);
  for (const x of fish) if (!six.has(x.id)) {
    const taken = new Set(six.values());
    const free = SIX.findIndex((_, i) => !taken.has(i));
    if (free >= 0) six.set(x.id, free);
  }
  return six;
}

/** Where the six are: each column shares its height by what stands in it. `wide`: how wide one's numbers are. */
export function sixAt(f: GuestFight, six: Six, m: Measure, wide: (id: number) => number = () => 0): readonly Pt[] {
  const who = new Map([...six].map(([id, i]) => [i, f.fish.find((x) => x.id === id)]));
  const out = new Array<Pt>(FLOOR);
  const top = TOP + 48;
  const foot = m.H - 5;
  const col = column(m);
  // One too long for its column stands further in, and the other column makes way for it.
  let over = 0;
  for (const c of [0, 1] as const) {
    const all = SIX.flatMap(([q, row], i) => (q === c ? [{ i, row, x: who.get(i) }] : [])).sort((a, b) => a.row - b.row);
    const cells = all.map(({ x }) => (x === undefined ? { up: 46, down: 72 } : cell(f, x, m, WAITS)));
    const air = (foot - top - cells.reduce((n, q) => n + q.up + q.down, 0)) / all.length;
    let y = top;
    all.forEach(({ i, x }, j) => {
      const q = cells[j]!;
      const half = x === undefined ? 0 : wide(x.id) / 2 + 5;
      const mid = c === 0 ? Math.max(col / 2, half, x === undefined ? 0 : behind(f, x, m) * WAITS + 5) : Math.min(col * 1.5 + over, 2 * col + 24 - half);
      if (c === 0) over = Math.max(over, mid - col / 2);
      out[i] = { x: mid, y: y + air / 2 + q.up };
      y += q.up + q.down + air;
    });
  }
  return out;
}
/** Where one that makes room waits to sink: beside the heap. */
export const edgeAt = (m: Measure, i = 0): Pt => ({ x: m.food.x - 150 - i * 74, y: m.y(604) });

// ---- those that strike -----------------------------------------------------------------------------------------------

/** One that strikes and all it carries: its middle where it was let go, and what it takes round it. `firm`: how much it keeps to that. */
export type Striker = Cell & { readonly id: number; readonly w: number; readonly at: Pt; readonly firm: number; /** A kin has hold of it. */ readonly caught: boolean };

export function strikerOf(f: GuestFight, x: Fish, i: number, n: number, spots: Spots, m: Measure, wide: number, caught: boolean): Striker {
  const spot = spots.get(x.id) ?? { x: 0.34 + 0.4 * ((i * 0.618) % 1), y: (i + 0.5) / n, at: 0 };
  const newest = Math.max(0, ...[...spots.values()].map((q) => q.at));
  return { ...cell(f, x, m), id: x.id, w: Math.max(ownSize(x).w, wide) + 8, at: inZone(m, spot), firm: spot.at > 0 && spot.at === newest ? 3 : 1, caught };
}

type Laid = { at: number; readonly a: number; readonly b: number; readonly firm: number };
/** Moves things in a row apart, in the order they are, each `a` before its middle and `b` after it, between two ends. */
function apart(row: readonly Laid[], lo: number, hi: number): void {
  const all = row.reduce((n, q) => n + q.a + q.b, 0);
  if (all > hi - lo) {
    const gap = row.length < 2 ? 0 : (hi - lo - all) / (row.length - 1);
    let x = lo;
    for (const q of row) {
      q.at = x + q.a;
      x += q.a + q.b + gap;
    }
    return;
  }
  for (let pass = 0; pass < 40; pass++) {
    for (const q of row) q.at = clamp(q.at, lo + q.a, hi - q.b);
    for (let i = 1; i < row.length; i++) {
      const [p, q] = [row[i - 1]!, row[i]!];
      const d = p.b + q.a - (q.at - p.at);
      if (d <= 0) continue;
      const u = q.firm / (p.firm + q.firm);
      p.at -= d * u;
      q.at += d * (1 - u);
    }
  }
}

/**
 * Where the attackers stand: where they were let go, but for what they must move so that nothing one carries or says is
 * over another. They stand beside one another, or two deep where both are low, whichever moves them least; one that a kin
 * has hold of is pulled to the front, so that the line on it crosses nobody.
 */
export function strikersAt(pack: readonly Striker[], m: Measure): ReadonlyMap<number, Pt> {
  const [l, r, t, b] = [m.zone.l + 2, m.zone.r + 16, m.zone.t - 8, m.zone.b + 16];
  const line = [...pack].sort((p, q) => Number(p.caught) - Number(q.caught) || p.at.x - q.at.x || p.id - q.id);
  let best: { readonly cost: number; readonly at: ReadonlyMap<number, Pt> } | null = null;
  for (let cut = 0; cut < 2 ** Math.max(0, line.length - 1); cut++) {
    const groups: Striker[][] = [];
    line.forEach((q, i) => (i > 0 && (cut & (1 << (i - 1))) === 0 ? groups.at(-1)!.push(q) : groups.push([q])));
    const cols = groups.map((g): Laid => ({ at: g.reduce((n, q) => n + q.at.x * q.firm, 0) / g.reduce((n, q) => n + q.firm, 0), a: Math.max(...g.map((q) => q.w)) / 2 + 3, b: Math.max(...g.map((q) => q.w)) / 2 + 3, firm: Math.max(...g.map((q) => q.firm)) }));
    let cost = 9 * Math.max(0, cols.reduce((n, q) => n + q.a + q.b, 0) - (r - l));
    apart(cols, l, r);
    const at = new Map<number, Pt>();
    groups.forEach((g, i) => {
      const rows = [...g].sort((p, q) => p.at.y - q.at.y || p.id - q.id).map((q) => ({ q, at: q.at.y, a: q.up + 3, b: q.down + 3, firm: q.firm }));
      cost += 9 * Math.max(0, rows.reduce((n, x) => n + x.a + x.b, 0) - (b - t));
      apart(rows, t, b);
      for (const x of rows) {
        at.set(x.q.id, { x: cols[i]!.at, y: x.at });
        cost += x.q.firm * Math.hypot(cols[i]!.at - x.q.at.x, x.at - x.q.at.y);
      }
    });
    if (best === null || cost < best.cost - 0.01) best = { cost, at };
  }
  return best?.at ?? new Map();
}
/** Those that eat, each side of the heap: where the water has them (client/board/stand.ts `atTable`), but whole in it and clear of one another. */
export function tableAt(eats: readonly (Pt & { readonly id: number; readonly w: number; readonly down: number })[], m: Measure): ReadonlyMap<number, Pt> {
  const out = new Map<number, Pt>();
  for (const right of [false, true]) {
    const row = eats.filter((q) => q.x > m.food.x === right).map((q): Laid & { readonly id: number; readonly y: number } => ({ id: q.id, y: Math.min(q.y, m.H - q.down - 4), at: q.x, a: q.w / 2, b: q.w / 2, firm: 1 })).sort((p, q) => p.at - q.at);
    const clear = m.phone ? 74 : 60;
    if (right) apart(row, m.food.x + clear, m.food.x + clear + 640);
    else apart(row, m.wait.x + m.wait.rx, m.food.x - clear);
    for (const q of row) out.set(q.id, { x: q.at, y: q.y });
  }
  return out;
}
/** The rows of the kin that hold some of them, each by its catch, and none on another. */
export function rowsBy(want: readonly Pt[], m: Measure): readonly number[] {
  const rows = want.map((q, i): Laid & { readonly i: number } => ({ i, at: q.y, a: 26, b: 26, firm: 1 })).sort((p, q) => p.at - q.at);
  apart(rows, m.zone.t, m.zone.b + 40);
  return rows.sort((p, q) => p.i - q.i).map((q) => q.at);
}
