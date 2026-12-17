// The fire census (src/coverage.ts) sees what fired: a start-of-encounter
// relic through the start's events, a card played and spent, an enemy's
// intent, and what it never saw stays on the never-fired lists.

import { describe, expect, it } from "vitest";
import type { CardId, CaseId, RelicId } from "@yard/core";
import { createLog, legalActions, parseSpendPayload, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { encounterState, manifestOf, neverFired, newCoverage, recordStart, recordStep, tableOf } from "../src/index.ts";
import { censusT2 } from "../src/census-bot.ts";

const setup = (relics: string[]) => ({
  caseId: "ninth_street_shakedown" as CaseId,
  difficulty: "regular" as const,
  soured: false,
  deck: Array.from({ length: 10 }, () => ({ card: "jab" as CardId, upgraded: false })),
  relics: relics as RelicId[],
  flags: [],
  hp: 70,
});

describe("the fire census", () => {
  it("counts a start-of-encounter relic's trigger from the start's events, and the first intents", () => {
    const cov = newCoverage();
    const log = createLog(true);
    const s = encounterState(noir, setup(["brass_knuckles", "pocket_loupe"]), 5, log);
    recordStart(cov, s, log.take());
    expect(cov.triggered["brass_knuckles"]).toBe(1);
    expect(cov.held).toEqual({ brass_knuckles: 1, pocket_loupe: 1 });
    expect(cov.cases).toEqual({ ninth_street_shakedown: 1 });
    expect(cov.intents["mugger:swing"]).toBe(1);
    const never = neverFired(noir, cov);
    expect(never.relicsNeverFired).not.toContain("brass_knuckles");
    expect(never.relicsNeverFired).not.toContain("pocket_loupe");
    expect(never.relicsNeverFired).toContain("rap_sheet");
  });

  it("counts a card played and a card spent", () => {
    const cov = newCoverage();
    let s = encounterState(noir, setup([]), 5);
    const play = legalActions(noir, s).find((l) => l.action.t === "play")!;
    const r1 = step(noir, s, play.action);
    if (!r1.ok) throw new Error("rejected");
    recordStep(cov, noir, s, play.action, r1.state, r1.events);
    s = r1.state;
    const end = legalActions(noir, s).find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 1)!;
    const r2 = step(noir, s, end.action);
    if (!r2.ok) throw new Error("rejected");
    recordStep(cov, noir, s, end.action, r2.state, r2.events);
    // The spent one is played too: the turn's end took it (ask A3-coverage-laid).
    expect([cov.played["jab"], cov.spent["jab"]]).toEqual([2, 1]);
    expect(neverFired(noir, cov).cardsNeverPlayed).not.toContain("jab");
  });

  // Regression (ask A3-coverage-laid, 2026-12-12): a game that lays every card through its turn's end (the second
  // game's course) read as playing none of them, so the census listed every card as never fired.
  it("counts a card the turn's end takes, and never played from the hand, as played", () => {
    const cov = newCoverage();
    const s = encounterState(noir, setup([]), 5);
    const end = legalActions(noir, s).find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 1)!;
    const r = step(noir, s, end.action);
    if (!r.ok) throw new Error("rejected");
    recordStep(cov, noir, s, end.action, r.state, r.events);
    expect([cov.played["jab"], cov.spent["jab"]]).toEqual([1, 1]);
    expect(neverFired(noir, cov).cardsNeverPlayed).not.toContain("jab");
  });

  // Regression (2026-12-12, the A3 r1 fixer): the census's T2 drafted by the first game's table, which weighs none of a
  // later game's cards, so it skipped every reward and the second game's census laid no reward card in 800 runs.
  it("drafts by the run policy the game's pilot stage fitted, and the first game by the sim's own table", () => {
    const delve = censusT2(manifestOf("delve"));
    expect(delve.policy).toMatch(/games\/delve\/players\/run-policy\.json$/);
    const weights = Object.keys(tableOf(delve).weights);
    expect(weights.some((w) => w.includes("delve_"))).toBe(true);
    expect(censusT2(manifestOf("four-dollars")).policy).toBeUndefined();
  });
});
