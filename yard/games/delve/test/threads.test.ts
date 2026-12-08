// Two faults the referee found in T2 round 1 (yard/runs/delve/results/T2/r1/p0/referee.md), held for every later
// edit of the bible.
//
// 1. A thread left open. The Act 1 boss takes Pip, and Pip came back only in a pool piece of Act 2, so about four runs
//    in ten never heard of him again and "Marl is the one loss" was false on them. The ending must account for everyone
//    a boss harmed, on every run.
// 2. A tease that held only by counting the statement. The hints at the turn rose 3, 4, 5 by act only because Act 3's
//    count took in the statement and the two lines after it; before the statement they ran 3, 4, 2 (LN14 6).

import { describe, expect, it } from "vitest";
import { linesOf, when } from "../../../packages/lint/src/story/runs.ts";
import type { PersonId, Scene } from "../../../packages/lint/src/story/types.ts";
import { story } from "../bible/story.ts";

const inScene = (p: PersonId, s: Scene): boolean => (s.names?.people ?? []).includes(p) || linesOf(s).some((l) => l.by === p);

describe("threads the bosses open", () => {
  it("are closed at the ending for everyone a boss harmed", () => {
    const ending = story.scenes.filter((s) => s.slot === "ending");
    expect(ending.length).toBe(1);
    const harmed = [...new Set(story.facts.flatMap((f) => (f.harm === undefined ? [] : [f.harm.to])))];
    expect(harmed.length).toBeGreaterThan(0);
    expect(harmed.filter((p) => !inScene(p, ending[0]!))).toEqual([]);
  });
});

describe("the tease before the turn is stated", () => {
  it("rises act by act without the statement and the lines after it", () => {
    const stated = story.scenes.find((s) => (s.states ?? []).includes(story.spine.turn!.fact));
    expect(stated).toBeDefined();
    const before = story.scenes.filter((s) => when(s) < when(stated!));
    const acts = [...new Set(story.scenes.map((s) => s.act))].sort((a, b) => a - b);
    const per = acts.map((a) => before.filter((s) => s.act === a).reduce((n, s) => n + linesOf(s).filter((l) => l.hint !== undefined).length, 0));
    for (let i = 1; i < per.length; i++) expect(per[i], `hints before the statement by act: ${per.join(", ")}`).toBeGreaterThan(per[i - 1]!);
  });
});
