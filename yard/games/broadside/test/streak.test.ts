// Tests passed in a row: what a player who streaks counts on.

import { expect, test } from "vitest";
import { profiles } from "../client/streak.ts";
import type { Difficulty } from "../../../packages/run/src/types.ts";

type P = typeof profiles.fresh;
const run = (p: P, difficulty: Difficulty, result: "won" | "lost" | "left"): P => {
  const on = profiles.started(p, { difficulty });
  return result === "left" ? on : profiles.afterRun(on, { difficulty }, result);
};
const all = (...runs: readonly (readonly [Difficulty, "won" | "lost" | "left"])[]): P => runs.reduce((p, r) => run(p, ...r), profiles.fresh);

test("a row grows with each win, ends with a loss, and the best one stays", () => {
  expect(all(["regular", "won"], ["regular", "won"]).rows.regular).toEqual({ now: 2, best: 2 });
  expect(all(["regular", "won"], ["regular", "won"], ["regular", "lost"], ["regular", "won"]).rows.regular).toEqual({ now: 1, best: 2 });
});

test("each difficulty has its own row", () => {
  expect(all(["regular", "won"], ["hard", "lost"], ["regular", "won"], ["hard", "won"]).rows).toEqual({ regular: { now: 2, best: 2 }, hard: { now: 1, best: 1 } });
});

test("a run given up for another ends the row of its own difficulty", () => {
  expect(all(["regular", "won"], ["hard", "won"], ["regular", "left"], ["hard", "won"]).rows).toEqual({ regular: { now: 0, best: 1 }, hard: { now: 2, best: 2 } });
});

test("a run a new version of the game can no longer open is not a run given up", () => {
  const left = all(["regular", "won"], ["regular", "left"]);
  expect(run(profiles.refused(left), "regular", "won").rows.regular).toEqual({ now: 2, best: 2 });
});

test("what an older build kept reads as no rows, and what this one keeps reads back as it was", () => {
  expect(profiles.parse({ runs: 9, won: 4 })).toEqual({ ...profiles.fresh, runs: 9, won: 4 });
  const p = all(["hard", "won"], ["hard", "left"]);
  expect(profiles.parse(JSON.parse(JSON.stringify(p)))).toEqual(p);
});
