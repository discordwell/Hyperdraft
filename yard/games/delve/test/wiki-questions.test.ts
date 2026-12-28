// Every answer the wiki gives to a player's question (wiki/questions.ts), played: a question with no proof fails, a proof
// of no question fails, and an answer the game belies fails by the question's own words. The proofs are test/questions/*.ts.

import { describe, expect, it } from "vitest";
import { ENEMIES } from "../content/foes.ts";
import { RISE } from "../content/statuses.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import type { Proof, Proofs } from "./helpers/proof.ts";
import { PROOFS as AGAINST } from "./questions/against.ts";
import { PROOFS as ASKED } from "./questions/asked.ts";
import { PROOFS as FIRST } from "./questions/first.ts";
import { PROOFS as KEEPSAKES } from "./questions/keepsakes.ts";
import { PROOFS as RULES } from "./questions/rules.ts";
import { PROOFS as TOGETHER } from "./questions/together.ts";

const FILES: readonly Proofs[] = [RULES, FIRST, TOGETHER, AGAINST, ASKED, KEEPSAKES];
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
    expect(proved.filter((id) => !ids.includes(id)), "proofs of no question").toEqual([]);
  });

  // Regression (a player by hand, 2026-12-27): "Its Hail goes past your walls, for 8 twice" stood under a table with Hail at 10 twice:
  // by the turn it comes it has risen. What one block costs is no blow: Rise adds to the whole of the Lake Eel's Shock, once.
  it("no answer gives the number of a blow whose foe has risen by the turn it comes", () => {
    const wrong = asked.flatMap(({ page, id, a }) => {
      const foe = ENEMIES.find((e) => page === `e:${e.id}`), acts = foe?.pattern.actions ?? [];
      if (!acts.some((x) => x.effect.some((op) => op.op === "applyStatus" && op.status === RISE))) return [];
      return acts.flatMap((x) => x.effect.flatMap((op) => (op.op === "attack" && typeof op.amount === "number" && a.includes(x.name) && new RegExp(`\\b${op.amount}\\b(?! a block)`).test(a) ? [`${page} ${id}: ${x.name} for ${op.amount}`] : [])));
    });
    expect(wrong).toEqual([]);
  });

  for (const { page, id, q, a } of asked) {
    const proof = PROOFS[id];
    if (proof === undefined) continue;
    it(`${page} ${id}: ${q} ${a}`, { timeout: 120_000 }, async () => {
      expect(proof.says, "the way the answer goes").toBe(saysOf(a));
      await proof.play();
    });
  }
});
