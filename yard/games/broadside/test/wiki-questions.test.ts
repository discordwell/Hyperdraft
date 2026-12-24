// Every answer the wiki gives to a player's question (wiki/questions.ts), played: a question with no proof fails, a proof
// of no question fails, and an answer the rules belie fails by the question's own words. The proofs are
// test/questions/*.ts, in the form of test/helpers/proof.ts.

import { describe, expect, it } from "vitest";
import { questionLine } from "../../../packages/wiki/src/registry.ts";
import { CARDS } from "../play/grid/shadow/cards.mjs";
import { PAGES } from "../wiki/pages.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import type { Proof, Proofs } from "./helpers/proof.ts";
import { PROOFS as AGAINST } from "./questions/against.ts";
import { PROOFS as FIRST } from "./questions/first.ts";
import { PROOFS as TOGETHER } from "./questions/together.ts";

const FILES: readonly Proofs[] = [FIRST, TOGETHER, AGAINST];
const PROOFS: Proofs = Object.assign({}, ...FILES);
const asked = Object.entries(QUESTIONS).flatMap(([page, qs]) => qs.map((q) => ({ page, ...q })));

/** The way an answer goes, by its first word. */
const saysOf = (a: string): Proof["says"] => (/^Yes\b/.test(a) ? "yes" : /^No\b/.test(a) ? "no" : "fact");

describe("the questions a page answers, each answer played", () => {
  it("each question has one id and one proof, and each proof a question", () => {
    const ids = asked.map((x) => x.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i), "ids given twice").toEqual([]);
    const proved = FILES.flatMap((f) => Object.keys(f));
    expect(proved.filter((id, i) => proved.indexOf(id) !== i), "proved twice").toEqual([]);
    expect(ids.filter((id) => !(id in PROOFS)), "questions with no proof").toEqual([]);
    expect(proved.filter((id) => !ids.includes(id)), "proofs of no question").toEqual([]);
  });

  it("each stands on a page that is there, and that page says it", () => {
    for (const { page, q, a } of asked) expect(PAGES.find((p) => p.id === page)?.text.split("\n"), page).toContain(questionLine({ q, a }));
  });

  // No card has been lost for good since 23 December 2026, and the wiki said a Foundry builds such a ship again (a player's question, 24 December 2026).
  it("no page tells of a ship lost for good as long as no card is lost so", () => {
    expect(Object.values(CARDS).some((c) => "great" in c)).toBe(false);
    expect(PAGES.filter((p) => /lost for good|builds? .*again/i.test(p.text)).map((p) => p.id)).toEqual([]);
  });

  for (const { page, id, q, a } of asked) {
    const proof = PROOFS[id];
    if (proof === undefined) continue;
    it(`${page} ${id}: ${q} ${a}`, { timeout: 120_000 }, () => {
      expect(proof.says, "the way the answer goes").toBe(saysOf(a));
      proof.run();
    });
  }
});
