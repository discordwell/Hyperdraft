// wiki.rule-word (the YARD kit's design 2.6; row LN473, the owner 2026-12-19: "mechanics should be keyworded"): a word
// in player text that reads like a rule and is no term is a finding. A word reads like a rule when it is
//
// - a status's name, or the name a module gives one of its counts (core `CountDef.name`), in any text a player reads;
// - a word a module rule defines: one it puts in quotes or in bold, of three words at most ('"Next" is the block just
//   right of a card'), wherever player text says it;
// - a word capitalised inside a sentence of a card, a trophy, a foe's move, a status's note or a rule, that is no name
//   of the game's (a card's, trophy's, foe's, fight's, person's or act's, the hero's, the title). The content's told
//   lines are read for the first two only: a story names places and people no table holds.
//
// A word inside any term's hit is a term's, and a word inside a name is a name's (said.ts `namesOf`: a foe's moves, a
// name without its "The", a plural). A word some term covers anywhere is the term's, its other uses that term's forms to
// widen: a finding is a word no term covers at all, one a word, with the places it stands.

import type { Game } from "../../../packages/core/src/index.ts";
import type { GameTerms } from "../../../packages/wiki/src/registry.ts";
import type { Check, Fault, Verdict } from "../types.ts";
import { KEYWORDED, WIKI_WORDS, TERM_STAGES, noRegistry, some, termsFor, verdictOf } from "./terms-read.ts";

/** Why a word reads like a rule. */
export type RuleWordKind = "status" | "count" | "rule word" | "capitalised";

/** One word that reads like a rule and is no term, with every place it stands. */
export type RuleWord = { readonly word: string; readonly kind: RuleWordKind; readonly places: readonly string[] };

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** A word or phrase as written, its first letter in either case when it is lower case. */
const phrase = (w: string): RegExp => {
  const first = w.charAt(0);
  const head = first.toLowerCase() === first && first.toUpperCase() !== first ? `[${first}${first.toUpperCase()}]` : escape(first);
  return new RegExp(`(?<![\\w-])${head}${escape(w.slice(1))}(?![\\w-])`, "g");
};
/** A name as written, or its plural ("Picks"). */
const named = (w: string): RegExp => new RegExp(`(?<![\\w-])${escape(w)}(?:e?s)?(?![\\w-])`, "g");
/** A word a rule defines, its first letter in either case: a rule quotes it at a sentence's start ('"Next" is the block'). */
const either = (w: string): RegExp => phrase(`${w.charAt(0).toLowerCase()}${w.slice(1)}`);

/** The words a module rule defines: in quotes or in bold, three words at most. */
export function definedWords(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/\*\*([^*]+)\*\*|["“]([^"”]+)["”]/g)) {
    const w = (m[1] ?? m[2]!).trim().replace(/[.,;:!?]+$/, "");
    if (w !== "" && w.split(/\s+/).length <= 3 && !out.includes(w)) out.push(w);
  }
  return out;
}

/** Where a sentence starts before `at`: the text's start, or only spaces, quotes and brackets since an end mark. */
const startsSentence = (text: string, at: number): boolean => /(^|[.!?:;—–\n(])[\s"“'‘(]*$/.test(text.slice(0, at));

/** Every word of the game's player text that reads like a rule and that no term covers, by the word. */
export async function ruleWords(game: Game, terms: GameTerms, title?: string): Promise<{ readonly words: RuleWord[]; readonly examined: number }> {
  const { modulesOf, rulesOf, statusTableOf } = await import("../../../packages/core/src/index.ts");
  const { compileTerms, findTerms } = await import("../../../packages/wiki/src/registry.ts");
  const { termsOf } = await import("../../../packages/wiki/src/game-terms.ts");
  const { namesOf, playerSaid } = await import("../../../packages/wiki/src/said.ts");
  const c = compileTerms(termsOf(game, terms), title);
  const names = namesOf(game, title).map(named);
  const sought: { readonly word: string; readonly kind: RuleWordKind; readonly re: RegExp }[] = [
    ...statusTableOf(game).map((d) => ({ word: d.name, kind: "status" as const, re: phrase(d.name) })),
    ...modulesOf(game).flatMap((m) => (m.counts ?? []).map((n) => ({ word: n.name, kind: "count" as const, re: phrase(n.name) }))),
    ...modulesOf(game).flatMap((m) => rulesOf(game, m).flatMap((r) => definedWords(r.text).map((w) => ({ word: w, kind: "rule word" as const, re: either(w) })))),
  ];
  const found = new Map<string, { word: string; kind: RuleWordKind; places: string[] }>();
  // A word some term covers somewhere is a term's: its other uses are the term's forms to widen, never a rule word.
  const keyed = new Set<string>();
  const note = (word: string, kind: RuleWordKind, where: string): void => {
    const key = word.toLowerCase();
    const got = found.get(key) ?? { word, kind, places: [] };
    if (!got.places.includes(where)) got.places.push(where);
    found.set(key, got);
  };
  const said = playerSaid(game);
  for (const s of said) {
    const covered = findTerms(c, s.text).map((h) => [h.start, h.end] as const);
    const inside = (a: number, b: number, spans: readonly (readonly [number, number])[]) => spans.some(([x, y]) => a < y && b > x);
    for (const w of sought)
      for (const m of s.text.matchAll(w.re)) {
        if (inside(m.index, m.index + m[0].length, covered)) keyed.add(w.word.toLowerCase());
        else note(w.word, w.kind, s.where);
      }
    if (s.ref === null) continue;
    const isName = names.flatMap((re) => [...s.text.matchAll(re)].map((m) => [m.index, m.index + m[0].length] as const));
    let run: { start: number; end: number } | null = null;
    const close = () => {
      if (run !== null) note(s.text.slice(run.start, run.end).replace(/['’]s$/, ""), "capitalised", s.where);
      run = null;
    };
    for (const m of s.text.matchAll(/(?<![\w'’-])[A-Z][a-z][\w'’-]*/g)) {
      const end = m.index + m[0].length;
      if (inside(m.index, end, covered)) keyed.add(m[0].toLowerCase());
      const mid = !startsSentence(s.text, m.index) && !inside(m.index, end, covered) && !inside(m.index, end, isName);
      if (!mid) {
        close();
        continue;
      }
      if (run !== null && /^\s+$/.test(s.text.slice(run.end, m.index))) run.end = end;
      else {
        close();
        run = { start: m.index, end };
      }
    }
    close();
  }
  return { words: [...found].filter(([k]) => !keyed.has(k)).map(([, w]) => w), examined: said.length };
}

const KIND_SAYS: Readonly<Record<RuleWordKind, string>> = {
  status: "a status's name",
  count: "the name of a count the screen shows",
  "rule word": "a word a rule defines",
  capitalised: "capitalised inside a sentence, and no name of the game's",
};

/** The rule words as faults, one a word. */
export function ruleWordFaults(words: readonly RuleWord[], file: string): Fault[] {
  return words.map((w) => ({
    code: "wiki.rule-word",
    path: w.places[0]!,
    message: `"${w.word}" reads like a rule (${KIND_SAYS[w.kind]}) and is no term: it stands in ${some(w.places, 3)}`,
    row: KEYWORDED,
    fix: `state it as a term in ${file} with the forms the game writes it in, or write it as plain words where it is no rule's`,
  }));
}

const check: Check = {
  id: "wiki.rule-word",
  rows: [KEYWORDED],
  level: "data",
  cls: "gate",
  side: WIKI_WORDS,
  stages: [...TERM_STAGES],
  plants: ["wiki.rule-word-unkeyed"],
  needs: "every word of the game's text that reads like a rule (a status, a count the screen names, a word a rule quotes, a word capitalised inside a sentence that is no name) is a term of `yard/games/<game>/wiki/terms.ts`.",
  async run(game, ctx): Promise<Verdict> {
    const { terms, title, file } = await termsFor(ctx);
    if (terms === null) return noRegistry(check, ctx, file);
    const r = await ruleWords(game, terms, title);
    const faults = ruleWordFaults(r.words, file);
    return verdictOf(check, ctx, faults, r.examined, `${r.examined} sentences of player text read for statuses, counts, rules' own words and capitals inside a sentence; ${faults.length === 0 ? "each such word a term" : `${faults.length} words no term covers: ${some(r.words.map((w) => w.word), 6)}`}`);
  },
};

export default check;
