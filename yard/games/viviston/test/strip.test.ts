// Her strip: what each part that joins her leaves on it, which of her bays become machines by it, and where the cargo stands then (asked for so, 2026-12-23).

import { expect, test } from "vitest";
import { lay, stacking } from "../fight/engine.ts";
import { BAYS, machinesOf } from "../rules/reckon.ts";
import { begin, hatchesOf, slides } from "../look/hatch.ts";
import { FLANK } from "../look/flank.ts";

/** What stands in each bay, from her bow on, as a fight begins. */
const stacks = (parts: number, racks: number): readonly number[] => {
  const s = lay({ seed: 1, group: "g", act: 1, rank: "fight", foes: [], deck: [], people: [], places: [], blood: 1, max: 1, containers: racks - parts, bays: BAYS - machinesOf(parts, racks), lights: 0, city: 0, hits: 1, begins: [], carry: {} });
  return Array.from({ length: BAYS }, (_, i) => s.things.filter((t) => t.home === i).length);
};

test("every third part makes a machine of the next bay from her tail, and what cargo she can still carry stands before it", () => {
  expect([0, 2, 3, 5, 6, 9, 12, 15, 16].map((n) => machinesOf(n, 16))).toEqual([0, 0, 1, 1, 2, 3, 4, 4, 5]);
  expect(stacks(0, 16)).toEqual([4, 3, 3, 3, 3]);
  expect(stacks(3, 16)).toEqual([4, 3, 3, 3, 0]);
  expect(stacks(9, 16)).toEqual([4, 3, 0, 0, 0]);
  expect(stacks(12, 16)).toEqual([4, 0, 0, 0, 0]);
});

test("whatever has joined her, no bay has more than one container over her back, and none stands in a machine", () => {
  for (const racks of [16, 18, 20]) for (let parts = 0; parts <= racks; parts++) {
    const all = stacks(parts, racks), open = BAYS - machinesOf(parts, racks);
    expect(Math.max(...all), `${parts} of ${racks}`).toBeLessThanOrEqual(5); expect(all.slice(Math.max(1, open)).every((n) => n === 0), `${parts} of ${racks}`).toBe(true);
  }
});

test("more racks never make a bay of a machine again", () => {
  for (let parts = 0; parts <= 11; parts++) expect(machinesOf(parts, 18), `${parts}`).toBe(machinesOf(parts, 16));
});

test("a fight that an older build saved stacks as it did", () => expect(stacking(undefined)).toEqual([0, 1, 3, 4, 2]));

test("a hatch is heard once as it begins to open and once as it begins to shut, and not while it slides or when it turns round half way", () => {
  const all = hatchesOf(FLANK.bays!), one = all[3]!, to = (open: boolean) => (h: (typeof all)[number]): number => (h === one && open ? 1 : 0), heard: string[] = [];
  const goes = (open: boolean, steps: number): void => { for (let i = 0; i < steps; i++) { const { opens, shuts } = begin(all, to(open)); if (opens > 0) heard.push(`opens ${opens}`); if (shuts > 0) heard.push(`shuts ${shuts}`); slides(all, to(open), 1 / 60); } };
  goes(true, 40); goes(false, 40);
  expect(heard).toEqual(["opens 1", "shuts 1"]);
  goes(true, 5); goes(false, 40);
  expect(heard).toEqual(["opens 1", "shuts 1", "opens 1"]);
});
