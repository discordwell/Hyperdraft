// The X4c check (ask T4-tier-word): the model players' screens name a card by core's `cardLabel`, but no test held it;
// a plant that put back the old "+" in `show --all`'s deck and piles (screen.ts) or in the turn record's hand
// (turns.ts) passed every test. Here the contract's fixture game, whose module words its tiers ("rough", "dressed").

import { describe, expect, it } from "vitest";
import { legalActions, observe, step } from "@yard/core";
import { fixture } from "../../sim/test/contract/fixture.ts";
import type { LogLine } from "../src/index.ts";
import { extras, newSession, stateHash, turnRecord } from "../src/index.ts";

describe("the model players' screens read a card's tier as core's label says it", () => {
  const { meta, state } = newSession(fixture, "fixture", 7, "regular");

  it("show --all's deck: each card by its label", () => {
    const deck = observe(fixture, state).run.deck;
    const lines = extras(fixture, state).split("\n");
    for (const c of deck) expect(lines.some((l) => l.startsWith(`  ${c.name} (rough) #${c.uid}`))).toBe(true);
  });

  it("the turn record's hand: each card by its label", () => {
    // One turn ended with nothing laid, logged as the driver logs it.
    const end = legalActions(fixture, state).find((l) => l.action.t === "endTurn")!;
    const r = step(fixture, state, end.action);
    if (!r.ok) throw new Error("rejected");
    const line = { line: 1, command: "end turn", action: "end turn", key: end.key, before: stateHash(state), after: stateHash(r.state), at: {}, happened: [] } as unknown as LogLine;
    const rec = turnRecord(fixture, meta, [line]);
    const hand = rec.find((l) => l.startsWith("   hand: "));
    expect(hand).toMatch(/^ {3}hand: Scaffold \w+ \(rough\)\(/);
  });
});

// HG (ask T5-chassis-text 3): a game with no energy, no Drunk, no spend and no flags read "B0 E0/0 D0", "then: nothing
// placed" and "Flags set: none" in the model players' records. The contract's fixture is such a game; the first game
// keeps every one (session.test.ts holds its record).
describe("the model players' records leave out the chassis's parts a game does not use", () => {
  const { meta, state } = newSession(fixture, "fixture", 7, "regular");

  it("show --all prints no flags for a game that has none", () => {
    expect(extras(fixture, state)).not.toContain("Flags set");
  });

  it("the turn record names no energy or Drunk, and nothing placed, for a game with none", () => {
    const end = legalActions(fixture, state).find((l) => l.action.t === "endTurn")!;
    const r = step(fixture, state, end.action);
    if (!r.ok) throw new Error("rejected");
    const line = { line: 1, command: "end turn", action: "end turn", key: end.key, before: stateHash(state), after: stateHash(r.state), at: {}, happened: [] } as unknown as LogLine;
    const rec = turnRecord(fixture, meta, [line]);
    const turns = rec.filter((l) => /^T\d+ HP /.test(l));
    expect(turns.length).toBeGreaterThan(0);
    for (const t of turns) expect(t).not.toMatch(/ E\d+\/\d+| D\d+/);
    expect(rec.join("\n")).not.toContain("nothing placed");
  });
});
