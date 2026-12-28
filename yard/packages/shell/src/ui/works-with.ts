// Which of the player's cards and things a card or a thing on offer works with, by what stands on them (packages/wiki
// speaks.ts), and the sentence that says so. What draws it is WorksWith.tsx. Pure: no DOM, no store.

import type { CompiledTerms } from "../../../wiki/src/registry.ts";
import type { Piece } from "../../../wiki/src/speaks.ts";
import { goTogether, namesCards } from "../../../wiki/src/speaks.ts";
import type { CardLook, RelicLook, RunLook } from "../kept/look.ts";

export type Works = {
  /** Which of his cards, equal ones once with how many there are. */
  readonly cards: readonly { readonly name: string; readonly n: number }[];
  /** How many cards that is, of how many he has. */
  readonly n: number;
  readonly of: number;
  /** Which of the things he keeps, for a card on offer: what he owns makes it better, or it them. */
  readonly things: readonly RelicLook[];
};

/**
 * Null for a piece whose words speak of nothing he has: what it is good for is for him to find out. One that names a kind of
 * card says so too where he has none of them. `called`: a card of his by its name, the + behind it.
 */
export function worksWith(terms: CompiledTerms, piece: Piece, run: Pick<RunLook, "deck" | "relics">, called: (c: CardLook) => string): Works | null {
  const goes = run.deck.filter((c) => goTogether(terms, piece, c)), things = piece.card === undefined ? [] : run.relics.filter((r) => goTogether(terms, piece, r));
  if (goes.length === 0 && things.length === 0 && !namesCards(terms, piece)) return null;
  const by = new Map<string, number>();
  for (const c of goes) by.set(called(c), (by.get(called(c)) ?? 0) + 1);
  return { cards: [...by].map(([name, n]) => ({ name, n })), n: goes.length, of: run.deck.length, things };
}

/** So many names are read at a glance; the rest are counted. */
const MOST = 8;
const listed = (all: readonly string[]): string => (all.length < 2 ? all.join("") : `${all.slice(0, -1).join(", ")} and ${all.at(-1)}`);

/**
 * "5 of your 14 cards interact with it: Slash ×3, Nip and Guard." The owner's own word for it (BRIEF 5.237), and a true one of
 * every piece: an attack also ends what holds "until you play another attack", and one does not work with that.
 */
export function worksLine({ cards, n, of, things }: Works): string {
  const own = things.map((t) => t.name), names = cards.slice(0, MOST).map((c) => (c.n > 1 ? `${c.name}\u00a0×${c.n}` : c.name)), verb = (many: boolean): string => (many ? "interact" : "interacts");
  if (n === 0) return own.length === 0 ? `None of your ${of} cards interacts with it yet.` : `${listed(own)} ${verb(own.length > 1)} with it.`;
  return `${n} of your ${of} cards ${verb(n > 1)} with it: ${listed(cards.length > MOST ? [...names, `${cards.length - MOST} more`] : names)}.${own.length === 0 ? "" : ` So ${own.length > 1 ? "do" : "does"} ${listed(own)}.`}`;
}
