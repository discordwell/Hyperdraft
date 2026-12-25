// A Rewrite as a person says it on the client's own tips (VOICE.md rule 7; Her Mark 4d, item 3). Regression (the 4d
// look, finding 4): the rival's tip at Sluice Gate Nine read "The paymaster's book turns into The paymaster's book. What
// you've put on it stays.", the study's butler's and Pour Night's the same kind of sentence, where the engine's own tell
// said it right.

import { describe, expect, it } from "vitest";
import type { EncounterView } from "@yard/core";
import { caseSteps } from "@yard/core";
import { noir } from "@yard/content-noir";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { bandOf } from "../../src/encounter/band.ts";

/** Every case whose rival's result rewrites one of its steps. */
const rivalRewrites = Object.values(noir.content.cases).filter((c) => c.rival?.result.some((op) => op.op === "rewriteStep") === true);

describe("a rival's tip that names a Rewrite", () => {

  it.each(rivalRewrites.map((c) => [c.name, c.id] as const))("%s: the step by its name, and what it turns into or asks now", (_name, id) => {
    const o = firstTurnSession(noir, id).obs();
    if (o.screen.view !== "encounter") throw new Error("not an encounter");
    const e: EncounterView = o.screen;
    const tip = bandOf(e, { shown: [], meter: null, landing: () => 0, preview: null, meanings: o.run.flagMeanings }).meter!.tip.line;
    const op = noir.content.cases[id]!.rival!.result.find((x) => x.op === "rewriteStep")!;
    if (op.op !== "rewriteStep" || op.step.step !== "key") throw new Error("a rival's Rewrite names its step");
    const step = caseSteps(noir.content.cases[id]!).find((s) => s.key === (op.step as { key: string }).key)!;
    const from = step.name;
    expect(tip).toContain(`"${from}"`);
    expect(tip).not.toMatch(/(\b[A-Z][^.]*?) turns into \1\b/);
    // A step that grows keeps its name and asks so many more.
    const goal = step.goals[0]!;
    if ("grow" in op.to) expect(tip).toContain(`"${from}" now asks ${(goal.goal === "symbols" ? goal.count : 0) + op.to.grow} of `);
    else if (op.to.name === from) expect(tip).toContain(`"${from}" now asks `);
    else expect(tip).toContain(`"${from}" turns into "${op.to.name}" (`);
  });
});
