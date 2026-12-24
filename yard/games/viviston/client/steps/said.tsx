// A card's text on a page, its words that open marked.

import { useSyncExternalStore } from "react";
import type { Bit, bits as cut, Meaning, meaning as means } from "./explain.ts";
import type { Moment } from "./moment.ts";

/** What the wiki has to say of a card's words: its text cut at those that open, and what each of them means. */
type Speaks = { readonly bits: typeof cut; readonly meaning: typeof means };
/** That comes behind the page (`client/handbook/all.tsx`): until then no word opens, and the text stands as it is. */
let speaks: Speaks | null = null; const told = new Set<() => void>(), now = (): Speaks | null => speaks;
export const wordsAre = (all: Speaks): void => { speaks = all; for (const t of told) t(); };
export const bits = (text: string): readonly Bit[] => speaks?.bits(text) ?? [{ text, word: null }];
export const meaning = (word: string, at?: Moment): Meaning | null => speaks?.meaning(word, at) ?? null;
const hear = (t: () => void): (() => void) => { told.add(t); return () => told.delete(t); };

export function Said({ text }: { readonly text: string }) {
  const by = useSyncExternalStore(hear, now, now);
  return by === null ? <>{text}</> : <>{by.bits(text).map((b, i) => (b.word === null ? b.text : <span key={i} data-word={b.word}>{b.text}</span>))}</>;
}
