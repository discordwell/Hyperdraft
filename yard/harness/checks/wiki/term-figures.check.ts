// wiki.term-figures (the YARD kit's design 2.6; row LN4001): a term's numbers against what the engine says. The engine's
// own words render every number from the game's tuning and tables (core text: a card's words at its tier, a trophy's, a
// foe's moves, a status's note, a module's rules), so each figure a term's popout or page gives must be one of the
// figures the things it rests on say: its rules, its makers and readers at every tier, and its status's note. A figure
// none of them says was typed, and is a fault; so is a figure in a term that rests on nothing.
//
// A figure is a number written in digits (a percent's number too) or in words, zero to twenty, and "twice". The
// check holds each figure to the set of its sources' figures, not to the sentence that says it: a typed number that
// happens to be another of its sources' numbers passes.

import type { Game } from "../../../packages/core/src/index.ts";
import type { GameTerms, Ref } from "../../../packages/wiki/src/registry.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import { NOT_HELD, TERM_STAGES, TRUE_TO_ENGINE, noRegistry, some, termsFor, verdictOf } from "./terms-read.ts";

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
// "once" is left out: "Once played, it is out" says no figure (the third game's Used up, 2026-12-19).
const ALSO: Readonly<Record<string, number>> = { twice: 2 };

/** The figures a text gives, as numbers written in digits. */
export function figuresIn(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/(?<![\w.])\d+(?:\.\d+)?(?![\w])|\b[A-Za-z]+\b/g)) {
    const w = m[0].toLowerCase();
    const n = /^\d/.test(w) ? String(Number(w)) : WORDS.includes(w) ? String(WORDS.indexOf(w)) : ALSO[w] !== undefined ? String(ALSO[w]) : null;
    if (n !== null && !out.includes(n)) out.push(n);
  }
  return out;
}

/** One term's figures that none of its sources says, and the figures read. */
export type FigureMiss = { readonly term: string; readonly name: string; readonly figures: readonly string[]; readonly sources: number };

/** Every term's figures held to its sources' figures. */
export async function figureMisses(game: Game, terms: GameTerms): Promise<{ readonly misses: FigureMiss[]; readonly examined: number }> {
  const { modulesOf, relicText, rulesOf, statusTableOf, wordsOf } = await import("../../../packages/core/src/index.ts");
  const { statusNote } = await import("../../../packages/protocol/src/index.ts");
  const { termIdOf } = await import("../../../packages/wiki/src/registry.ts");
  const { termsOf } = await import("../../../packages/wiki/src/game-terms.ts");
  const { cardTiers, foeMoves, wikiVoice } = await import("../../../packages/wiki/src/said.ts");
  const rules = new Map(modulesOf(game).flatMap((m) => rulesOf(game, m).map((r) => [r.id, r.text] as const)));
  const w = wordsOf(game);
  const notes = new Map(statusTableOf(game).map((d) => [termIdOf(d.id), statusNote(d, w)] as const));
  const tc = wikiVoice(game);
  const textOf = (r: Ref): string[] => {
    switch (r.kind) {
      case "card": {
        const def = game.content.cards[r.id as keyof typeof game.content.cards];
        return def === undefined ? [] : cardTiers(game, def).map((t) => t.text);
      }
      case "trophy": {
        const def = game.content.relics[r.id as keyof typeof game.content.relics];
        return def === undefined ? [] : [relicText(tc, def)];
      }
      case "foe": {
        const def = game.content.enemies[r.id as keyof typeof game.content.enemies];
        return def === undefined ? [] : foeMoves(game, def).map((m) => m.text);
      }
      case "status":
        return [notes.get(termIdOf(r.id)) ?? ""];
      case "rule":
        return [rules.get(r.id) ?? ""];
    }
  };
  const misses: FigureMiss[] = [];
  let examined = 0;
  for (const t of termsOf(game, terms).terms) {
    const said = figuresIn([t.short, ...t.page].join("\n"));
    if (said.length === 0) continue;
    examined += said.length;
    const sources = [...t.rules.map((id) => rules.get(id) ?? ""), ...[...t.makes, ...t.reads].flatMap(textOf), notes.get(t.id) ?? ""].filter((x) => x !== "");
    const backed = new Set(sources.flatMap(figuresIn));
    const out = said.filter((f) => !backed.has(f));
    if (out.length > 0) misses.push({ term: t.id, name: t.name, figures: out, sources: sources.length });
  }
  return { misses, examined };
}

/** The misses as faults, one a term. */
export function figureFaults(misses: readonly FigureMiss[], file: string): Fault[] {
  return misses.map((m) => ({
    code: m.sources === 0 ? "wiki.figure-unheld" : "wiki.figure-unbacked",
    path: `${file}#${m.term}`,
    message:
      m.sources === 0
        ? `${m.name} says ${some(m.figures)} and rests on nothing that could hold the figure: it names no rule, maker or reader`
        : `${m.name} says ${some(m.figures)}, which none of the ${m.sources} rules, makers, readers and notes it rests on says`,
    row: TRUE_TO_ENGINE,
    fix: "read the figure from the game's tuning or tables where the term is written, and name the rule that states it in the term's rules",
  }));
}

const check: Check = {
  id: "wiki.term-figures",
  rows: [TRUE_TO_ENGINE],
  level: "data",
  cls: "gate",
  holds: NOT_HELD,
  stages: [...TERM_STAGES],
  plants: ["wiki.figure-typed"],
  needs: "each figure a term of `yard/games/<game>/wiki/terms.ts` gives is read from the game's tuning or tables, and the term names the rules that state it.",
  async run(game, ctx): Promise<Verdict> {
    const { terms, file } = await termsFor(ctx);
    if (terms === null) return noRegistry(check, ctx, file);
    const r = await figureMisses(game, terms);
    const faults = figureFaults(r.misses, file);
    return verdictOf(check, ctx, faults, r.examined, `${r.examined} figures in the terms' popouts and pages held to their rules', makers', readers' and notes' figures; ${faults.length === 0 ? "each one said there" : `${faults.length} terms give a figure nothing they rest on says`}`);
  },
};

export default check;
