// The words on a card that carry a rule, and what each of them means. What it means is the wiki's own sentence
// (wiki/fight.ts); nothing is explained here a second time. It comes with the wiki (`client/handbook/all.tsx`), and whoever shows a text asks `said.tsx`.

import { findHits, formMatchers } from "../../../../packages/wiki/src/match.ts";
import { WORDS } from "../../wiki/fight.ts";
import { pieces, RULE_LIST } from "../../wiki/pages.ts";
import type { Moment } from "./moment.ts";

/** The words that open wherever they stand on a card. "held" and "caught" were asked for so by the lead, 2026-12-23; the others carry a rule as they do. */
export const OPENS = ["held", "caught", "pull", "squeeze", "slip", "let-go", "tire", "limp", "place", "drift", "spent", "wreck", "shell", "bleed", "blunt", "holdsOn", "comesBack", "givesOrders"] as const;
const opens: ReadonlySet<string> = new Set(OPENS);
/** What the wiki says of a word, among those of the fight or of the whole way: a wreck is a thing of both. */
const wordOf = (word: string): { readonly name: string; readonly short: string; readonly forms: readonly string[]; readonly inFight?: readonly string[] | undefined } | undefined => WORDS[word] ?? RULE_LIST.find((r) => r.id === word);

export type Bit = { readonly text: string; /** Its id among the wiki's words; null: it says nothing by itself. */ readonly word: string | null };
const terms = OPENS.flatMap((word) => { const it = wordOf(word); return it === undefined ? [] : [{ word, matchers: formMatchers([...it.forms, ...(it.inFight ?? [])]) }]; });
/** "wreck, missile and caught ship" is one thing to the wiki, and has three words in it that open. */
function* within(text: string, to: string | null): Generator<Bit> {
  if (to === null || !to.startsWith("t:")) return yield { text, word: null };
  if (opens.has(to.slice(2))) return yield { text, word: to.slice(2) };
  let at = 0;
  for (const h of to === "t:thing" ? findHits(terms, text) : []) {
    yield { text: text.slice(at, h.start), word: null };
    yield { text: text.slice(h.start, h.end), word: h.term.word };
    at = h.end;
  }
  yield { text: text.slice(at), word: null };
}
const cut = new Map<string, readonly Bit[]>();
/** A text in pieces, those that open marked. */
export function bits(text: string): readonly Bit[] {
  let it = cut.get(text);
  if (it === undefined) {
    const all: Bit[] = [];
    for (const b of pieces(text, undefined, true).flatMap((p) => [...within(p.text, p.to)])) {
      const last = all.at(-1);
      if (b.word === null && last?.word === null) all[all.length - 1] = { text: last.text + b.text, word: null };
      else if (b.text !== "") all.push(b);
    }
    cut.set(text, (it = all));
  }
  return it;
}

export type Meaning = { readonly name: string; readonly says: string; /** Its numbers at this moment, a line each. */ readonly now: readonly string[] };
export function meaning(word: string, now?: Moment): Meaning | null {
  const it = wordOf(word);
  return it === undefined ? null : { name: it.name, says: it.short, now: now?.(word) ?? [] };
}
