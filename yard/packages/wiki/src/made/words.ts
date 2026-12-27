// The words of a wiki, from the game's terms (registry.ts): what a person says of each stands in the game's `wiki/entries.ts`,
// and where nobody has, they are listed by what they are, the ones most cards speak of first.

import { moduleRules } from "../ask.ts";
import type { EntriesFrom } from "../build-entries.ts";
import type { Address, CardEntry, WordEntry } from "../entries.ts";
import { bare } from "../entries.ts";
import { standsIn } from "../entries-own.ts";
import { heldApart } from "../own.ts";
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

/** A word's rules apart: those that stand open, and what the game's wiki holds back of them (own.ts `WikiOwn.held`). */
function rulesApart({ game, rules, wiki }: Pick<EntriesFrom, "game" | "rules" | "wiki">): (lines: readonly string[]) => { readonly open: readonly string[]; readonly later: readonly string[] } {
  const held = [...moduleRules(game), ...(rules ?? [])].filter((r) => wiki.own.held?.rules?.[r.id] !== undefined).map((r) => ({ text: r.text, ...heldApart(wiki.own, r) }));
  return (lines) => {
    const parts = lines.map((line) => held.find((r) => r.text === line) ?? { open: line, held: "" });
    return { open: parts.flatMap((p) => (p.open === "" ? [] : [p.open])), later: parts.flatMap((p) => (p.held === "" ? [] : [p.held])) };
  };
}

/**
 * The thing whose picture says best what a word means, where nobody wrote it: of the cards that make it the one that
 * speaks of the fewest words beside it, the commonest first. Only for a word that a question stands on.
 */
function purest(t: GameTerm, cards: readonly CardEntry[]): Address | undefined {
  const makes = new Set(t.makes.flatMap((r) => (r.kind === "card" ? [r.id] : [])));
  const best = cards.filter((c) => makes.has(c.id)).map((c, i) => ({ c, i, n: c.words?.length ?? 0 })).sort((a, b) => a.n - b.n || a.i - b.i)[0];
  return best === undefined ? undefined : `c:${best.c.id}`;
}

/** `waits`: whether a thing is told only behind a press. */
export function wordsOf(from: EntriesFrom, m: Marker, listed: readonly WordGroup[], cards: readonly CardEntry[], waits: (to: Address) => boolean): WordEntry[] {
  const { terms, own, draws, wiki, game } = from;
  const apart = rulesApart(from), ends = new Set(wiki.own.held?.terms ?? []), last = Math.max(...game.content.acts.map((a) => a.act));
  const groups = new Map(listed.flatMap((g) => g.words.map((w) => [w, g.id] as const)));
  const firsts = own.first ?? mostSpoken(cards);
  const asked = new Set([...Object.keys(terms.questions ?? {}).map((page) => own.questionsOn?.[page as Address] ?? page), ...(own.questions ?? []).map((q) => q.on)]);
  return terms.terms.map((t): WordEntry => {
    const to = `t:${t.id}` as Address;
    // Regression (a player, 2026-12-27): it stood as it was written, and Ring Wall's page began "[c:delve_fold] uses both sides".
    const written = own.plain?.[t.id], plain = written === undefined ? undefined : bare(m.mark(written, to)), group = groups.get(t.id);
    // A word whose own name is one of the page's signs is drawn by it.
    const sign = own.wordSigns?.[t.id] ?? t.glyph ?? (draws?.(`glyph:${t.id}`) === true ? t.id : undefined);
    const first = firsts.indexOf(t.id) + 1;
    const thing = own.shows === undefined ? (asked.has(to) ? purest(t, cards) : undefined) : own.shows[t.id];
    const shows = thing === undefined || !standsIn(own, thing) || (waits(thing) && !ends.has(t.id)) ? undefined : thing;
    const { open: exact, later } = apart(t.page.filter((x) => x !== t.short));
    return { id: t.id, name: own.called?.[t.id] ?? t.name, ...(ends.has(t.id) ? { waits: { act: last } } : {}), ...(sign === undefined ? {} : { sign }), ...(plain === undefined ? {} : { plain }), ...(own.known?.includes(t.id) === true ? { known: true as const } : {}), short: m.mark(t.short, to), ...(exact.length === 0 ? {} : { exact: exact.map((x) => m.mark(x, to)) }), ...(later.length === 0 ? {} : { later: later.map((x) => m.mark(x, to, last)) }), ...(group === undefined ? {} : { group }), ...(first === 0 ? {} : { first }), ...(shows === undefined ? {} : { shows }) };
  });
}
