// Her open hold as a player sees it: how many boxes stand in each bay, which one a hand can lift, and that nothing that is read lies on anything else.

import { expect, test } from "vitest";
import { type Place, seat, standsIn } from "../look/bays.ts";
import { FLANK } from "../look/flank.ts";
import { keys, step } from "../fight/engine.ts";
import { K, board } from "./board.ts";

const bays = FLANK.bays!, racks = (n: number): readonly number[] => Array.from({ length: n }, (_, i) => i);
const hold = (n: number): readonly Place[] => [...standsIn(bays, racks(n)).values()];
/** How many stand in each bay, from her bow on. */
const counts = (n: number): readonly number[] => FLANK.lanes.map(([x]) => hold(n).filter((p) => Math.abs(p.x - x) < p.wide / 2).length);
/** How much two things lie on one another, along her and down. */
const apart = (a: Place, b: Place): readonly [number, number] => [Math.abs(a.x - b.x) - (a.wide + b.wide) / 2, Math.abs(a.y - b.y) - (a.high + b.high) / 2];

test("each blow has its bay: nine containers stand two, two, one, two, two", () => {
  expect(counts(9)).toEqual([2, 2, 1, 2, 2]);
  expect(counts(16)).toEqual([4, 3, 3, 3, 3]);
  expect(counts(24)).toEqual([5, 5, 4, 5, 5]);
});

test("the box a hand can lift is the top one of its bay, whatever has been lifted before", () => {
  let s = board({ hand: ["palm", "palm", "palm", "palm"], foes: ["picket"], crates: 13 });
  for (const hand of ["a0", "a1", "a2", "a3"]) {
    const here = s.things.filter((q) => q.kind === "crate" && q.home !== null), all = racks(13), gone = new Set(all.filter((r) => !here.some((q) => q.id === `c${r}`))), at = standsIn(bays, all, gone);
    const tops = [0, 1, 2, 3, 4].map((bay) => here.filter((q) => seat(Number(q.id.slice(1))).bay === bay).sort((a, b) => at.get(Number(a.id.slice(1)))!.y - at.get(Number(b.id.slice(1)))!.y)[0]?.id).sort();
    expect(keys(K, s).filter((k) => k.startsWith(`grab:${hand}:c`) && here.some((q) => k.endsWith(`:${q.id}`))).map((k) => k.split(":")[2]).sort()).toEqual(tops);
    s = step(K, s, `grab:${hand}:${tops[1]}`).state;
  }
});

test("every box has a place of its own, clear of the others and of the wound at its rib, and between two bays an arm has room", () => {
  // Half as wide as the number of a wound is, on the smallest page.
  const NUMBER = 35;
  expect(hold(0)).toEqual([]);
  for (const n of [9, 16, 24, 30]) {
    const all = hold(n);
    expect(all).toHaveLength(n);
    all.forEach((a, i) => {
      for (const b of all.slice(i + 1)) { const [along, down] = apart(a, b); expect(Math.max(along, down), `${n}: ${i}`).toBeGreaterThanOrEqual(0); if (Math.abs(a.x - b.x) > 1) expect(along).toBeGreaterThan(20); }
      for (const [x, y] of FLANK.lanes) expect(Math.max(Math.abs(a.x - x) - a.wide / 2, Math.abs(a.y - y) - a.high / 2)).toBeGreaterThan(NUMBER);
    });
  }
});

test("a box that has been taken away leaves its gap at the top, and what is brought back stands on the others", () => {
  const nine = standsIn(bays, racks(9)), less = standsIn(bays, racks(9), new Set([5]));
  for (const r of [0, 1, 2, 3, 4, 6, 7, 8]) expect(less.get(r)).toEqual(nine.get(r));
  expect(less.get(5)).toEqual(nine.get(5));
  // The lower one is away as well: the one that comes back first stands on the floor.
  expect(standsIn(bays, racks(9), new Set([0])).get(5)).toEqual(nine.get(0));
});

test("three stand inside her and the others over her back, and each comes out of her where it can be lifted", () => {
  for (const [rack, p] of standsIn(bays, racks(30))) { expect(p.deck).toBe(seat(rack).up >= 3); expect(p.out.y).toBeLessThan(p.y); if (!p.deck) expect(p.out.y + p.high / 2).toBeLessThan(FLANK.hold.floor - 3 * p.high + 1); }
});
