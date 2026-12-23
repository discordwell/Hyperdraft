// Her open hold as a player sees it: how many boxes stand in each bay, which one a hand can lift, where on her strip the piece of each part stands that joined her, and that nothing that is read lies on anything else.

import { expect, test } from "vitest";
import { bayOf, baysOf, besideOf, type Place, type Room, rootOf, seatAt, standsIn, uprightAt } from "../look/bays.ts";
import { FLANK } from "../look/flank.ts";
import { machineOf } from "../look/pieces.ts";
import { keys, step } from "../fight/engine.ts";
import { BAYS, machinesOf } from "../rules/reckon.ts";
import { K, board } from "./board.ts";

/** A body made up for a test, by what a place takes and how her back goes: her columns from the bow on, a rib to the left of each. */
const at = (x: number, y: number, wide: number, high: number): Room => ({ x, y, wide, high });
const RIBS = [1140, 910, 680, 450, 220];
const made = (across: number, back: number): ReturnType<typeof baysOf> => baysOf({ across, back: [[0, back], [1700, back]], roots: { above: RIBS.toReversed().map((x) => ({ x, y: back, wide: 40 })), below: [] }, columns: RIBS.map((x) => ({ high: at(x + 115, 70, 170, 120), low: at(x + 115, 240, 170, 120), wound: at(x, 155, 60, 50), belly: 420 })) });
/** One abreast and open at the top; two abreast under a closed back; and her as she is painted. */
const bays = made(1, 10), wide = made(2, -20), her = FLANK.bays!, first = (n: number): readonly number[] => Array.from({ length: n }, (_, i) => i);
const boxes = (n: number, on = bays, open = BAYS): readonly Place[] => [...standsIn(on, first(n), { open }).values()];
const pieces = (parts: number, on = bays): readonly Room[] => first(parts).map((n) => seatAt(on, n));
const inBay = <R extends Room>(all: readonly R[], on = bays): readonly (readonly R[])[] => on.at.map(({ storeys: [{ x, wide: w }] }) => all.filter((p) => Math.abs(p.x - x) < w / 2));
/** How much of the way along her and down lies between two things. */
const apart = (a: Room, b: Room): readonly [number, number] => [Math.abs(a.x - b.x) - (a.wide + b.wide) / 2, Math.abs(a.y - b.y) - (a.high + b.high) / 2];

test("each blow has its bay: nine containers stand two, two, one, two, two", () => {
  for (const [n, there] of [[9, [2, 2, 1, 2, 2]], [16, [4, 3, 3, 3, 3]], [24, [5, 5, 4, 5, 5]]] as const) expect(inBay(boxes(n)).map((q) => q.length)).toEqual(there);
});

test("two of a bay stand under her strip and the next two on it", () => {
  for (const on of [bays, wide, her]) for (const [i, all] of inBay(boxes(24, on), on).entries()) {
    const [low, high] = on.at[i]!.storeys, within = (p: Room, r: Room): boolean => Math.abs(p.x - r.x) + p.wide / 2 <= r.wide / 2 + 0.01 && Math.abs(p.y - r.y) + p.high / 2 <= r.high / 2 + 0.01;
    expect(all.slice(0, 4).map((p) => (within(p, low) ? "low" : within(p, high) ? "high" : "nowhere"))).toEqual(["low", "low", "high", "high"]);
  }
});

test("the box a hand can lift is the top one of its bay, whatever has been lifted before", () => {
  let s = board({ hand: ["palm", "palm", "palm", "palm"], foes: ["picket"], crates: 13 });
  for (const hand of ["a0", "a1", "a2", "a3"]) {
    const here = s.things.flatMap((q) => (q.kind === "crate" && q.home !== null ? [Number(q.id.slice(1))] : [])), at = standsIn(bays, first(13), { gone: new Set(first(13).filter((r) => !here.includes(r))) });
    const tops = bays.at.flatMap((_, bay) => here.filter((r) => bayOf(r) === bay).sort((a, b) => at.get(a)!.y - at.get(b)!.y).slice(0, 1)).map((r) => `c${r}`).sort();
    expect(keys(K, s).filter((k) => k.startsWith(`grab:${hand}:c`) && here.includes(Number(k.split(":")[2]!.slice(1)))).map((k) => k.split(":")[2]).sort()).toEqual(tops);
    s = step(K, s, `grab:${hand}:${tops[1]}`).state;
  }
});

test("every box and every piece has a room of its own, clear of the others and of the foot of each rib, where her wounds open, on her as she is painted as on any other body", () => {
  const FEET = RIBS.map((x) => at(x, 155, 60, 50));
  for (const [on, feet] of [[bays, FEET], [wide, FEET], [her, FLANK.wounds]] as const) for (const parts of first(19)) {
    const racks = Math.max(16, parts), all: readonly Room[] = [...boxes(racks - parts, on, BAYS - machinesOf(parts, racks)), ...pieces(parts, on)];
    expect(all).toHaveLength(racks);
    all.forEach((a, i) => {
      for (const b of all.slice(i + 1)) expect(Math.max(...apart(a, b)), `${parts} parts: ${i}`).toBeGreaterThan(-0.01);
      for (const foot of feet) expect(Math.max(...apart(a, foot)), `${parts} parts: ${i} at a foot`).toBeGreaterThan(-0.01);
    });
  }
});

test("her strip fills from her tail to her head, three pieces beside each bay, and where three stand no cargo does", () => {
  for (const on of [bays, wide, her]) {
    const all = pieces(16, on).map((p) => p.x); expect(all).toEqual(all.toSorted((a, b) => a - b));
    first(15).forEach((n) => { const bay = on.at[besideOf(n)!]!.storeys[0]; expect(Math.abs(all[n]! - bay.x), `${n}`).toBeLessThan(bay.wide / 2 + 20); });
    expect(besideOf(15)).toBeNull(); expect(all[15]!).toBeGreaterThan(on.at[0]!.storeys[0].x);
    // What finds no seat stands behind the first, on the stem of her tail.
    expect(seatAt(on, 16).x).toBeLessThan(all[0]!); expect(seatAt(on, 17).x).toBeLessThan(seatAt(on, 16).x);
    for (const parts of [3, 6, 9, 12]) { const cargo = inBay(boxes(16 - parts, on, BAYS - machinesOf(parts, 16)), on); for (let n = 0; n < parts; n += 3) expect(cargo[besideOf(n)!]).toEqual([]); }
  }
});

test("a machine is of the people most of its pieces come from, and with as many of each of those who came last", () => {
  for (const [three, whose] of [[["frontDoor", "hug", "coatHooks"], "melk"], [["hug", "cork", "doorstop"], "own"], [["looseOne", "doorstop", "frontDoor"], "melk"], [["frontDoor", "hug", "looseOne"], "bitaxi"], [["niceGun", "frontDoor", "kettleLid"], "court"]] as const) expect(machineOf(three), three.join()).toBe(whose);
});

test("a box that has been taken away leaves its gap at the top, and what is brought back stands on the others", () => {
  const nine = standsIn(bays, first(9)), less = standsIn(bays, first(9), { gone: new Set([5]) });
  for (const r of first(9)) expect(less.get(r)).toEqual(nine.get(r));
  // The lower one is away as well: the one that comes back first stands on the floor.
  expect(standsIn(bays, first(9), { gone: new Set([0]) }).get(5)).toEqual(nine.get(0));
});

test("what finds no room in a bay under a closed back stands on that", () => {
  const stood = inBay(boxes(50, wide), wide)[2]!, over = stood.filter((p) => p.deck); expect(over.length).toBeGreaterThan(0);
  expect(over[0]!.y + over[0]!.high / 2).toBe(-20); expect(stood.slice(0, -over.length).some((p) => p.deck)).toBe(false);
});

test("every arm stands on a rib and never over an open bay; as many as there are ribs have one each, and one more hand moves none of the others", () => {
  for (const on of [bays, her]) for (let many = 1; many <= 2 * on.roots.above.length; many++) {
    const tops = on.roots.above.map((u) => u.x);
    const at = Array.from({ length: many }, (_, i) => rootOf(on, i, many)!), whose = at.map((p) => uprightAt(on, p.x).x);
    for (const p of at) expect(Math.min(...tops.map((x) => Math.abs(x - p.x)))).toBeLessThan(23);
    expect(at.map((p) => p.x)).toEqual(at.map((p) => p.x).toSorted((a, b) => a - b)); expect(new Set(at.map((p) => p.x)).size).toBe(many);
    expect(Math.max(...tops.map((x) => whose.filter((w) => Math.abs(w - x) < 23).length))).toBe(Math.ceil(many / tops.length));
  }
  // A hand that springs up in the middle of a turn takes the next rib, and where none is left she is told so.
  for (const many of [1, 3]) { const next = rootOf(bays, many, many)!; expect(next.x).toBeGreaterThan(rootOf(bays, many - 1, many)!.x); }
  expect(rootOf(bays, 5, 5)).toBeNull();
});
