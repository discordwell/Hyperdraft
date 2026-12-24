// Every answer the wiki gives to a player's question (wiki/questions.ts), played: a question with no proof fails, a proof of
// no question fails, and an answer the engine belies fails by the question's own words. The proofs are test/questions/*.ts,
// written with test/helpers/proof.ts; those about the page itself are client/test/wiki-questions.test.tsx, whose names are
// read here, since these tests cannot load the page.
//
// `says` is the way the answer goes ("Yes." and "No." open it, or it is a fact), held against the answer's own first word,
// so an answer turned round fails until its proof is looked at again.
// From yard/: node_modules/.bin/vitest run games/mothlight/test/wiki-questions.test.ts

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { EVENT_QUESTIONS, QUESTIONS } from "../wiki/questions.ts";
import type { Proofs } from "./helpers/proof.ts";
import { saysOf } from "./helpers/proof.ts";
import { PROOFS as AGAINST } from "./questions/against.ts";
import { PROOFS as FIRST } from "./questions/first.ts";
import { PROOFS as RULES } from "./questions/rules.ts";
import { PROOFS as TOGETHER } from "./questions/together.ts";

const FILES: readonly Proofs[] = [RULES, FIRST, TOGETHER, AGAINST];
const PROOFS: Proofs = Object.assign({}, ...FILES);
const IN_CLIENT = [...readFileSync(new URL("../client/test/wiki-questions.test.tsx", import.meta.url), "utf8").matchAll(/\bproves\("([\w-]+)"/g)].map((m) => m[1]!);
const asked = [QUESTIONS, EVENT_QUESTIONS].flatMap((all) => Object.entries(all)).flatMap(([on, qs]) => qs.map((q) => ({ on, ...q })));

describe("the questions a page answers, each answer played", () => {
  it("each question has one id, one proof, and each proof a question", () => {
    const ids = asked.map((x) => x.id), proved = [...FILES.flatMap((f) => Object.keys(f)), ...IN_CLIENT];
    expect(ids.filter((id, i) => ids.indexOf(id) !== i), "ids given twice").toEqual([]);
    expect(proved.filter((id, i) => proved.indexOf(id) !== i), "proved twice").toEqual([]);
    expect(ids.filter((id) => !proved.includes(id)), "questions with no proof").toEqual([]);
    expect(proved.filter((id) => !ids.includes(id)), "proofs of no question").toEqual([]);
  });

  it("no two questions are asked in the same words", () => {
    const words = asked.flatMap((x) => [x.q, ...(x.also ?? [])]).map((w) => w.toLowerCase().replace(/\?$/, ""));
    expect(words.filter((w, i) => words.indexOf(w) !== i)).toEqual([]);
  });

  for (const { on, id, q, a } of asked) {
    const proof = PROOFS[id];
    if (proof === undefined) continue;
    it(`${on} ${id}: ${q} ${a}`, () => {
      expect(proof.says, "the way the answer goes").toBe(saysOf(a));
      proof.run();
    });
  }
});
