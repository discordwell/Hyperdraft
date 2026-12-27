// Her hold is counted by its cubicles: one rack is one cubicle, full, empty, or taken by a part that has grown in (asked for so, 2026-12-23).

import { expect, test } from "vitest";
import { can, cubiclesIn, keys, lay, racksIn, step } from "../fight/engine.ts";
import { K, board, end, press, stowKey } from "./board.ts";
import { bayAt, cargoIn, cradlesOf, cubiclesOf, nextOf } from "../rules/cubicles.ts";

const count = (racks: number, parts: number, is: string): number => cubiclesOf(racks, parts).filter((c) => c.is === is).length;
const fight = (racks: number, parts: number, containers: number) => lay({ seed: 1, group: "g", act: 1, rank: "fight", foes: [], deck: [], people: [], places: [], blood: 1, max: 1, containers, cubicles: cargoIn(racks, parts, containers), lights: 0, hits: 1, begins: [], carry: {} });

test("whatever has joined her and whatever she has found, counting her cubicles gives her racks", () => {
  for (const racks of [12, 14, 16, 18, 20, 22, 24]) for (let parts = 0; parts <= racks; parts++) {
    const inside = Math.min(parts, racks - cradlesOf(racks));
    expect(count(racks, parts, "part"), `${parts} of ${racks}`).toBe(inside);
    expect(cargoIn(racks, parts, 0).length, `${parts} of ${racks}`).toBe(racks - parts);
    expect(count(racks, parts, "hers") + inside + cradlesOf(racks), `${parts} of ${racks}`).toBe(racks);
  }
});

// Reported 2026-12-23: the page where she grows a hand lit the last free cubicle, and the part grew in at her tail.
test("the cubicle a part is said to take is the one it takes", () => {
  for (const racks of [12, 16, 19]) for (let parts = 0; parts < racks; parts++) expect(cubiclesOf(racks, parts + 1)[nextOf(racks, parts)!], `${parts} of ${racks}`).toEqual({ is: "part", part: parts });
});

test("a part that joins moves the one container whose place it takes, and no other", () => {
  for (const racks of [16, 18, 20]) for (let containers = 0; containers <= racks; containers++) for (let parts = 0; parts < racks - containers; parts++) {
    const before = cargoIn(racks, parts, containers).slice(0, containers), after = cargoIn(racks, parts + 1, containers).slice(0, containers);
    expect(before.filter((n, i) => after[i] !== n).length, `${containers} on ${racks}, ${parts} parts`).toBeLessThanOrEqual(1);
    expect(new Set(after).size).toBe(containers);
  }
});

test("a find that opens cubicles moves none of her containers", () => {
  for (const racks of [16, 18, 20, 22]) for (let parts = 0; parts <= racks; parts++) for (let containers = 0; containers <= racks - parts; containers++)
    expect(cargoIn(racks + 2, parts, containers).slice(0, containers), `${containers} on ${racks}, ${parts} parts`).toEqual(cargoIn(racks, parts, containers).slice(0, containers));
});

test("as a fight begins each container stands in a cubicle of its own, at the bay it guards from", () => {
  for (const [racks, parts, containers] of [[16, 0, 9], [16, 7, 9], [18, 4, 14], [22, 0, 22]] as const) {
    const s = fight(racks, parts, containers), at = racksIn(s);
    expect(s.things.map((x) => at.get(x.id))).toEqual(cargoIn(racks, parts, containers).slice(0, containers));
    expect(s.things.map((x) => x.home)).toEqual(s.things.map((x) => bayAt(at.get(x.id)!)));
  }
});

test("a fight that an older build saved stands in the bays it had, one container to a cubicle", () => {
  const { cubicles: _, ...old } = fight(16, 0, 9), things = old.things.map(({ rack: __, ...x }, i) => ({ ...x, home: [0, 1, 2][i % 3]! })), s = { ...old, bays: 3, things }, at = racksIn(s);
  expect(cubiclesIn(s).length).toBe(12);
  expect(new Set(at.values()).size).toBe(9);
  expect(things.map((x) => bayAt(at.get(x.id)!))).toEqual(things.map((x) => x.home));
});

test("any container of a bay can be taken; its cubicle stays its own, and back it goes there", () => {
  const s = board({ hand: ["palm"], foes: [{ kind: "picket", acts: [] }], crates: 9 }), at = racksIn(s), bay = s.things.filter((x) => x.home === 0);
  expect(bay.length).toBe(2);
  // A player who only counts is told of one of them, a hand on the page of both.
  expect(bay.map((x) => keys(K, s).includes(`grab:a0:${x.id}`))).toEqual([false, true]);
  expect(bay.map((x) => keys(K, s, true).includes(`grab:a0:${x.id}`))).toEqual([true, true]);
  for (const x of bay) {
    expect(can(K, s, `grab:a0:${x.id}`)).toBe(true);
    const taken = step(K, s, `grab:a0:${x.id}`).state, others = racksIn(taken);
    expect(taken.things.find((y) => y.id === x.id)!.home).toBe(null);
    for (const y of s.things) if (y.id !== x.id) expect(others.get(y.id)).toBe(at.get(y.id));
    const later = end(taken), back = press(later, stowKey(later, x.id));
    expect(racksIn(back).get(x.id)).toBe(at.get(x.id));
  }
});
