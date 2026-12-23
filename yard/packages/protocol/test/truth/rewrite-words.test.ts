// A Rewrite in Her Mark's words (4d item 3; the split's ruling 11). The chassis says "rewrite step 2 to 4 of book",
// which the anchor's worked examples pin; Her Mark's players read "When it fills, the next wave comes in and Rewrite
// step 2 to 4 of book." on the Ball's Serve the papers as a note from the workshop (BRIEF 5.21, WORDS rule 7). Her
// Mark's words (Words.rewriteBy "name") name the step as its tile does and say what it turns into or asks now.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { caseId, caseSteps, observe, spendAction, step } from "@yard/core";
import { renderObservation } from "../../src/index.ts";
import { encounterOf, noir, screen, starter } from "./helpers.ts";

const STEP_NUMBER = /[Rr]ewrite (step \d|its case)|\bstep \d+ asks\b/;

function firstTurns(id: string, turns: number, difficulty: "regular" | "hard" = "regular"): GameState[] {
  const out: GameState[] = [];
  let s = encounterOf(noir, { ...starter(noir, caseId(id)), difficulty }, 5);
  for (let t = 0; t < turns && s.screen.screen === "encounter"; t++) {
    out.push(s);
    const r = step(noir, s, spendAction([]), { events: false });
    if (!r.ok) break;
    s = r.state;
  }
  return out;
}

describe("a Rewrite in Her Mark's words (4d item 3)", () => {
  // A run is played at one setting: what the new step asks is that setting's number, never both ("3 (3 on Hard) of book").
  it.each(["regular", "hard"] as const)("the Ball's Serve the papers, on %s: the way out by its name, and what it turns into", (difficulty) => {
    const [s] = firstTurns("the_civic_improvement_ball", 1, difficulty);
    const to = caseSteps(noir.content.cases[caseId("the_civic_improvement_ball")]!).find((x) => x.name === "Serve the papers")!.onFill.flatMap((op) => (op.op === "rewriteStep" && "goals" in op.to ? op.to.goals : [])).find((x) => x.goal === "symbols")!;
    const asks = (difficulty === "hard" ? to.hardCount : undefined) ?? to.count;
    const serve = screen(noir, s!).beats.flatMap((b) => b.steps).find((x) => x.name === "Serve the papers")!;
    expect(serve.onFill).toBe(`When it fills, the next wave comes in and "Out the side door" turns into "Back away from the mirror" (${asks} of book).`);
  });

  it("a rival's result keeps the step's name and says what it asks now (Sluice Gate Nine)", () => {
    const [s] = firstTurns("sluice_gate_nine", 1);
    expect(screen(noir, s!).meter?.result).toBe('"The paymaster\'s book" now asks 6 of lens or book');
  });

  it("no tip, intent, tell or rival result of any case's first turns numbers the step, on the observation or the text screen", () => {
    const bad: string[] = [];
    for (const kase of Object.values(noir.content.cases)) {
      for (const s of firstTurns(kase.id, 3)) {
        const v = screen(noir, s);
        const texts = [
          ...v.beats.flatMap((b) => b.steps).map((x) => x.onFill ?? ""),
          v.meter?.result ?? "",
          v.scene.intent?.text ?? "",
          v.scene.tell?.text ?? "",
          ...v.enemies.map((e) => e.intent?.text ?? ""),
        ];
        for (const t of texts) if (STEP_NUMBER.test(t)) bad.push(`${kase.id} turn ${v.turn}: ${t}`);
        for (const line of renderObservation(observe(noir, s)).split("\n")) if (STEP_NUMBER.test(line)) bad.push(`${kase.id} turn ${v.turn} screen: ${line}`);
      }
    }
    expect(bad).toEqual([]);
  });
});
