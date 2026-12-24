// What a card's rules text marks (game.ts `CardFace.text`): each keyword the game defines (`GameWords.keywords`)
// prints bold with its meaning a tooltip away, and each `{glyph:<name>}` is drawn as the game's glyph, its
// title the tooltip. Pure, so a test reads it without a browser.
//
// A game that gives its terms (game.ts `GameWords.terms`; the YARD kit's design 2.1) has every marked word found by its
// registry (packages/wiki/src/registry.ts `findTerms`: the wiki's case and form rules, its things' names read first, no
// plural a form does not write), each a term with its page's id. A game that gives none has its keywords found as
// always: any case, a plural s.

import type { CompiledTerms } from "../../../../wiki/src/registry.ts";
import { findTerms } from "../../../../wiki/src/registry.ts";

/** A marked word: its name, what it means, and for a game's term its id (the wiki page's address, `t:<term>`). */
export type Keyword = { readonly name: string; readonly meaning: string; readonly term?: string };

/** Where a text's marked words come from: the game's keywords (name to meaning), or its compiled terms. */
export type WordSource = Readonly<Record<string, string>> | CompiledTerms;

const isTerms = (s: WordSource): s is CompiledTerms => typeof (s as Partial<CompiledTerms>).byId === "object" && Array.isArray((s as Partial<CompiledTerms>).terms);

export type TextPart =
  | { readonly t: "text"; readonly text: string }
  | { readonly t: "keyword"; readonly text: string; readonly keyword: Keyword }
  | { readonly t: "glyph"; readonly name: string };

const GLYPH = /\{glyph:([a-z0-9][a-z0-9-]*)\}/g;

const escape = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The keywords in a run of text, leftmost first and longest first where two start together, never overlapping. */
export function keywordsIn(text: string, keywords: Readonly<Record<string, string>>): { readonly start: number; readonly end: number; readonly keyword: Keyword }[] {
  const hits: { start: number; end: number; keyword: Keyword }[] = [];
  const names = Object.keys(keywords).sort((a, b) => b.length - a.length);
  for (const name of names) {
    // A word on its own, any case, with a plural s.
    const re = new RegExp(`(?<![\\w-])${escape(name)}s?(?![\\w-])`, "gi");
    for (const m of text.matchAll(re)) {
      const start = m.index;
      const end = start + m[0].length;
      if (hits.some((h) => start < h.end && h.start < end)) continue;
      hits.push({ start, end, keyword: { name, meaning: keywords[name]! } });
    }
  }
  return hits.sort((a, b) => a.start - b.start);
}

/** The marked words of a run of text, from either source: a game's terms by its registry, else its keywords. */
export function markedIn(text: string, source: WordSource): { readonly start: number; readonly end: number; readonly keyword: Keyword }[] {
  if (!isTerms(source)) return keywordsIn(text, source);
  return findTerms(source, text).map((h) => ({ start: h.start, end: h.end, keyword: { name: h.term.name, meaning: h.term.short, term: h.term.id } }));
}

/**
 * The texts read so far, by where their words come from. A game's terms are some hundred forms and names, each looked for
 * in the whole text, and every card on the page is drawn again at every step: read anew each time, the words were four
 * tenths of the scripts' time as a fight opened. The oldest goes when there are more than `READ_MAX`.
 */
const read = new WeakMap<WordSource, Map<string, readonly TextPart[]>>();
const READ_MAX = 2000;

/** Rules text as parts to draw: plain runs, keywords and glyphs, in reading order. */
export function textParts(text: string, keywords: WordSource): readonly TextPart[] {
  let texts = read.get(keywords);
  if (texts === undefined) read.set(keywords, (texts = new Map()));
  const known = texts.get(text);
  if (known !== undefined) return known;
  const parts = partsOf(text, keywords);
  if (texts.size >= READ_MAX) texts.delete(texts.keys().next().value!);
  texts.set(text, parts);
  return parts;
}

/** Where a text's marked words stand in it. */
export function wordsMarked(text: string, source: WordSource): { readonly start: number; readonly end: number }[] {
  let at = 0;
  return textParts(text, source).flatMap((p) => {
    const start = at;
    at += p.t === "glyph" ? `{glyph:${p.name}}`.length : p.text.length;
    return p.t === "keyword" ? [{ start, end: at }] : [];
  });
}

function partsOf(text: string, keywords: WordSource): TextPart[] {
  const out: TextPart[] = [];
  let at = 0;
  for (const m of text.matchAll(GLYPH)) {
    out.push(...wordParts(text.slice(at, m.index), keywords));
    out.push({ t: "glyph", name: m[1]! });
    at = m.index + m[0].length;
  }
  out.push(...wordParts(text.slice(at), keywords));
  return out;
}

/** A no-break space: a line never breaks at it. */
const NBSP = "\u00a0";

/**
 * What no line begins with: a number a sentence ends or stops on ("Frighten it 2."), and the end of what something counts
 * to now ("(4 now)", "(? now)"). The space before it is one no line breaks at (as asked, both 2026-12-24).
 */
export const STOPS_ON = /^(?:[+\u2212-]?\d+[.,;:!?)]|now\))/;

/**
 * Plain runs and keywords, each keyword joined to the number it takes by a space a line never breaks at, before it
 * ("Gain 4 Block") or after it ("Loud 2"), so a card's number is never read alone (ask T7-keyword-break: "LOUD / 2." and
 * "Gain 4 / BLOCK." on a reward card).
 */
function wordParts(text: string, keywords: WordSource): TextPart[] {
  const hits = markedIn(text, keywords);
  const joined = text.split("");
  for (const h of hits) {
    if (/\d $/.test(text.slice(0, h.start))) joined[h.start - 1] = NBSP;
    if (/^ \d/.test(text.slice(h.end))) joined[h.end] = NBSP;
  }
  joined.forEach((c, i) => void (c === " " && STOPS_ON.test(text.slice(i + 1, i + 9)) && (joined[i] = NBSP)));
  const t = joined.join("");
  const out: TextPart[] = [];
  let at = 0;
  for (const h of hits) {
    if (h.start > at) out.push({ t: "text", text: t.slice(at, h.start) });
    out.push({ t: "keyword", text: t.slice(h.start, h.end), keyword: h.keyword });
    at = h.end;
  }
  if (at < t.length) out.push({ t: "text", text: t.slice(at) });
  return out;
}

/** A glyph with the text touching it, drawn as one run a line never breaks inside. */
export type GlyphGroup = { readonly t: "group"; readonly parts: readonly TextPart[] };

/** The run at a text's end and at its start with no space a line may break at (a no-break space is not one). */
const RUN_END = /[^ \t\n\r]*$/;
const RUN_START = /^[^ \t\n\r]*/;

/**
 * The parts with each glyph and the text that touches it with no breaking space between gathered into one group, so a
 * line breaks only at a space (ask T7-glyph-break: a browser breaks before and after an inline picture whatever character
 * touches it, a word joiner or a no-break space included, so a dig glyph ended one line and its "4" began the next). A
 * keyword is never pulled into a group.
 */
export function glyphGroups(parts: readonly TextPart[]): (TextPart | GlyphGroup)[] {
  const out: (TextPart | GlyphGroup)[] = [];
  let group: TextPart[] | null = null;
  const close = () => {
    if (group !== null) out.push({ t: "group", parts: group });
    group = null;
  };
  for (const p of parts) {
    if (p.t === "glyph") {
      if (group === null) {
        group = [];
        const last = out.at(-1);
        const run = last?.t === "text" ? RUN_END.exec(last.text)![0] : "";
        if (last?.t === "text" && run !== "") {
          const before = last.text.slice(0, last.text.length - run.length);
          if (before === "") out.pop();
          else out[out.length - 1] = { t: "text", text: before };
          group.push({ t: "text", text: run });
        }
      }
      group.push(p);
    } else if (p.t === "text" && group !== null) {
      const run = RUN_START.exec(p.text)![0];
      if (run !== "") (group as TextPart[]).push({ t: "text", text: run });
      const rest = p.text.slice(run.length);
      if (rest !== "") {
        close();
        out.push({ t: "text", text: rest });
      }
    } else {
      close();
      out.push(p);
    }
  }
  close();
  return out;
}

/** The text as a screen reader and a word count read it: each glyph by its title. */
export function plainText(text: string, title: (glyph: string) => string): string {
  return text.replace(GLYPH, (_, name: string) => title(name));
}
