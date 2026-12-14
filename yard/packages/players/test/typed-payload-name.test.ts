// A payload the player types that is none of the listed actions is logged and printed by the module's name for it
// (ask last-train T5-typed-whistle-name: two lays and a highball were logged as "endTurn:12@1,13@2"). On the sim's
// fixture, whose stacking module lists the empty stack and each one-stone stack, and reads any stack typed in its words.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { legalActions, newRun, observe, seed, step } from "@yard/core";
import { actionNames } from "@yard/protocol";
import { fixture } from "../../sim/test/contract/fixture.ts";
import { applyBatch } from "../src/index.ts";

/** The run at its first turn in a fight whose hand holds two stones that may be stacked. */
function inFight(): GameState {
  for (let n = 1; n < 40; n++) {
    let s = newRun(fixture, { seed: seed(n), difficulty: "regular" });
    for (let i = 0; i < 200 && s.screen.screen !== "encounter"; i++) {
      const r = step(fixture, s, legalActions(fixture, s)[0]!.action, { events: false });
      if (!r.ok) break;
      s = r.state;
    }
    if (s.screen.screen !== "encounter") continue;
    const singles = actionNames(observe(fixture, s)).filter((a) => a.legal.action.t === "endTurn" && /stack /.test(a.name));
    if (singles.length >= 2) return s;
  }
  throw new Error("no fight with two stones in hand");
}

describe("a typed payload's name", () => {
  it("is the module's name for it in the log, not its key", () => {
    const s = inFight();
    const singles = actionNames(observe(fixture, s)).filter((a) => a.legal.action.t === "endTurn" && /stack /.test(a.name));
    const stone = (n: string): string => n.replace(/^.*stack /i, "");
    const typed = `stack ${stone(singles[0]!.name)}, then ${stone(singles[1]!.name)}`;
    const r = applyBatch(fixture, s, [typed], 1);
    expect(r.stop).toBeNull();
    const line = r.lines[0]!;
    expect(line.key).toMatch(/^endTurn:\d+,\d+$/);
    expect(line.action).not.toMatch(/^endTurn:/);
    expect(line.action.toLowerCase()).toContain(`stack ${stone(singles[0]!.name).toLowerCase()}, then ${stone(singles[1]!.name).toLowerCase()}`);
  });
});
