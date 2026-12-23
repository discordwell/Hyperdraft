// Her open hold as a player sees it: how many boxes stand in each bay, where on her strip the piece of each part stands that joined her, and that nothing that is read lies on anything else.

import { expect, test } from "vitest";
import { bayOf, baysOf, besideOf, lowerOf, type Place, type Room, seatAt, standOf, standsIn } from "../look/bays.ts";
import { FLANK } from "../look/flank.ts";
import { machineOf } from "../look/pieces.ts";
import { BAYS, machinesOf } from "../rules/reckon.ts";

/** A body made up for a test, by what a place takes and how her back goes: her columns from the bow on, a rib to the left of each. */
const at = (x: number, y: number, wide: number, high: number): Room => ({ x, y, wide, high });
const RIBS = [1140, 910, 680, 450, 220];
const made = (across: number, back: number): ReturnType<typeof baysOf> => baysOf({ across, back: [[0, back], [1700, back]], roots: { above: RIBS.toReversed().map((x) => ({ x, y: back, wide: 40 })), below: [] }, columns: RIBS.map((x) => ({ high: at(x + 115, 70, 170, 120), low: at(x + 115, 240, 170, 120), wound: at(x, 155, 60, 50), belly: 420 })) });
/** One abreast and open at the top; two abreast under a closed back; and her as she is painted. */
const bays = made(1, 10), wide = made(2, -20), her = FLANK.bays!, first = (n: number): readonly number[] => Array.from({ length: n }, (_, i) => i);
const boxes = (n: number, on = bays, open = BAYS): readonly Place[] => { const at = standsIn(on, first(n), { open }); return first(n).map((rack) => at.get(rack)!); };
const pieces = (parts: number, on = bays): readonly Room[] => first(parts).map((n) => seatAt(on, n));
const inBay = <R extends Room>(all: readonly R[], on = bays): readonly (readonly R[])[] => on.at.map(({ storeys: [{ x, wide: w }] }) => all.filter((p) => Math.abs(p.x - x) < w / 2));
/** How much of the way along her and down lies between two things. */
const apart = (a: Room, b: Room): readonly [number, number] => [Math.abs(a.x - b.x) - (a.wide + b.wide) / 2, Math.abs(a.y - b.y) - (a.high + b.high) / 2];

test("each blow has its bay: nine containers stand two, two, one, two, two", () => {
  for (const [n, there] of [[9, [2, 2, 1, 2, 2]], [16, [4, 3, 3, 3, 3]], [24, [5, 5, 4, 5, 5]]] as const) expect(inBay(boxes(n)).map((q) => q.length)).toEqual(there);
});

test("the first two of a bay stand on her strip and the next two under it", () => {
  for (const on of [bays, wide, her]) for (const [i, all] of inBay(boxes(24, on), on).entries()) {
    const [low, high] = on.at[i]!.storeys, within = (p: Room, r: Room): boolean => Math.abs(p.x - r.x) + p.wide / 2 <= r.wide / 2 + 0.01 && Math.abs(p.y - r.y) + p.high / 2 <= r.high / 2 + 0.01;
    expect(all.slice(0, 4).map((p) => (within(p, low) ? "low" : within(p, high) ? "high" : "nowhere"))).toEqual(["high", "high", "low", "low"]);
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

test("the first arms stand on her upper ribs and hang over the bay beside, the next reach up from under her, and one more hand moves no arm off its rib", () => {
  for (const body of [bays, FLANK.bays!]) {
  const { above } = body.roots, below = lowerOf(body.roots), ribs = above.length, on = (many: number) => Array.from({ length: many }, (_, i) => standOf(body, i, many)!);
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
