// The table of the two test players: a share is of ended runs, few runs say nothing, and a player that is called the one
// that knows is told of when it gets less far than the newcomer.

import { expect, test } from "vitest";
import type { Head } from "./heads.ts";
import { type Ran, tableOf } from "./heads-table.ts";

const said = { looks: "by looks", knows: "by worth" };
/** `n` runs of which `won` are won and `second` more are lost in act 2, the rest in act 1. */
const runs = (head: Head, n: number, won: number, second: number): readonly Ran[] => Array.from({ length: n }, (_, i) => ({ head, seed: i + 1, won: i < won, act: i < won ? 3 : i < won + second ? 2 : 1, why: null }));

test("each player beside its own aim", () => {
  const t = tableOf([...runs("looks", 50, 5, 30), ...runs("knows", 50, 20, 25), { head: "knows", seed: 51, won: false, act: 1, why: "go is refused" }], said);
  expect(t.slice(0, 3)).toEqual(["       runs  past act 1  past act 2  won", "looks    50         70%         10%  10%", "knows    50         90%         40%  40%"]);
  expect(t.filter((l) => /the aim is/.test(l)).map((l) => l.split(": ").at(-1))).toEqual(["in it", "in it"]);
  expect(t.at(-1)).toBe("1 runs did not end, the first by knows on seed 51: go is refused");
});

test("few runs say nothing, and one that knows less than a newcomer is named", () => {
  const t = tableOf([...runs("looks", 5, 1, 3), ...runs("knows", 40, 0, 10)], said);
  expect(t.find((l) => l.startsWith("looks ("))).toContain("too few runs to say");
  expect(t.find((l) => l.startsWith("knows ("))).toMatch(/under it$/);
  expect(t.at(-1)).toMatch(/does not know this game yet/);
  // Three of four beside fourteen of fifteen say nothing of the two.
  expect(tableOf([...runs("looks", 15, 0, 14), ...runs("knows", 4, 0, 3)], said).join()).not.toContain("does not know");
});
