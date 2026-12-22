// The loop finder (src/loops.ts): with rule 160 lifted it sees a loop as a
// turn above 30 plays, shrinks it to the cards that make it, and agrees with
// part 1 lint 12 (core loops.ts) on the loops that paid before Black Coffee
// and Under the Table took Exhaust.

import { describe, expect, it } from "vitest";
import { caseId, loopOf } from "@yard/core";
import { LOOP_PLAYS, applyOverrides, longestTurn, loopKey, loops, energyGained, minimize, parseEntry, probeDefaults } from "../src/index.ts";
import { noir } from "./fixtures/first-game.ts";

const base = probeDefaults(noir);
const deck = (...cards: string[]) => ({ cards: cards.map(parseEntry), relics: [] });
/**
 * The game as it was before the loop ruling: neither card Exhausts, and Black
 * Coffee draws 2 (3 upgraded), as it did until the bill cut it to 1 (2026-12-03).
 */
const before = applyOverrides(noir, {
  tuning: [],
  content: [
    ...["black_coffee", "under_the_table"].flatMap((c) => ["base", "upgraded"].map((f) => ({ path: ["cards", c, f, "keywords"], value: [] }))),
    ...([["base", 2], ["upgraded", 3]] as const).map(([f, n]) => ({ path: ["cards", "black_coffee", f, "effect"], value: [{ op: "setDrunk", n: 0 }, { op: "draw", n }] })),
  ],
});

describe("the loop finder", () => {
  it("sees Pick the Lock and Night Owl play past 30 with rule 160 lifted, and nothing pays for it", () => {
    const p = longestTurn(noir, deck("pick_the_lock", "night_owl"), base);
    expect(p.plays).toBeGreaterThan(LOOP_PLAYS);
    expect(energyGained(p)).toBe(0);
    expect(loopOf(noir.content, ["pick_the_lock", "night_owl"])).toBeNull();
  });

  it("shrinks a deck that loops to the cards that make the loop", () => {
    // In a case where all five loop too; the probe's own case, the one with the most health in it, moves with the content.
    const there = { ...base, caseId: caseId("ninth_street_shakedown") };
    const five = deck("jab", "pick_the_lock", "duck", "night_owl", "haymaker");
    expect(loops(noir, five, there)).toBe(true);
    const small = minimize(noir, five, there);
    expect(loopKey(small)).toBe("night_owl + pick_the_lock");
  });

  it("found two copies of Under the Table gaining energy every play before it took Exhaust, and finds no loop now", () => {
    const old = longestTurn(before, deck("under_the_table", "under_the_table"), base);
    expect(old.plays).toBeGreaterThan(LOOP_PLAYS);
    expect(energyGained(old)).toBeGreaterThan(0);
    expect(loopOf(before.content, ["under_the_table"])).not.toBeNull();
    expect(longestTurn(noir, deck("under_the_table", "under_the_table"), base).plays).toBeLessThanOrEqual(LOOP_PLAYS);
  });

  it("found Black Coffee and an upgraded Bourbon gaining energy every cycle before Black Coffee took Exhaust, and finds no loop now", () => {
    const old = longestTurn(before, deck("black_coffee", "bourbon+"), base);
    expect(old.plays).toBeGreaterThan(LOOP_PLAYS);
    expect(energyGained(old)).toBeGreaterThan(0);
    expect(loopOf(before.content, ["black_coffee", "bourbon"])).not.toBeNull();
    expect(longestTurn(noir, deck("black_coffee", "bourbon+"), base).plays).toBeLessThanOrEqual(LOOP_PLAYS);
  });
});
