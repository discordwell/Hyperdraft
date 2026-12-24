// What goes with a card or a relic, where nobody has said it: what makes a word of the game's beside what uses it, by the
// game's own data (registry.ts `GameTerm.makes`, `reads`), and the other cards of a way to win it belongs to (hints.ts).

import type { Address, Row } from "../entries.ts";
import type { OwnEntries } from "../entries-own.ts";
import type { Hints } from "../hints.ts";
import type { GameTerm } from "../registry.ts";

/** A word that more things make than this pairs nothing: any deck has it. */
const COMMON = 60;

const addressOf = (r: GameTerm["makes"][number]): Address | null => (r.kind === "card" ? `c:${r.id}` : r.kind === "trophy" ? `r:${r.id}` : null);

export function goesBy(terms: readonly GameTerm[], ways: Hints["ways"] = [], pairsBy?: OwnEntries["pairsBy"]): (to: Address) => readonly Row[] {
  const said = pairsBy === undefined ? undefined : Object.entries(pairsBy);
  const chosen = said === undefined ? terms.filter((t) => t.makes.length <= COMMON).map((t) => ({ t, heads: [`These give ${t.name}`, `These use ${t.name}`] as const })) : said.flatMap(([id, heads]) => terms.filter((t) => t.id === id).map((t) => ({ t, heads })));
  const sides = chosen.flatMap(({ t, heads: [gives, takes] }) => {
    const [makes, uses] = [t.makes, t.reads].map((refs) => refs.flatMap((r) => addressOf(r) ?? [])) as [Address[], Address[]];
    return makes.length === 0 || uses.length === 0 ? [] : [{ name: t.name, gives, takes, makes, uses }];
  });
  const decks = ways.map((w) => ({ name: w.name, all: [...(w.cards ?? []).map((id): Address => `c:${id}`), ...(w.relics ?? []).map((id): Address => `r:${id}`)] }));
  /** How much two things have in common: the words both speak of. */
  const near = new Map<Address, Set<string>>();
  for (const s of sides) for (const to of [...s.makes, ...s.uses]) near.set(to, (near.get(to) ?? new Set()).add(s.name));
  const nearest = (to: Address, among: readonly Address[]): Address[] => {
    const mine = near.get(to) ?? new Set();
    const shared = (x: Address): number => [...(near.get(x) ?? [])].filter((w) => mine.has(w)).length;
    return among.filter((x) => x !== to).map((x, i) => ({ x, i, n: shared(x) })).sort((a, b) => b.n - a.n || a.i - b.i).map((x) => x.x);
  };
  return (to) => [
    ...sides.flatMap((s): Row[] => {
      const [gives, uses] = [s.makes.includes(to), s.uses.includes(to)];
      return gives === uses ? [] : [gives ? { head: s.takes, with: nearest(to, s.uses) } : { head: s.gives, with: nearest(to, s.makes) }];
    }),
    ...decks.filter((d) => d.all.includes(to)).map((d): Row => ({ head: `In a deck of the same kind: ${d.name}`, with: nearest(to, d.all) })),
  ].filter((r) => r.with.length > 0);
}
