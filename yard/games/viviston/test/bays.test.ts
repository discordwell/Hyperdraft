// Her open hold as a player sees it: which cubicle each container stands in, where on her strip the piece of each part stands that joined her, and that nothing that is read lies on anything else.

import { expect, test } from "vitest";
import { baysOf, besideOf, cradleAt, type Place, type Room, seatAt, standsAt } from "../look/bays.ts";
import { FLANK } from "../look/flank.ts";
import { machineOf } from "../look/pieces.ts";
import { footAt, palmOf } from "../look/stand.ts";
import { BAYS, cargoIn, cradlesOf, cubiclesOf, IN_BAY, nextOf } from "../rules/cubicles.ts";

/** A body made up for a test: her columns from the bow on, a rib to the left of each, two cubicles above and two below. */
const at = (x: number, y: number, wide: number, high: number): Room => ({ x, y, wide, high });
const RIBS = [1140, 910, 680, 450, 220];
const bays = baysOf({ crate: { wide: 78, high: 62 }, roots: { above: RIBS.toReversed().map((x) => ({ x, y: 10, wide: 40 })), below: [] }, columns: RIBS.map((x) => ({ high: at(x + 115, 70, 170, 120), low: at(x + 115, 240, 170, 120), wound: at(x, 155, 60, 50), belly: 420 })), cubicles: RIBS.toReversed().map((x) => [70, 240].flatMap((y) => [72, 158].map((dx) => at(x + dx, y, 82, 100)))) });
const her = FLANK.bays!, first = (n: number): readonly number[] => Array.from({ length: n }, (_, i) => i);
const boxes = (n: number, on = bays, racks = 16, parts = 0): readonly Place[] => cargoIn(racks, parts, n).slice(0, n).map((cubicle) => standsAt(on, cubicle));
const pieces = (parts: number, on = bays): readonly Room[] => first(parts).map((n) => seatAt(on, n));
const inBay = <R extends Room>(all: readonly R[], on = bays): readonly (readonly R[])[] => on.at.map(({ storeys: [{ x, wide: w }] }) => all.filter((p) => Math.abs(p.x - x) < w / 2));
/** How much of the way along her and down lies between two things. */
const apart = (a: Room, b: Room): readonly [number, number] => [Math.abs(a.x - b.x) - (a.wide + b.wide) / 2, Math.abs(a.y - b.y) - (a.high + b.high) / 2];

test("nine containers stand two, two, one, two, two, and sixteen fill every cubicle that is hers", () => {
  for (const [n, there] of [[9, [2, 2, 1, 2, 2]], [16, [4, 3, 3, 3, 3]]] as const) for (const on of [bays, her]) expect(inBay(boxes(n, on), on).map((q) => q.length)).toEqual(there);
});

// The page where she grows a hand lit the last free cubicle, and the part grew in at her tail (2026-12-23).
test("the cubicle a part is said to take is the one it takes", () => {
  for (const racks of [12, 16, 19]) for (const parts of first(racks)) expect(cubiclesOf(racks, parts + 1)[nextOf(racks, parts)!], `${parts} of ${racks}`).toEqual({ is: "part", part: parts });
});

test("a container stands on the floor of its cubicle and inside its walls, and in the cradle that is its own", () => {
  for (const on of [bays, her]) for (const parts of [0, 5, 12]) for (const n of cargoIn(24, parts, 24 - parts)) {
    const p = standsAt(on, n), room = on.cubicles[n] ?? cradleAt(on, n); expect(Math.abs(p.x - room.x) + p.wide / 2, `${n}`).toBeLessThanOrEqual(room.wide / 2);
    expect(p.y + p.high / 2, `${n}`).toBeLessThanOrEqual(room.y + room.high / 2 + 0.01); expect(p.y - p.high / 2, `${n}`).toBeGreaterThanOrEqual(room.y - room.high / 2 - 0.01);
  }
});

test("every container and every piece has a room of its own, clear of the others and of the foot of each rib, where her wounds open, on her as she is painted as on any other body", () => {
  const FEET = RIBS.map((x) => at(x, 155, 60, 50));
  for (const [on, feet] of [[bays, FEET], [her, FLANK.wounds]] as const) for (const parts of first(19)) {
    const racks = Math.max(16, parts), all: readonly Room[] = [...boxes(racks - parts, on, racks, parts), ...pieces(parts, on)];
    expect(all).toHaveLength(racks);
    all.forEach((a, i) => {
      for (const b of all.slice(i + 1)) expect(Math.max(...apart(a, b)), `${parts} parts: ${i}`).toBeGreaterThan(-0.01);
      for (const foot of feet) expect(Math.max(...apart(a, foot)), `${parts} parts: ${i} at a foot`).toBeGreaterThan(-0.01);
    });
  }
});

test("her strip fills from her tail to her head, three pieces beside each bay", () => {
  for (const on of [bays, her]) {
    const neck = on === her ? 0 : 1, all = pieces(15 + neck, on).map((p) => p.x); expect(all).toEqual(all.toSorted((a, b) => a - b));
    first(15).forEach((n) => { const bay = on.at[besideOf(n)!]!.storeys[0]; expect(Math.abs(all[n]! - bay.x), `${n}`).toBeLessThan(bay.wide / 2 + 20); });
    expect(besideOf(15)).toBeNull(); if (neck > 0) expect(all[15]!).toBeGreaterThan(on.at[0]!.storeys[0].x);
    // What finds no seat stands behind the first, on the stem of her tail.
    expect(seatAt(on, 15 + neck).x).toBeLessThan(all[0]!); expect(seatAt(on, 16 + neck).x).toBeLessThan(seatAt(on, 15 + neck).x);
  }
});

test("the only cubicle no container fits into is the one her belly cuts, and it is never hers", () => {
  const fits = her.cubicles.map((q) => q.wide >= her.box.wide && q.high >= her.box.high), cut = fits.flatMap((ok, n) => (ok ? [] : [n]));
  expect(cut).toEqual([(BAYS - 1) * IN_BAY + 2]);
  for (const racks of [12, 16, 19, 24]) expect(cubiclesOf(racks, 0)[cut[0]!]!.is).toBe("shut");
  expect(cradlesOf(24)).toBe(5);
});

test("a machine is of the people most of its pieces come from, and with as many of each of those who came last", () => {
  for (const [three, whose] of [[["frontDoor", "hug", "coatHooks"], "melk"], [["hug", "cork", "doorstop"], "own"], [["looseOne", "doorstop", "frontDoor"], "melk"], [["frontDoor", "hug", "looseOne"], "bitaxi"], [["niceGun", "frontDoor", "kettleLid"], "court"]] as const) expect(machineOf(three), three.join()).toBe(whose);
});

test("any number of arms leaves her evenly spread over her back, and no hand at rest lies on the next", () => {
  for (const many of [1, 3, 5, 6, 7, 9]) {
    const feet = Array.from({ length: many }, (_, i) => footAt(i, many)), steps = feet.slice(1).map((x, i) => x - feet[i]!);
    for (const step of steps) { expect(step).toBeCloseTo(steps[0]!); /* a hand is as wide as two of these over its knuckles */ expect(step).toBeGreaterThan(2 * palmOf(many)); }
    expect((feet[0]! + feet.at(-1)!) / 2).toBeCloseTo((footAt(0, 1)));
  }
});
