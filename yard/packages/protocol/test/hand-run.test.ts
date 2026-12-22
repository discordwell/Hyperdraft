// A run to Act 2's cold open (seed 71, Regular, verify-4a/hand-run-seed71.txt) replayed through
// step, narration and the text screen: the text defects the verifier's
// hand-played run found (T1-T4), rule 101 after the boss (D3), and the screen
// additions for its surprises. Rule 129's keyed draws (2026-12-03, review R3
// and R42) changed every seed's deals and leads, so the verifier's seed 3
// transcript stopped replaying; this one is recorded by
// sim/bin/record-hand-run.ts, a T2 steered into the same situations, and is
// recorded again the same way when the rules move the deals. Naming a gained
// card by its origin (rule 129) moved them again: seed 1 no longer met every
// situation, seed 18 was the first that did; the maintainer's rulings 16 to 29
// (2026-12-04: days off earned, an elite's relic chosen of two) moved them
// again, and seed 1 was the first that did; the retuning's regulars and rule
// 185 (2026-12-05) moved them again, and seed 16 was the first that did; the elites and the boss resized (tune-fights,
// 2026-12-06) moved them again, and seed 19 was the first that did; the trunk (2026-12-07), with the one-panel scry
// (rules 86-90) and the run to Act 2's cold open, moved them again, and seed 16 is the first that does; the card rework
// (tune-cards, 2026-12-06), joined to the trunk (2026-12-07), moved them again, and seed 1 is the first that does; teeth
// (2026-12-07: the elite's take, the boss's interest and the bots' won-encounter evaluation), joined, moved them again,
// and seed 1 still does; the one tuning (2026-12-08: extra loose folded in and dialled) moved them again, and seed 1
// still does; the doubled pool (2026-12-20: 100 more cards and 23 more relics, so a boss's three relics hold Late Hours and
// a reward holds a Both card less often) moved them again, and seed 71 is the first that does.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { actionNames, narrate, parseCommand, renderObservation } from "../src/index.ts";

const file = new URL("../../content-noir/test/verify-4a/hand-run-seed71.txt", import.meta.url);

function replay(): { narration: string[]; screens: string[]; state: GameState } {
  let state = newRun(noir, { seed: seed(71), difficulty: "regular" });
  const narration: string[] = [];
  const screens: string[] = [renderObservation(observe(noir, state))];
  for (const cmd of readFileSync(file, "utf8").split("\n").map((l) => l.trim()).filter((l) => l !== "")) {
    const before = observe(noir, state);
    const parsed = parseCommand(cmd, actionNames(before), before);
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

describe("the seed 71 run, replayed", () => {
  const { narration, screens, state } = replay();

  it("closes Act 1 after a boss relic choice (D3), then rule 186: Act 1's closing, Act 2's card with no quoted line and its opening, then its cold open", () => {
    expect(state.run.act).toBe(2);
    expect(state.screen.screen).toBe("encounter");
    // The words table's seams (BUILD-WORDS W1 and W2, 2026-12-09): Augie's one line on Act 1's closing panel 3, Ida's
    // and Dot's opening Act 2; every other panel a picture. The act's name is the table's to cut (W3).
    const at = narration.indexOf("[panel.a1.book]");
    expect(at).toBeGreaterThan(0);
    expect(narration.slice(at, at + 4)).toEqual([
      "[panel.a1.book]",
      "[panel.a1.pages]",
      "[panel.a1.lighter] I signed the Ragman's papers for two years and never read one.",
      "[panel.a1.hill]",
    ]);
    // The act's number alone: the words table cuts its name, and the log no longer prints it (the words build's lookers,
    // 2026-12-09, found "ACT TWO: BLACK WATER." there).
    const card = narration.indexOf("ACT TWO.");
    expect(card).toBeGreaterThan(at);
    expect(narration.slice(card, card + 4)).toEqual([
      "ACT TWO.",
      "[panel.a2.home] Ida Pruitt: “Keep it, Mr. Sloane. I won't have it in the house.”",
      "[panel.a2.office] Dot Pruitt: “Half the miners at Number Nine signed one of these, mister. They're still paying on them.”",
      "[panel.a2.pithead]",
    ]);
    expect(state.run.relics).toContain("late_hours");
    expect(screens.some((s) => s.includes("Choose a relic:"))).toBe(true);
  });
  // The maintainer's ruling 23 (2026-12-04): "An elite's relic is a choice of two ... not one at random."
  it("T1: a relic is narrated by name as it is taken, the elite's chosen of two (rule 100) as the boss's of three", () => {
    expect(narration.filter((l) => l.startsWith("Relic: ")).length).toBeGreaterThanOrEqual(2);
    expect(narration.filter((l) => l.startsWith("Relic, drawn at random"))).toEqual([]);
    expect(narration).toContain("Relic: Late Hours.");
    expect(narration.filter((l) => /^Relic[^:]*: [a-z_]+\.$/.test(l))).toEqual([]);
  });
  it("T2: a lead going cold is named", () => {
    expect(narration.filter((l) => l.startsWith("A lead goes"))).toEqual([]);
    expect(narration.some((l) => /^“.+” goes cold/.test(l))).toBe(true);
  });
  it("T3: the encounter start shuffles your deck; only a later shuffle is the discard pile's", () => {
    // 9 encounters, Act 2's cold open the last; the first starts inside newRun, before any step is narrated.
    expect(narration.filter((l) => l.startsWith("Your deck is shuffled")).length).toBe(8);
    expect(narration.some((l) => l.startsWith("The discard pile is shuffled"))).toBe(true);
  });
  it("T4: intents print their numbers once, and a 0-hit attack shows no intent", () => {
    const all = screens.join("\n");
    expect(all).toContain("intends Two Swings 5x2\n");
    expect(all).not.toMatch(/\(\d+ x \d+\)/);
    expect(all).not.toMatch(/intends [^\n]*\dx0\b/);
  });
  it("no lead is open past day 11, the day before the boss", () => {
    expect(screens.join("\n")).not.toContain("Open until day 12");
  });
  it("Study prints each upgrade's text", () => {
    const study = screens.find((s) => s.includes("Study: 2 upgrades left"))!;
    expect(study).toContain("Rough Up+ #5 (2) [boot]: Deal 14 damage. Apply 2 Exposed.");
  });
  it("after a Both card, the screen lists what it will spend at the end of the turn", () => {
    // The card, its number, its cost and its symbols, as the hand lists them; which card it is is the run's own.
    const lines = screens.flatMap((s) => s.split("\n")).filter((l) => l.startsWith("Spent at the end of the turn (Both): "));
    expect(lines.length).toBeGreaterThan(0);
    for (const l of lines) expect(l).toMatch(/^Spent at the end of the turn \(Both\): [A-Z][^#]* #\d+ \(\d+\) \[[a-z]+(, [a-z]+)*\]\.$/);
  });
  it("an open beat whose steps take no symbols says spent symbols are lost (rules 28, 33, 183)", () => {
    expect(screens.some((s) => s.includes("No open step takes symbols: symbols spent now are lost"))).toBe(true);
  });
});
