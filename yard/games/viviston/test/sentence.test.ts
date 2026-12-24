// Sentence, a boss of act 3 (asked for so, 2026-12-24): seven turns of nothing, and on the eighth all the hull it has left falls on her, once.

import { expect, it } from "vitest";
import type { State } from "../fight/types.ts";
import { board, end, night, press } from "./board.ts";

/** What hangs over her now, all bays together. */
const over = (s: State): number => (s.foes[0]?.acts ?? []).reduce((n, a) => n + (a.t === "shot" ? (a.n ?? 0) : 0), 0);
const meet = (o: Partial<Parameters<typeof board>[0]> = {}): State => board({ hand: ["palm:1"], foes: ["sentence"], blood: 70, hits: 1.7, lights: 3, ...o });
const wait = (s: State, turns: number): State => Array.from({ length: turns }).reduce<State>((x) => end(x), s);
const worn = (s: State, hull: number): State => ({ ...s, foes: s.foes.map((f) => ({ ...f, hull })) });

it("does nothing for seven turns, and says from the first one on what falls on the eighth: its own hull, whatever the difficulty and the siege", () => {
  let s = meet();
  for (let turn = 1; turn <= 7; turn++) {
    expect([s.turn, s.blood, over(s), new Set(s.foes[0]!.acts.map((a) => a.in ?? 0))]).toEqual([turn, 70, s.foes[0]!.hull, new Set([8 - turn])]);
    s = end(s);
  }
  expect(s.foes[0]!.acts.map((a) => a.in ?? 0).every((x) => x === 0)).toBe(true);
  expect(end(s).over).toBe("lost");
});

it("whoever still stands after the blow has won, and what is held before a bay takes its part of it", () => {
  const s = end(worn(wait(meet({ crates: 1 }), 6), 60)), [a] = s.arms;
  expect([s.turn, over(s)]).toEqual([8, 60]);
  expect([night(s).over, night(s).blood]).toEqual(["won", 10]);
  expect([night(press(s, `grab:${a!.id}:c0`)).over, night(press(s, `grab:${a!.id}:c0`)).blood]).toEqual(["won", 17]);
});

it("whatever takes hull off it makes the blow smaller at once, and for each twelfth that is gone a block comes loose", () => {
  const s = meet({ hand: ["sling:9"], crates: 1, on: { a0: "c0" } }), { max } = s.foes[0]!, before = Math.floor((max * 11) / 12) + 2, hit = press(worn(s, before), "throw:c0:f1");
  expect(over(hit)).toBe(hit.foes[0]!.hull); expect(hit.foes[0]!.hull).toBeLessThan(before);
  expect(hit.things.filter((x) => x.kind === "wreck" && x.of === "sentence")).toHaveLength(1);
});
