// Every answer the wiki gives to a player's question (wiki/questions.ts), played: a question with no proof fails, a proof
// of no question fails, and an answer the rules belie fails by the question's own words. The proofs are
// test/questions/*.ts, written with test/questions/proof.ts.

import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readManifest } from "../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../packages/shell/node/load.ts";
import { readsStores } from "../../../packages/shell/node/marked.ts";
import { entryAt, lookUp } from "../wiki/pages.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import { PROOFS as CARDS } from "./questions/cards.ts";
import { PROOFS as FIGHT } from "./questions/fight.ts";
import type { Proof, Proofs } from "./questions/proof.ts";
import { PROOFS as RUN } from "./questions/run.ts";

const FILES: readonly Proofs[] = [FIGHT, CARDS, RUN];
const PROOFS: Proofs = Object.assign({}, ...FILES);
const asked = Object.entries(QUESTIONS).flatMap(([page, qs]) => qs.map((q) => ({ page, ...q })));

/** The way an answer goes, by its first word. */
const saysOf = (a: string): Proof["says"] => (/^Yes\b/.test(a) ? "yes" : /^No\b/.test(a) ? "no" : "fact");

describe("what a player asks, each answer played", () => {
  it("each question has one id, a page and one proof, and each proof a question", () => {
    const ids = asked.map((q) => q.id), proved = FILES.flatMap((f) => Object.keys(f));
    expect(ids.filter((id, i) => ids.indexOf(id) !== i), "ids given twice").toEqual([]);
    expect(proved.filter((id, i) => proved.indexOf(id) !== i), "proved twice").toEqual([]);
    expect(asked.filter((q) => entryAt(q.page) === undefined).map((q) => q.page), "no such page").toEqual([]);
    expect(ids.filter((id) => !(id in PROOFS)), "questions with no proof").toEqual([]);
    expect(proved.filter((id) => !ids.includes(id)), "proofs of no question").toEqual([]);
  });
  it("a page is found by its questions, by their answers, and by the other ways to ask", () => {
    for (const { page, q, a, also } of asked) for (const said of [q, a, ...(also ?? [])]) expect(entryAt(page)!.text, page).toContain(said);
    expect(lookUp("remove a card from my deck").map((e) => e.id)).toContain("t:home");
  });
  it("every page shows its questions and their answers, and none of the other ways to ask", { timeout: 120_000 }, async () => {
    readsStores();
    const { other: { wikiPage } } = await loadClientWith<{ readonly wikiPage: (page: string) => string }>(readManifest("viviston"), join(import.meta.dirname, "drawn-wiki.tsx"), undefined);
    /** As it is read: without the tags, and with what stood for a sign. */
    const read = (html: string): string => html.replace(/<[^>]*>/g, "").replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");
    for (const [page, qs] of Object.entries(QUESTIONS)) {
      const said = read(wikiPage(page));
      let at = 0;
      for (const { q, a, also } of qs) {
        expect(said.indexOf(`${q}${a}`), `${page}: ${q}`).toBeGreaterThan(at);
        at = said.indexOf(`${q}${a}`);
        for (const other of also ?? []) expect(said, page).not.toContain(other);
      }
    }
  });
  for (const { page, id, q, a } of asked) if (PROOFS[id] !== undefined) it(`${page} ${id}: ${q} ${a}`, () => {
    const proof = PROOFS[id]!;
    expect(proof.says, "the way the answer goes").toBe(saysOf(a));
    proof.run();
  });
});
