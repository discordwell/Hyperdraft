// The words of a wiki, from the game's terms (registry.ts): what a person says of each stands in the game's `wiki/entries.ts`,
// and where nobody has, they are listed by what they are, the ones most cards speak of first.

import type { EntriesFrom } from "../build-entries.ts";
import type { Address, CardEntry, WordEntry } from "../entries.ts";
import type { GameTerm } from "../registry.ts";
import type { Marker } from "./mark.ts";

type WordGroup = { readonly id: string; readonly name: string; readonly words: readonly string[] };

/** How many words are called the first to know, where nobody says which they are. */
const FIRST = 6;
const BY_KIND: readonly (readonly [id: string, name: string, kinds: readonly GameTerm["kind"][]])[] = [["cards", "On the cards", ["keyword"]], ["wears", "On you or on a foe", ["status"]], ["signs", "Signs", ["symbol"]], ["rest", "Everything else", ["term"]]];

export function wordGroupsOf({ terms, own }: Pick<EntriesFrom, "terms" | "own">): readonly WordGroup[] {
  if (own.wordGroups !== undefined) return own.wordGroups;
  return BY_KIND.map(([id, name, kinds]) => ({ id, name, words: terms.terms.filter((t) => kinds.includes(t.kind)).map((t) => t.id) })).filter((g) => g.words.length > 0);
}

/** The words that most cards speak of. */
function mostSpoken(cards: readonly CardEntry[]): readonly string[] {
  const n = new Map<string, number>();
  for (const w of cards.flatMap((c) => c.words ?? [])) n.set(w, (n.get(w) ?? 0) + 1);
  return [...n].filter(([, k]) => k > 1).sort((a, b) => b[1] - a[1]).slice(0, FIRST).map(([w]) => w);
}

export function wordsOf({ terms, own, draws }: EntriesFrom, m: Marker, listed: readonly WordGroup[], cards: readonly CardEntry[]): WordEntry[] {
  const groups = new Map(listed.flatMap((g) => g.words.map((w) => [w, g.id] as const)));
  const firsts = own.first ?? mostSpoken(cards);
  return terms.terms.map((t): WordEntry => {
    const to = `t:${t.id}` as Address;
    const [plain, group] = [own.plain?.[t.id], groups.get(t.id)];
    // A word whose own name is one of the page's signs is drawn by it.
    const sign = own.wordSigns?.[t.id] ?? t.glyph ?? (draws?.(`glyph:${t.id}`) === true ? t.id : undefined);
    const first = firsts.indexOf(t.id) + 1;
    const exact = t.page.filter((x) => x !== t.short);
    return { id: t.id, name: t.name, ...(sign === undefined ? {} : { sign }), ...(plain === undefined ? {} : { plain }), short: m.mark(t.short, to), ...(exact.length === 0 ? {} : { exact: exact.map((x) => m.mark(x, to)) }), ...(group === undefined ? {} : { group }), ...(first === 0 ? {} : { first }) };
  });
}
