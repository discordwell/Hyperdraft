// Every answer the wiki gives to a player's question (wiki/questions.ts), played: a question with no proof fails, a proof
// of no question fails, and an answer the engine belies fails by the question's own words. The proofs are
// test/questions/*.ts, written with test/helpers/proof.ts.

import { describe, expect, it } from "vitest";
import { runExample } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import type { Proof, Proofs } from "./helpers/proof.ts";
import { exampleOf } from "./helpers/proof.ts";
import { PROOFS as FIGHT } from "./questions/fight.ts";
import { PROOFS as FIRST } from "./questions/first.ts";
import { PROOFS as TRAIN } from "./questions/train.ts";

const FILES: readonly Proofs[] = [TRAIN, FIGHT, FIRST];
const PROOFS: Proofs = Object.assign({}, ...FILES);
const asked = Object.entries(QUESTIONS).flatMap(([page, qs]) => qs.map((q) => ({ page, ...q })));

/** The way an answer goes, by its first word. */
const saysOf = (a: string): Proof["says"] => (/^Yes\b/.test(a) ? "yes" : /^No\b/.test(a) ? "no" : "fact");

describe("the questions a page answers, each answer played", () => {
  it("each question has one id, one proof, and each proof a question", () => {
    const ids = asked.map((x) => x.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i), "ids given twice").toEqual([]);
    const proved = FILES.flatMap((f) => Object.keys(f));
    expect(proved.filter((id, i) => proved.indexOf(id) !== i), "proved twice").toEqual([]);
    expect(ids.filter((id) => !(id in PROOFS)), "questions with no proof").toEqual([]);
    expect(Object.keys(PROOFS).filter((id) => !ids.includes(id)), "proofs of no question").toEqual([]);
  });

  for (const { page, id, q, a } of asked) {
    const proof = PROOFS[id];
    if (proof === undefined) continue;
    it(`${page} ${id}: ${q} ${a}`, { timeout: 120_000 }, async () => {
      expect(proof.says, "the way the answer goes").toBe(saysOf(a));
      const plays = proof.plays ?? [];
      expect(plays.length > 0 || proof.run !== undefined, "it plays something").toBe(true);
      for (const p of plays) {
        expect(p.script.some((s) => "expect" in s || "afterEnemyTurn" in s), "it checks something").toBe(true);
        expect(runExample(game, exampleOf(id, q, p)).failures).toEqual([]);
      }
      await proof.run?.();
    });
  }
});
