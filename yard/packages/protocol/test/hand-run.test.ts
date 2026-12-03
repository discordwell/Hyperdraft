// The verifier's hand-played run (seed 3, Regular, verify-4a/hand-run-seed3.txt)
// replayed through step, narration and the text screen: the text defects it
// found (T1-T4), rule 101 after the boss (D3), and the screen additions for
// its surprises. The run file gained one line, "take Late Hours", for the boss
// relic choice D3's fix adds.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { actionNames, narrate, parseCommand, renderObservation } from "../src/index.ts";

const file = new URL("../../content-noir/test/verify-4a/hand-run-seed3.txt", import.meta.url);

function replay(): { narration: string[]; screens: string[]; state: GameState } {
  // The run was played on Act 1's first cold open, before rule 161 rolled one from the seed.
  let state = newRun(noir, { seed: seed(3), difficulty: "regular", coldOpen: noir.content.acts[0].coldOpens[0] });
  const narration: string[] = [];
  const screens: string[] = [renderObservation(observe(noir, state))];
  for (const cmd of readFileSync(file, "utf8").split("\n").map((l) => l.trim()).filter((l) => l !== "")) {
    const before = observe(noir, state);
    const parsed = parseCommand(cmd, actionNames(before));
    if (!parsed.ok) throw new Error(`${cmd}: ${parsed.error}`);
    const r = step(noir, state, parsed.legal.action);
    if (!r.ok) throw new Error(`${cmd}: ${r.rejected.reason}`);
    state = r.state;
    const after = observe(noir, state);
    narration.push(...narrate(r.events, before, after));
    screens.push(renderObservation(after));
  }
  return { narration, screens, state };
}

describe("the verifier's seed 3 run, replayed", () => {
  const { narration, screens, state } = replay();

  it("is won, after a boss relic choice (D3)", () => {
    expect(state.screen).toEqual({ screen: "over", result: "won" });
    expect(state.run.relics).toContain("late_hours");
    expect(screens.some((s) => s.includes("Choose a relic:"))).toBe(true);
  });
  it("T1: a relic is narrated by name, a case's drawn relic as drawn (rule 100) and a chosen boss relic as itself", () => {
    expect(narration).toContain("Relic, drawn at random (rule 100): Index Box.");
    expect(narration).toContain("Relic: Late Hours.");
    expect(narration.filter((l) => /^Relic[^:]*: [a-z_]+\.$/.test(l))).toEqual([]);
  });
  it("T2: a lead going cold is named", () => {
    expect(narration.filter((l) => l.startsWith("A lead goes"))).toEqual([]);
    expect(narration.some((l) => /^“.+” goes cold/.test(l))).toBe(true);
  });
  it("T3: the encounter start shuffles your deck; only a later shuffle is the discard pile's", () => {
    // 10 encounters; the first starts inside newRun, before any step is narrated.
    expect(narration.filter((l) => l.startsWith("Your deck is shuffled")).length).toBe(9);
    expect(narration.some((l) => l.startsWith("The discard pile is shuffled"))).toBe(true);
  });
  it("T4: intents print their numbers once, and a 0-hit attack shows no intent", () => {
    const all = screens.join("\n");
    expect(all).toContain("intends Two Swings 7x2\n");
    expect(all).not.toMatch(/\(\d+ x \d+\)/);
    expect(all).not.toMatch(/intends [^\n]*\dx0\b/);
  });
  it("A Wedding Band leaves the board when Sorkin's case closes through another lead (rule 122), and the narration says why", () => {
    expect(narration).toContain("“A Wedding Band” is gone: its case is already closed.");
  });
  it("no lead is open past day 11, the day before the boss", () => {
    expect(screens.join("\n")).not.toContain("Open until day 12");
  });
  it("Study prints each upgrade's text", () => {
    const study = screens.find((s) => s.includes("Study: 2 upgrades left"))!;
    expect(study).toContain("Rough Up+ #5 (2) [boot]: Deal 11 damage. Apply 2 Exposed.");
  });
  it("after a Both card, the screen lists what it will spend at the end of the turn", () => {
    expect(screens.some((s) => s.includes("Spent at the end of the turn (Both): Gumshoe #10 (1) [lens, key]."))).toBe(true);
  });
  it("a current step that takes no symbols says spent symbols are lost", () => {
    expect(screens.some((s) => s.includes("The current step takes no symbols: symbols spent now are lost"))).toBe(true);
  });
});
