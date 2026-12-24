// Sentence, a boss of act 3 (asked for so, 2026-12-24): on the fourth turn and on the eighth a fifth of the hull it has left falls on her, and with the second it breaks.

import { expect, it } from "vitest";
import type { State } from "../fight/types.ts";
import { board, end, night, press } from "./board.ts";

/** What hangs over her now, all bays together. */
const over = (s: State): number => (s.foes[0]?.acts ?? []).reduce((n, a) => n + (a.t === "shot" ? (a.n ?? 0) : 0), 0);
const fifth = (s: State): number => Math.ceil(s.foes[0]!.hull / 5), due = (s: State): readonly number[] => [...new Set(s.foes[0]!.acts.map((a) => a.in ?? 0))];
const meet = (o: Partial<Parameters<typeof board>[0]> = {}): State => board({ hand: ["palm:1"], foes: ["sentence"], blood: 300, hits: 1.7, lights: 3, ...o });
const wait = (s: State, turns: number): State => Array.from({ length: turns }).reduce<State>((x) => end(x), s);
const worn = (s: State, hull: number): State => ({ ...s, foes: s.foes.map((f) => ({ ...f, hull })) });

it("falls on the fourth turn and on the eighth, each time with a fifth of its hull whatever the siege, says so from the first turn on, and breaks with the second", () => {
  let s = meet();
  for (const left of [3, 2, 1, 0, 3, 2, 1, 0]) {
    expect([due(s), over(s)]).toEqual([[left], fifth(s)]);
    const next = left > 0 || s.turn === 4 ? end(s) : night(s);
    expect(s.blood - next.blood).toBe(left > 0 ? 0 : over(s)); s = next;
  }
  expect(s.over).toBe("won");
});

it("hands that are on it stay on it as it falls, and what is held before a bay takes its part of the blow", () => {
  const s = end(worn(wait(meet({ hand: ["palm:9", "palm:9"], crates: 1, on: { a0: "f1" } }), 2), 150)), free = end(s), held = end(press(s, "grab:a1:c0")), stops = Math.floor(fifth(free) / 5);
  expect(free.arms.map((a) => a.on)).toContain("f1");
  expect([s.blood - free.blood, s.blood - held.blood]).toEqual([fifth(free), fifth(free) - stops]); expect(stops).toBeGreaterThan(3);
});

it("whatever takes hull off it makes the blow smaller at once, and for each twelfth that is gone a block comes loose", () => {
  const s = meet({ hand: ["sling:9"], crates: 1, on: { a0: "c0" } }), { max } = s.foes[0]!, before = Math.floor((max * 11) / 12) + 2, was = worn(s, before), hit = press(was, "throw:c0:f1");
  expect(over(hit)).toBe(fifth(hit)); expect(over(hit)).toBeLessThan(fifth(was));
  expect(hit.things.filter((x) => x.kind === "wreck" && x.of === "sentence")).toHaveLength(1);
});
