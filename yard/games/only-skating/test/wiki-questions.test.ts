// Every answer the wiki gives to a player's question (wiki/questions.ts), played: a question with no proof fails, a proof
// of no question fails, and an answer the engine belies fails by the question's own words. The proofs are
// test/questions/*.ts, written with test/helpers/proof.ts; those of test/questions/page.ts are of what the page does and
// are played on the page's own engine, by client/test/wiki-questions.test.tsx.

import { describe, expect, it } from "vitest";
import { questionAsked } from "../../../packages/shell/src/wiki/questions.ts";
import { shellAskFile } from "../../../packages/wiki/src/ask.ts";
import { compileTerms } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import { terms } from "../wiki/terms.ts";
import type { Proofs } from "./helpers/proof.ts";
import { saysOf } from "./helpers/proof.ts";
import { PROOFS as AGAINST } from "./questions/against.ts";
import { PROOFS as FIRST } from "./questions/first.ts";
import { PROOFS as GODS } from "./questions/gods.ts";
import { PROOFS as PAGE } from "./questions/page.ts";
import { PROOFS as RUN } from "./questions/run.ts";
import { PROOFS as SKATING } from "./questions/skating.ts";
import { PROOFS as TOGETHER } from "./questions/together.ts";

const FILES: readonly Proofs[] = [FIRST, SKATING, TOGETHER, AGAINST, RUN, GODS];
const PROOFS: Proofs = Object.assign({}, ...FILES);
const asked = Object.entries(QUESTIONS).flatMap(([page, qs]) => qs.map((q) => ({ page, ...q })));

describe("the questions a page answers, each answer played", () => {
  it("each question has one id, one proof, and each proof a question", () => {
    const ids = asked.map((x) => x.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i), "ids given twice").toEqual([]);
    const proved = [...FILES, PAGE].flatMap((f) => Object.keys(f));
    expect(proved.filter((id, i) => proved.indexOf(id) !== i), "proved twice").toEqual([]);
    expect(ids.filter((id) => !proved.includes(id)), "questions with no proof").toEqual([]);
    expect(proved.filter((id) => !ids.includes(id)), "proofs of no question").toEqual([]);
  });

  // Two questions with a wording in common are asked by it in vain: the ask box answers neither.
  it("each stands on a page of the wiki, and the ask box gives its answer to every wording of it", () => {
    const file = shellAskFile(game, "only-skating", "Only Skating", terms), compiled = compileTerms(terms, "Only Skating");
    const pages = [...file.pages, ...(file.later ?? [])];
    expect(asked.flatMap(({ id, q, also }) => [q, ...(also ?? [])].filter((w) => questionAsked(w, pages, compiled)?.question.id !== id).map((w) => `${id}: ${w}`))).toEqual([]);
  });

  for (const { page, id, q, a } of asked) {
    const proof = PROOFS[id];
    if (proof === undefined) continue;
    it(`${page} ${id}: ${q} ${a}`, { timeout: 120_000 }, () => {
      expect(proof.says, "the way the answer goes").toBe(saysOf(a));
      expect.hasAssertions();
      proof.run(a);
    });
  }
});
