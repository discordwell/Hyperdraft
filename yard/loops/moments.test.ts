// A moment of a run is found by the words a person says for it, on a small game with rules of its own.

import { expect, test } from "vitest";
import type { Heads } from "./heads.ts";
import { Runs, momentNamed } from "./moments.ts";
import type { E } from "./own-player.ts";

/** Three acts: a chart, a fight of two turns, a boss of three. A hero with seed 1 dies at act 2's boss. */
const ROAD = [1, 2, 3].flatMap((act) => [
  { act, place: { at: "chart" } },
  ...[1, 2].map((turn) => ({ act, place: { at: "fight", rank: "usual", group: "gulls", fight: { turn } } })),
  ...[1, 2, 3].map((turn) => ({ act, place: { at: "fight", rank: "boss", group: `whale${act}`, fight: { turn } } })),
]);
const engine = {
  profiles: { fresh: null },
  newRun: ({ seed }: { seed: number }) => ({ ...ROAD[0]!, seed, i: 0 }),
  step: (s: { seed: number; i: number }) => ({ ok: true, state: { ...(ROAD[s.i + 1] ?? ROAD.at(-1)!), seed: s.seed, i: s.i + 1 }, log: s.seed === 1 && s.i === 10 ? "lost" : s.i + 1 === ROAD.length ? "won" : null }),
  ended: (log: unknown) => log,
} as unknown as E;
const heads = { quick: () => () => ["on"] } as unknown as Heads;

test("the first moment that has all the words, the last of them, one by its number", () => {
  const runs = new Runs(engine, heads, null);
  const first = runs.run(1);
  expect([first.end, first.moments.at(-1)?.name]).toEqual(["lost", "act 2 the end, lost"]);
  const named = (words: string) => momentNamed(first.moments, words)?.name ?? null;
  expect(named("boss turn 2")).toBe("act 1 fight boss whale1 turn 2");
  expect(named("Act 2 chart")).toBe("act 2 chart");
  expect(named("last fight")).toBe("act 2 fight boss whale2 turn 2");
  expect(named("3")).toBe(first.moments[2]!.name);
  expect(named("turn 22")).toBeNull();
  // What the first run never came to is found in the next.
  const got = runs.find("act 3 boss turn 3");
  expect("none" in got ? got.none : [got.walked.seed, got.walked.healed, got.moment.name]).toEqual([2, false, "act 3 fight boss whale3 turn 3"]);
});
