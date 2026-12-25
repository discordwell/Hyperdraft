// The fire census (src/coverage.ts, bin/coverage.ts) says which cards, relics and foes no run ever reaches. It said so
// wrongly three times.

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import type { CaseId } from "@yard/core";
import { cardId, legalActions, parseSpendPayload, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { testDir } from "../../tmp/src/test.ts";
import { censusT2 } from "../src/census-bot.ts";
import { encounterState, manifestOf, neverFired, newCoverage, recordStep, tableOf } from "../src/index.ts";
import { ownLock } from "./own-lock.ts";

ownLock();

// 2026-12-03 (R17): sampled encounters begin any case with any relics, and what they fired counted as reached by a run.
it("nothing a sampled encounter fires counts as reached by a run", () => {
  const census = (encounters: number): Record<string, string[]> => {
    const out = join(testDir("census-"), "cov.json");
    execFileSync(process.execPath, ["packages/sim/bin/coverage.ts", String(encounters), "1", "0", "--workers", "1", "--out", out], { cwd: join(import.meta.dirname, "../../.."), stdio: "pipe" });
    return JSON.parse(readFileSync(out, "utf8")).report as Record<string, string[]>;
  };
  expect(census(40)).toEqual(census(0));
});

// 2026-12-12: every card of a game that lays its cards at the turn's end was listed as never played.
it("a card the turn's end takes is a card played", () => {
  const cov = newCoverage();
  const deck = Array.from({ length: 10 }, () => ({ card: cardId("jab"), upgraded: false }));
  const s = encounterState(noir, { caseId: "ninth_street_shakedown" as CaseId, difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 5);
  const end = legalActions(noir, s).find((l) => l.action.t === "endTurn" && parseSpendPayload(l.action.payload)!.spend.length === 1)!;
  const r = step(noir, s, end.action);
  if (!r.ok) throw new Error("rejected");
  recordStep(cov, noir, s, end.action, r.state, r.events);
  expect(neverFired(noir, cov).cardsNeverPlayed).not.toContain("jab");
});

// 2026-12-12: the census drafted every game by the first game's table, which weighs none of another's cards, and Delve!'s
// census laid no reward card in 800 runs.
it("the census drafts by the game's own table", () => {
  expect(Object.keys(tableOf(censusT2(manifestOf("delve"))).weights).some((w) => w.includes("delve_"))).toBe(true);
});
