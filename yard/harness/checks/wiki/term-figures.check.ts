// wiki.term-figures (the YARD kit's design 2.6; row LN4001): a term's numbers against what the engine says. The engine's
// own words render every number from the game's tuning and tables (core text: a card's words at its tier, a trophy's, a
// foe's moves, a status's note, a module's rules), so each figure a sentence of a term's popout or page gives must be
// one the things that sentence rests on say: the term's rules and its status's note, for the run's money what a won
// fight pays (the pack's `economy.gold`), for a day off what it gives (`restHeal`, `studyUpgrades`), and what the sentence itself names (a card, trophy or foe by its name, a
// status by its term). A figure none of them says was typed, and is a fault; so is a figure in a sentence that rests on
// nothing.
//
// A figure is a number written in digits (a percent's number too) or in words, zero to twenty, "twice", and a share in
// words ("half", "a third", "a quarter", "three quarters"). A figure is held to its sentence's sources, never to every
// maker's and reader's words: those say many numbers of their own, and a typed number one of them happened to say passed
// (the verifier of 2026-12-19: the Beast's bar "3 health for each bar short", where the rule says 2, passed on I Bet I
// Can's "3 more"). Two figures of one sentence's sources may still back each other's place: the check reads numbers,
// not what they count.
//
// The same reading holds the term's ids to the game: a rule id, card, trophy, foe or status a term names that the game
// has none of is a fault (a typo there was dropped without a sound by the ask file and the glossary).

import type { Game } from "../../../packages/core/src/index.ts";
import type { GameTerms, Question, Ref } from "../../../packages/wiki/src/registry.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import { WIKI_WORDS, TERM_STAGES, TRUE_TO_ENGINE, noRegistry, some, termsFor, verdictOf } from "./terms-read.ts";

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
// "once" is left out: "Once played, it is out" says no figure (the third game's Used up, 2026-12-19).
const ALSO: Readonly<Record<string, number>> = { twice: 2 };

/** A share in words, as a fraction: "half" 1/2, "third" 1/3 ("two thirds" 2/3), "quarter" 1/4 ("three quarters" 3/4). */
const SHARES: Readonly<Record<string, number>> = { half: 2, halves: 2, third: 3, thirds: 3, quarter: 4, quarters: 4 };

/** The figures a text gives: numbers written in digits, shares as fractions ("1/4"). */
export function figuresIn(text: string): string[] {
  const out: string[] = [];
  const add = (n: string) => void (out.includes(n) ? null : out.push(n));
  for (const m of text.matchAll(/(?<![\w.])\d+(?:\.\d+)?(?![\w])|\b[A-Za-z]+\b/g)) {
    const w = m[0].toLowerCase();
    if (SHARES[w] !== undefined) {
      const before = /([A-Za-z]+)\s+$/.exec(text.slice(0, m.index))?.[1]?.toLowerCase() ?? "";
      const k = WORDS.indexOf(before);
      add(`${k > 1 && w.endsWith("s") ? k : 1}/${SHARES[w]}`);
      continue;
    }
    const n = /^\d/.test(w) ? String(Number(w)) : WORDS.includes(w) ? String(WORDS.indexOf(w)) : ALSO[w] !== undefined ? String(ALSO[w]) : null;
    if (n !== null) add(n);
  }
  return out;
}

/** A term's popout, page and answered questions as sentences, each once. */
const sentencesOf = (t: { readonly short: string; readonly page: readonly string[] }, questions: readonly Question[]): string[] =>
  [...new Set([t.short, ...t.page, ...questions.flatMap((x) => [x.q, x.a])].flatMap((l) => l.split(/(?<=[.!?])\s+/)).filter((x) => x.trim() !== ""))];

/** One term's figures that none of the sources of the sentence giving it says, and the most sources one such sentence rests on. */
export type FigureMiss = { readonly term: string; readonly name: string; readonly figures: readonly string[]; readonly sources: number };

/** One id a term names that the game has nothing of. */
export type UnknownId = { readonly term: string; readonly name: string; readonly what: string };

/** Every term's figures held to the sources of its sentences, and every id it names held to the game. */
export async function figureMisses(game: Game, terms: GameTerms, title?: string): Promise<{ readonly misses: FigureMiss[]; readonly unknown: UnknownId[]; readonly examined: number }> {
  const { goldText, modulesOf, moneyWord, relicText, rulesOf, statusTableOf, wordsOf } = await import("../../../packages/core/src/index.ts");
  const { statusNote } = await import("../../../packages/protocol/src/index.ts");
  const { compileTerms, findTerms, termIdOf } = await import("../../../packages/wiki/src/registry.ts");
  const { findHits, formMatchers } = await import("../../../packages/wiki/src/match.ts");
  const { termsOf } = await import("../../../packages/wiki/src/game-terms.ts");
  const { cardTiers, foeMoves, wikiVoice } = await import("../../../packages/wiki/src/said.ts");
  const rules = new Map(modulesOf(game).flatMap((m) => rulesOf(game, m).map((r) => [r.id, r.text] as const)));
  const w = wordsOf(game);
  const notes = new Map(statusTableOf(game).map((d) => [termIdOf(d.id), statusNote(d, w)] as const));
  const tc = wikiVoice(game);
  const c = game.content;
  // What a won fight pays by its tier, which the run's money rests on and no rule says ("A Hard fight pays 5 to 7 more").
  const money = moneyWord(w).toLowerCase();
  const pays = Object.values(c.economy.gold).map((g) => goldText(g));
  // What a day off gives, which no rule of a module says: the share of health a rest heals and the cards a study raises.
  const off = [w.dayOffName.rest, w.dayOffName.study].map((x) => x.toLowerCase());
  const gives = [`${c.economy.restHeal / 100}% ${c.economy.studyUpgrades}`];
  const textOf = (r: Ref): string[] | null => {
    switch (r.kind) {
      case "card": {
        const def = c.cards[r.id as keyof typeof c.cards];
        return def === undefined ? null : cardTiers(game, def).map((t) => t.text);
      }
      case "trophy": {
        const def = c.relics[r.id as keyof typeof c.relics];
        return def === undefined ? null : [relicText(tc, def)];
      }
      case "foe": {
        const def = c.enemies[r.id as keyof typeof c.enemies];
        return def === undefined ? null : foeMoves(game, def).map((m) => m.text);
      }
      case "status": {
        const n = notes.get(termIdOf(r.id));
        return n === undefined ? null : [n];
      }
      case "rule": {
        const t = rules.get(r.id);
        return t === undefined ? null : [t];
      }
    }
  };
  // The things a sentence may name, by their names: a thing named as the game is (the Beast's card Everybody Back In) too.
  const things: { readonly ref: Ref; readonly matchers: RegExp[] }[] = [
    ...Object.values(c.cards).map((d) => ({ ref: { kind: "card", id: d.id } as Ref, name: d.name })),
    ...Object.values(c.relics).map((d) => ({ ref: { kind: "trophy", id: d.id } as Ref, name: d.name })),
    ...Object.values(c.enemies).map((d) => ({ ref: { kind: "foe", id: d.id } as Ref, name: d.name })),
  ].map((x) => ({ ref: x.ref, matchers: formMatchers([x.name], x.name === title ? undefined : title) }));
  const all = termsOf(game, terms);
  const compiled = compileTerms(all, title);
  const misses: FigureMiss[] = [];
  const unknown: UnknownId[] = [];
  let examined = 0;
  for (const t of all.terms) {
    for (const id of t.rules) if (!rules.has(id)) unknown.push({ term: t.id, name: t.name, what: `the rule ${id}` });
    for (const r of [...t.makes, ...t.reads]) if (textOf(r) === null) unknown.push({ term: t.id, name: t.name, what: `the ${r.kind} ${r.id}` });
    const names = [t.name, ...(t.forms ?? [])].map((f) => f.toLowerCase());
    const own = [...t.rules.map((id) => rules.get(id) ?? ""), notes.get(t.id) ?? "", ...(names.includes(money) ? pays : []), ...(names.some((f) => off.includes(f)) ? gives : [])].filter((x) => x !== "");
    const out: string[] = [];
    let most = 0;
    for (const sentence of sentencesOf(t, terms.questions?.[`t:${t.id}`] ?? [])) {
      const said = figuresIn(sentence);
      if (said.length === 0) continue;
      examined += said.length;
      const named = [
        ...findHits(things, sentence).flatMap((h) => textOf(h.term.ref) ?? []),
        ...findTerms(compiled, sentence).flatMap((h) => (h.term.id !== t.id && notes.has(h.term.id) ? [notes.get(h.term.id)!] : [])),
      ];
      const sources = [...own, ...named];
      const backed = new Set(sources.flatMap(figuresIn));
      for (const f of said) if (!backed.has(f) && !out.includes(f)) out.push(f);
      if (said.some((f) => !backed.has(f))) most = Math.max(most, sources.length);
    }
    if (out.length > 0) misses.push({ term: t.id, name: t.name, figures: out, sources: most });
  }
  return { misses, unknown, examined };
}

/** The misses as faults, one a term. */
export function figureFaults(misses: readonly FigureMiss[], file: string): Fault[] {
  return misses.map((m) => ({
    code: m.sources === 0 ? "wiki.figure-unheld" : "wiki.figure-unbacked",
    path: `${file}#${m.term}`,
    message:
      m.sources === 0
        ? `${m.name} says ${some(m.figures)} in a sentence that rests on nothing that could hold the figure: the term names no rule and has no note, and the sentence names no card, trophy, foe or status`
        : `${m.name} says ${some(m.figures)}, which none of the ${m.sources} rules, notes and things named it rests on says`,
    row: TRUE_TO_ENGINE,
    fix: "read the figure from the game's tuning or tables where the term is written, and name the rule that states it in the term's rules (or the card, trophy or foe whose number it is in the sentence)",
  }));
}

/** The ids a term names that the game has none of, as faults, one an id. */
export function unknownFaults(unknown: readonly UnknownId[], file: string): Fault[] {
  return unknown.map((u) => ({
    code: "wiki.unknown-id",
    path: `${file}#${u.term}`,
    message: `${u.name} names ${u.what}, which the game has none of: its page drops the link without a word`,
    row: TRUE_TO_ENGINE,
    fix: "name the id as the game's content or its module's rules write it",
  }));
}

const check: Check = {
  id: "wiki.term-figures",
  rows: [TRUE_TO_ENGINE],
  level: "data",
  cls: "gate",
  side: WIKI_WORDS,
  stages: [...TERM_STAGES],
  plants: ["wiki.figure-typed"],
  needs: "each figure a term of `yard/games/<game>/wiki/terms.ts` gives is read from the game's tuning or tables, and the term names the rules that state it; every id it names is the game's.",
  async run(game, ctx): Promise<Verdict> {
    const { terms, title, file } = await termsFor(ctx);
    if (terms === null) return noRegistry(check, ctx, file);
    const r = await figureMisses(game, terms, title);
    const figures = figureFaults(r.misses, file);
    const faults = [...figures, ...unknownFaults(r.unknown, file)];
    return verdictOf(
      check,
      ctx,
      faults,
      r.examined,
      `${r.examined} figures in the terms' popouts and pages, each held to its sentence's rules, notes and things named; ${figures.length === 0 ? "each one said there" : `${figures.length} terms give a figure nothing their sentence rests on says`}${r.unknown.length > 0 ? `; ${r.unknown.length} ids the game has none of` : ""}`,
    );
  },
};

export default check;
