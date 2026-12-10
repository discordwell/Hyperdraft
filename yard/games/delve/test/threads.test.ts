// Two faults the referee found in T2 round 1 (yard/runs/delve/results/T2/r1/p0/referee.md), held for every later
// edit of the bible.
//
// 1. A thread left open. The Act 1 boss took Pip, and Pip came back only in a pool piece of Act 2, so about four runs
//    in ten never heard of him again. The ending must account for everyone a boss harmed, on every run, and in a
//    panel every run sees: a panel shown only when the kit holds a piece does not count.
// 2. A tease that held only by counting the statement. The hints at the turn rose 3, 4, 5 by act only because Act 3's
//    count took in the statement and the two lines after it; before the statement they ran 3, 4, 2 (LN14 6).
//    Round 3's story has no genre turn (LN48: the tale shrinks to a line; defaults 2 and 7 are dropped with that
//    reason). The fault it guards against then is a hint left behind with nothing to hint at, so a story with no
//    turn holds no hint and drops both defaults with a reason; a story that takes a turn again is held as before.

import { describe, expect, it } from "vitest";
import { linesOf, when } from "../../../packages/lint/src/story/runs.ts";
import type { PersonId, Scene } from "../../../packages/lint/src/story/types.ts";
import { story } from "../bible/story.ts";

/** A line every run reads: one shown only "if the kit holds" a piece is not. */
const always = (l: { readonly when?: string }): boolean => !(l.when ?? "").startsWith("if ");
const inScene = (p: PersonId, s: Scene): boolean => (s.names?.people ?? []).includes(p) || linesOf(s).some((l) => l.by === p);
/** Whether a line every run reads says the person's name, or is theirs. */
const onEveryRun = (p: PersonId, s: Scene): boolean => {
  const name = story.cast.find((c) => c.id === p)!.name.replace(/^the /, "");
  return linesOf(s).filter(always).some((l) => l.by === p || l.text.includes(name));
};

describe("threads the bosses open", () => {
  it("are closed at the ending for everyone a boss harmed", () => {
    const ending = story.scenes.filter((s) => s.slot === "ending");
    expect(ending.length).toBe(1);
    const harmed = [...new Set(story.facts.flatMap((f) => (f.harm === undefined ? [] : [f.harm.to])))];
    expect(harmed.length).toBeGreaterThan(0);
    expect(harmed.filter((p) => !inScene(p, ending[0]!))).toEqual([]);
  });

  // The judges of round 3 found a draft whose ending named two harmed people only on runs that held one piece of the
  // kit: the scene's `names` passed the test above and the run did not show them (judge-buildable, draft-2, "Morning").
  it("are closed in a line every run reads, for everyone but the player", () => {
    const ending = story.scenes.find((s) => s.slot === "ending")!;
    const harmed = [...new Set(story.facts.flatMap((f) => (f.harm === undefined ? [] : [f.harm.to])))].filter((p) => p !== "player");
    expect(harmed.filter((p) => !onEveryRun(p, ending))).toEqual([]);
  });
});

describe("the tease before the turn is stated", () => {
  it("rises act by act without the statement and the lines after it, or the story has no turn and no hint", () => {
    const hints = story.scenes.flatMap((s) => linesOf(s).filter((l) => l.hint !== undefined).map((l) => `${s.key}: ${l.text}`));
    const turn = story.spine.turn;
    if (turn === null) {
      expect(hints, "a hint with no turn to hint at").toEqual([]);
      for (const d of ["2", "7"] as const) {
        const m = story.method[d];
        expect(m.taken, `default ${d} is taken with no turn on the spine`).toBe(false);
        expect(m.taken === false ? m.because.trim() : "").not.toBe("");
      }
      return;
    }
    const stated = story.scenes.find((s) => (s.states ?? []).includes(turn.fact));
    expect(stated).toBeDefined();
    const before = story.scenes.filter((s) => when(s) < when(stated!));
    const acts = [...new Set(story.scenes.map((s) => s.act))].sort((a, b) => a - b);
    const per = acts.map((a) => before.filter((s) => s.act === a).reduce((n, s) => n + linesOf(s).filter((l) => l.hint !== undefined).length, 0));
    for (let i = 1; i < per.length; i++) expect(per[i], `hints before the statement by act: ${per.join(", ")}`).toBeGreaterThan(per[i - 1]!);
  });
});
