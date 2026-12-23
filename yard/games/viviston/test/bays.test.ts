// Her open hold as a player sees it: how many boxes stand in each bay, which one a hand can lift, where the parts stand that joined her, and that nothing that is read lies on anything else.

import { expect, test } from "vitest";
import { bayOf, baysOf, type Place, type Room, roomIn, standOf, standsIn } from "../look/bays.ts";
import { FLANK } from "../look/flank.ts";
import { keys, step } from "../fight/engine.ts";
import { K, board } from "./board.ts";

/** A body made up for a test, by what a place takes and how her back goes: her columns from the bow on, as far apart as they are on her. */
const at = (x: number, y: number, wide: number, high: number): Room => ({ x, y, wide, high });
const made = (across: number, back: number): ReturnType<typeof baysOf> => baysOf({ across, back: [[0, back], [1700, back]], roots: { above: [180, 420, 670, 910, 1140, 1370].map((x) => ({ x, y: back, wide: 100 })), below: [420, 670, 910, 1140, 1330].map((x) => ({ x, y: 420, wide: 60 })) }, columns: [1255, 1025, 790, 545, 300].map((x) => ({ high: at(x, 70, 170, 120), low: at(x, 240, 170, 120), wound: at(x, 155, 170, 50), belly: 420 })) });
/** One abreast and open at the top; two abreast under a closed back. */
const bays = made(1, 10), wide = made(2, -20), first = (n: number): readonly number[] => Array.from({ length: n }, (_, i) => i);
const boxes = (n: number, parts = 0, on = bays): readonly Place[] => [...standsIn(on, first(n), { berths: first(parts) }).values()];
const grown = (parts: number, on = bays): readonly Room[] => first(parts).map((b) => roomIn(on, b, first(parts)));
const inBay = <R extends Room>(all: readonly R[], on = bays): readonly (readonly R[])[] => on.at.map(({ storeys: [{ x }] }) => all.filter((p) => Math.abs(p.x - x) < 100));
/** How much of the way along her and down lies between two things. */
const apart = (a: Room, b: Room): readonly [number, number] => [Math.abs(a.x - b.x) - (a.wide + b.wide) / 2, Math.abs(a.y - b.y) - (a.high + b.high) / 2];

test("each blow has its bay: nine containers stand two, two, one, two, two", () => {
  for (const [n, there] of [[9, [2, 2, 1, 2, 2]], [16, [4, 3, 3, 3, 3]], [24, [5, 5, 4, 5, 5]]] as const) expect(inBay(boxes(n)).map((q) => q.length)).toEqual(there);
});

test("two stand below, two on the level rib, and only the fifth over her back", () => {
  for (const all of inBay(boxes(24))) {
    const [a, b, c, d, e] = all;
    expect(all.map((p) => p.deck)).toEqual([false, false, false, false, true].slice(0, all.length));
    // The level rib is between the second and the third.
    expect(apart(b!, c!)[1]).toBeGreaterThan(10); for (const [low, high] of [[a, b], [c, d], [d, e]]) if (high !== undefined) expect(Math.abs(apart(low!, high)[1])).toBeLessThan(1);
  }
});

test("the box a hand can lift is the top one of its bay, whatever has been lifted before", () => {
  let s = board({ hand: ["palm", "palm", "palm", "palm"], foes: ["picket"], crates: 13 });
  for (const hand of ["a0", "a1", "a2", "a3"]) {
    const here = s.things.flatMap((q) => (q.kind === "crate" && q.home !== null ? [Number(q.id.slice(1))] : [])), at = standsIn(bays, first(13), { gone: new Set(first(13).filter((r) => !here.includes(r))), berths: [0, 1] });
    const tops = bays.at.flatMap((_, bay) => here.filter((r) => bayOf(r) === bay).sort((a, b) => at.get(a)!.y - at.get(b)!.y).slice(0, 1)).map((r) => `c${r}`).sort();
    expect(keys(K, s).filter((k) => k.startsWith(`grab:${hand}:c`) && here.includes(Number(k.split(":")[2]!.slice(1)))).map((k) => k.split(":")[2]).sort()).toEqual(tops);
    s = step(K, s, `grab:${hand}:${tops[1]}`).state;
  }
});

test("every box and every part has a room of its own between the uprights, clear of the others and of the wound at its rib, on her as she is painted as on any other body", () => {
  // Half as wide as the number of a wound is, on the smallest page: it stands free on her flank, or on a strip of her backbone that no box reaches.
  const NUMBER = 41;
  expect(boxes(0)).toEqual([]);
  for (const [on, wounds] of [[bays, null], [wide, null], [FLANK.bays!, FLANK.wounds]] as const) for (const [n, parts] of [[9, 0], [16, 0], [24, 0], [9, 7], [4, 12], [0, 16]] as const) {
    const all: readonly Room[] = [...boxes(n, parts, on), ...grown(parts, on)];
    expect(all).toHaveLength(n + parts);
    all.forEach((a, i) => {
      for (const b of all.slice(i + 1)) expect(Math.max(...apart(a, b)), `${n} and ${parts}: ${i}`).toBeGreaterThan(-0.01);
      for (const w of wounds ?? []) expect(Math.max(Math.abs(a.x - w.x) - a.wide / 2, Math.abs(a.y - w.y) - a.high / 2)).toBeGreaterThanOrEqual(Math.min(NUMBER, w.high / 2 - 1));
      // An arm grows out of an upright, and no box stands before its root.
      for (const { x } of on.roots.above) expect(Math.abs(a.x - x)).toBeGreaterThan(a.wide / 2);
    });
  }
});

test("parts take the lower storeys first, from the middle out, and up to ten of them leave no stack more than two over her back", () => {
  const where = (parts: number): readonly number[] => inBay(grown(parts)).map((q) => q.length);
  expect([1, 2, 3, 4, 5].map((n) => where(n))).toEqual([[0, 0, 1, 0, 0], [1, 0, 1, 0, 0], [1, 0, 1, 0, 1], [1, 1, 1, 0, 1], [1, 1, 1, 1, 1]]);
  for (let parts = 0; parts <= 10; parts++) {
    for (const p of grown(parts)) expect(p.wide).toBeGreaterThan(150);
    for (const all of inBay(boxes(16 - parts, parts))) expect(all.filter((p) => p.deck).length, `${parts}`).toBeLessThanOrEqual(2);
  }
  // The eleventh shares the storey of the first, side by side, and nobody else moves for it.
  const ten = grown(10), more = grown(11); expect(more.slice(1, 10)).toEqual(ten.slice(1)); expect(more[0]!.wide).toBe(ten[0]!.wide / 2); expect(more[10]!.y).toBe(more[0]!.y);
});

test("a box that has been taken away leaves its gap at the top, and what is brought back stands on the others", () => {
  const nine = standsIn(bays, first(9)), less = standsIn(bays, first(9), { gone: new Set([5]) });
  for (const r of first(9)) expect(less.get(r)).toEqual(nine.get(r));
  // The lower one is away as well: the one that comes back first stands on the floor.
  expect(standsIn(bays, first(9), { gone: new Set([0]) }).get(5)).toEqual(nine.get(0));
});

test("where two stand abreast under a closed back a stack fills the lower place, then the upper, and then stands on her back", () => {
  const stood = inBay(boxes(50, 0, wide), wide)[2]!, [low, high] = wide.at[2]!.storeys, within = (p: Room, r: Room): boolean => Math.abs(p.x - r.x) + p.wide / 2 <= r.wide / 2 + 0.01 && Math.abs(p.y - r.y) + p.high / 2 <= r.high / 2 + 0.01;
  expect(stood.map((p) => (within(p, low) ? "low" : within(p, high) ? "high" : p.deck ? "back" : "nowhere"))).toEqual([...first(4).map(() => "low"), ...first(4).map(() => "high"), ...stood.slice(8).map(() => "back")]);
  expect(stood.length).toBeGreaterThan(8); expect(stood[8]!.y + stood[8]!.high / 2).toBe(-20);
});

test("the first arms stand on her upper ribs and hang over the bay beside, the next reach up from under her, and one more hand moves no arm off its rib", () => {
  for (const body of [bays, FLANK.bays!]) {
  const { above, below } = body.roots, ribs = above.length, on = (many: number) => Array.from({ length: many }, (_, i) => standOf(body, i, many)!);
  for (let many = 1; many <= 2 * ribs + below.length; many++) {
    const at = on(many); expect(new Set(at.map((p) => `${p.x} ${p.y}`)).size).toBe(many); expect(at.map((p) => p.below)).toEqual(at.map((_, i) => i >= ribs && i < ribs + below.length));
    for (const p of at) { expect((p.below ? below : above).some((q) => q.y === p.y && Math.abs(q.x - p.x) <= 14)).toBe(true); expect(above.every((q) => Math.abs(q.x - p.hangs) > 40)).toBe(true); }
    const hands = (under: boolean): number[] => at.filter((p) => p.below === under).map((p) => p.hangs).sort((a, b) => a - b); for (const all of [hands(false), hands(true)]) all.slice(1).forEach((x, i) => expect(x - all[i]!).toBeGreaterThan(70));
    if (many > ribs) expect(at.slice(0, -1).map((p) => [p.x, p.y])).toEqual(on(many - 1).map((p) => [p.x, p.y]));
  }
  // From her stern to her bow, as the keys that pick them go.
  expect(on(ribs).map((p) => p.x)).toEqual(above.map((p) => p.x));
  // A hand that springs up in the middle of a turn has a rib too.
  for (let many = 1; many < ribs; many++) expect(on(many).map((p) => p.x)).not.toContain(standOf(body, many, many)!.x);
  }
});
