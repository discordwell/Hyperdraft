// Every answer the wiki gives to a player's question (wiki/questions.ts), played: a question with no proof fails, a proof
// of no question fails, and an answer the engine belies fails by the question's own words. The proofs are
// test/questions/*.ts, written with test/helpers/proof.ts.

import { describe, expect, it } from "vitest";
import type { EnemyDef } from "../../../packages/core/src/index.ts";
import { runExample } from "../../../packages/core/src/index.ts";
import { parseAskFile } from "../../../packages/shell/src/wiki/ask.ts";
import { questionAsked } from "../../../packages/shell/src/wiki/questions.ts";
import { shellAskFile } from "../../../packages/wiki/src/ask.ts";
import { compileTerms } from "../../../packages/wiki/src/registry.ts";
import { game } from "../content/index.ts";
import { UNDEALT } from "../content/undealt.ts";
import { game as played } from "./helpers/as-it-was.ts";
import { QUESTIONS } from "../wiki/questions.ts";
import { terms } from "../wiki/terms.ts";
import type { Proof, Proofs } from "./helpers/proof.ts";
import { exampleOf } from "./helpers/proof.ts";
import { PROOFS as AGAINST } from "./questions/against.ts";
import { PROOFS as ASKED } from "./questions/asked.ts";
import { PROOFS as BASICS } from "./questions/basics.ts";
import { PROOFS as FINDS } from "./questions/finds.ts";
import { PROOFS as FIRST } from "./questions/first.ts";
import { PROOFS as TOGETHER } from "./questions/together.ts";

const FILES: readonly Proofs[] = [BASICS, FIRST, TOGETHER, AGAINST, ASKED, FINDS];
const PROOFS: Proofs = Object.assign({}, ...FILES);
const asked = Object.entries(QUESTIONS).flatMap(([page, qs]) => qs.map((q) => ({ page, ...q })));
const twice = (xs: readonly string[]): readonly string[] => xs.filter((x, i) => xs.indexOf(x) !== i);

/** The way an answer goes, by its first word. */
const saysOf = (a: string): Proof["says"] => (/^Yes\b/.test(a) ? "yes" : /^No\b/.test(a) ? "no" : "fact");

describe("the questions a page answers, each answer played", () => {
  it("each question has one id, one proof, and each proof a question", () => {
    const ids = asked.map((x) => x.id);
    expect(twice(ids), "ids given twice").toEqual([]);
    expect(twice(FILES.flatMap((f) => Object.keys(f))), "proved twice").toEqual([]);
    expect(ids.filter((id) => !(id in PROOFS)), "questions with no proof").toEqual([]);
    expect(Object.keys(PROOFS).filter((id) => !ids.includes(id)), "proofs of no question").toEqual([]);
  });

  it("each way of asking finds its own question, on a page the wiki has", () => {
    // It throws for a page the wiki does not hold.
    const file = parseAskFile(JSON.parse(JSON.stringify(shellAskFile(game, "beast", "Everybody Back In", terms))))!;
    // As a player finds them who has come to the last act, whose pages are held back until then.
    const pages = [...file.pages, ...(file.later ?? []), ...(file.met ?? [])];
    const compiled = compileTerms(terms, "Everybody Back In");
    // A card that no run is offered any more has no page, and nobody is sent to its questions (2026-12-25).
    const wrong = asked.filter((x) => x.page in terms.questions!).flatMap((x) => [x.q, ...(x.also ?? [])].flatMap((q) => { const got = questionAsked(q, pages, compiled)?.question.id; return got === x.id ? [] : [`${q} (${x.id}) finds ${got ?? "nothing"}`]; }));
    expect(wrong).toEqual([]);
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
        expect(runExample(played, exampleOf(id, q, p)).failures).toEqual([]);
      }
      await proof.run?.();
    });
  }
});

describe("the wiki's own words", () => {
  // Regression (2026-12-22): a proposed answer to "How many acts are there?" named the last act, which the wiki keeps for
  // the player to find (packages/wiki/src/ask.ts `spoilerFoe`), and nothing held the pages or the answers to it.
  it("never name a thing, a room or the place of the last act, but on that act's own pages", () => {
    const acts = game.content.acts;
    const last = acts.reduce((a, b) => (b.act > a.act ? b : a));
    const firstAct = (e: EnemyDef): number => (e.acts.length === 0 ? 0 : Math.min(...e.acts));
    const late = Object.values(game.content.enemies as Readonly<Record<string, EnemyDef>>).filter((e, _, all) => firstAct(e) === last.act && !all.some((x) => x.name === e.name && firstAct(x) < last.act && !UNDEALT.includes(x.id)));
    const cases = Object.values(game.content.cases).filter((c) => c.act === last.act);
    const hidden = [last.name.replace(/^The /, ""), ...late.map((e) => e.name), ...cases.map((c) => c.name)];
    expect(hidden.length).toBeGreaterThan(20);
    const said = [
      ...terms.terms.flatMap((t) => [t.short, ...t.page].map((x) => `${t.id}: ${x}`)),
      ...asked.filter(({ page }) => !late.some((e) => page === `e:${e.id}`)).flatMap((x) => [x.q, x.a, ...(x.also ?? [])].map((s) => `${x.id}: ${s}`)),
    ];
    const named = said.flatMap((x) => hidden.filter((n) => new RegExp(`(?<![\\w-])${n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\w-])`).test(x)).map((n) => `${n} in ${x}`));
    expect(named).toEqual([]);
  });
});
