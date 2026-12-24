// The Muster, a boss of act 1 (asked for so, 2026-12-23): twelve small ships by threes, and each hits for as many as are loose.

import { expect, it } from "vitest";
import { GROUPS } from "../content/groups.ts";
import { start } from "../fight/engine.ts";
import type { State } from "../fight/types.ts";
import { end, K, press } from "./board.ts";

const meet = (hits = 1, lights = 40): State => start(K, {
  seed: 5, group: "muster", act: 1, rank: "boss", foes: GROUPS["muster"]!.foes, arrives: GROUPS["muster"]!.arrives!, deck: Array.from({ length: 12 }, (_, i) => ({ uid: `c${i}`, id: "palm", way: null })), people: [], places: ["plain", "plain", "plain", "plain", "plain"],
  blood: 999, max: 999, containers: 3, lights, city: 0, hits, begins: [], carry: {},
});
const waits = (s: State): readonly number[] => (s.comes ?? []).map((x) => x.slot);
const blows = (s: State): readonly (number | undefined)[] => s.foes.flatMap((f) => f.acts.map((a) => a.n));
const without = (s: State, n: number): State => ({ ...s, foes: s.foes.slice(n) });

it("three more come every turn, however many are left; where six are there the rest wait, and come first when there is room", () => {
  const one = meet(), two = end(one), full = end(two), room = end(without(full, 2)), rest = end(without(room, 6));
  expect([one.foes.length, two.foes.length, full.foes.length]).toEqual([3, 6, 6]);
  expect(waits(full)).toEqual([12, 13, 14, 15, 16, 17]); expect(waits(room)).toEqual([14, 15, 16, 17]); expect(waits(rest)).toEqual([]); expect(rest.foes).toHaveLength(4);
  expect(end(without(two, 6)).foes, "nobody is waited for").toHaveLength(3);
  expect(end({ ...rest, foes: [] }).over).toBe("won");
});

it("each hits for as many as are loose, and one that breaks or is caught makes all the others' blows smaller at once", () => {
  const s = meet(); expect(blows(s)).toEqual([3, 3, 3]); expect(new Set(s.foes.map((f) => f.acts[0]?.rib)).size, "each another bay").toBe(3);
  expect(blows(end(s))).toEqual([6, 6, 6, 6, 6, 6]); expect(blows(meet(1.3, 3)), "a count, whatever the difficulty and the siege").toEqual([3, 3, 3]);
  const [a, b] = s.arms.map((x) => x.id) as [string, string], strong = { ...s, arms: s.arms.map((x) => ({ ...x, grip: 9 })) } as State;
  const held = press(strong, `grab:${a}:f1`); expect(blows(held).slice(1)).toEqual([2, 2]);
  expect(blows(press(held, `grab:${b}:f2`)).slice(2)).toEqual([1]);
});
