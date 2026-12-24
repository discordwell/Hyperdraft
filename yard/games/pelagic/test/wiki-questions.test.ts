// Every answer the wiki gives to a player's question (wiki/questions.ts), played: a question with no proof fails, a proof of
// no question fails, and an answer the engine belies fails by the question's own words. The proofs are test/questions/*.ts,
// written with test/helpers/proof.ts.

import { describe, expect, it } from "vitest";
import { QUESTIONS } from "../wiki/questions.ts";
import type { Proof, Proofs } from "./helpers/proof.ts";
import { played } from "./helpers/water.ts";
import { PROOFS as AGAINST } from "./questions/against.ts";
import { PROOFS as FIRST } from "./questions/first.ts";
import { PROOFS as TOGETHER } from "./questions/together.ts";
import { PROOFS as WORDS } from "./questions/words.ts";

const FILES: readonly Proofs[] = [WORDS, FIRST, TOGETHER, AGAINST];
const PROOFS: Proofs = Object.assign({}, ...FILES);
const asked = Object.entries(QUESTIONS).flatMap(([page, qs]) => qs.map((q) => ({ page, ...q })));

/** The way an answer goes, by its first word. */
const saysOf = (a: string): Proof["says"] => (/^Yes\b/.test(a) ? "yes" : /^No\b/.test(a) ? "no" : "fact");

describe("every answer the wiki gives is played", () => {
  it("each question has one id and one proof, and each proof its question", () => {
    const ids = asked.map((q) => q.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i), "ids given twice").toEqual([]);
    const proved = FILES.flatMap((f) => Object.keys(f));
    expect(proved.filter((id, i) => proved.indexOf(id) !== i), "proved twice").toEqual([]);
    expect(ids.filter((id) => !Object.hasOwn(PROOFS, id)), "questions with no proof").toEqual([]);
    expect(proved.filter((id) => !ids.includes(id)), "proofs of no question").toEqual([]);
  });

  for (const { page, id, q, a } of asked) {
    const proof = PROOFS[id];
    if (proof === undefined) continue;
    it(`${page} ${id}: ${q} ${a}`, { timeout: 60_000 }, async () => {
      expect(proof.says, "the way the answer goes").toBe(saysOf(a));
      const plays = proof.plays ?? [];
      expect(plays.length > 0 || proof.run !== undefined, "it plays something").toBe(true);
      for (const row of plays) {
        const { is, said } = played(row);
        expect(is).toEqual(said);
      }
      await proof.run?.();
    });
  }
});
