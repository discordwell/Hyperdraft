// What a rule's word means, wherever a page between fights says one: under the words of the thing pointed at, each word of
// the game in them with its meaning.

import type { TipExtra, TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { useTerms } from "../../../../packages/shell/src/wiki/terms.ts";
import { termsUsed } from "../../../../packages/wiki/src/registry.ts";

/** The words nobody has to look up on every relic. */
const KNOWN = new Set(["energy"]);

/** Where Shell is a foe's: what the game says of the word is true of hers alone (it stays from turn to turn, and is full at so much). */
const A_FOES = /\b(?:past Shell|all the Shell off|foes? wears? \d+ Shell)\b/gi;

/** The meanings of the game's words in these sentences, to stand under a tooltip's own line; none where they have none. */
export function useMeanings(...said: readonly string[]): TipExtra | undefined {
  const terms = useTerms();
  const used = terms === null ? [] : termsUsed(terms, ...said.map((x) => x.replace(A_FOES, ";"))).filter((t) => !KNOWN.has(t.id));
  if (used.length === 0) return undefined;
  return {
    key: used.map((t) => t.id).join(),
    node: <dl className="m-means">{used.map((t) => <div key={t.id}><dt>{t.name}</dt><dd>{t.short}</dd></div>)}</dl>,
  };
}

/** A tooltip with the meanings of what `said` says under it. */
export const useTipOn = (words: TipWords, said: string, opts: Parameters<typeof useTip>[1] = {}): ReturnType<typeof useTip> => useTip({ ...words, extra: useMeanings(said) }, opts);
