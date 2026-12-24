// A card's text on a page, its words that open marked.

import { useSyncExternalStore } from "react";
import type { bits as cut } from "./explain.ts";

type Cut = typeof cut;
/** What a word means is the wiki's, and that comes behind the title (`client/rest.tsx`): until then no word opens, and the text stands as it is. */
let bits: Cut | null = null; const told = new Set<() => void>(), now = (): Cut | null => bits;
export const wordsAre = (cuts: Cut): void => { bits = cuts; for (const t of told) t(); };
const hear = (t: () => void): (() => void) => { told.add(t); return () => told.delete(t); };

export function Said({ text }: { readonly text: string }) {
  const cuts = useSyncExternalStore(hear, now, now);
  return cuts === null ? <>{text}</> : <>{cuts(text).map((b, i) => (b.word === null ? b.text : <span key={i} data-word={b.word}>{b.text}</span>))}</>;
}
