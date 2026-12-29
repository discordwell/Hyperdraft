// Which of the player's cards and things a card or a thing on offer works with, by what stands on them (packages/wiki
// speaks.ts), and the sentence that says so. What draws it is WorksWith.tsx. Pure: no DOM, no store.

import type { CompiledTerms } from "../../../wiki/src/registry.ts";
import type { Piece } from "../../../wiki/src/speaks.ts";
import { goTogether, namesCards } from "../../../wiki/src/speaks.ts";
import type { Asked, Beside, CardLook, OwnAnswer, RelicLook, RunLook } from "../kept/look.ts";
import { tierOf } from "../kept/run-look.ts";

export type Works = {
  /** Which of his cards, equal ones once with how many there are. */
  readonly cards: readonly { readonly name: string; readonly n: number }[];
  /** How many cards that is, of how many he has. */
  readonly n: number;
  readonly of: number;
  /** Which of the things he keeps, for a card on offer: what he owns makes it better, or it them. */
  readonly things: readonly Beside[];
};

/** A card or a thing on offer. `tier`: how often a card was made better; `thing`: a thing's id, where the page has it. */
export type Offered = Piece & { readonly tier?: number; readonly thing?: string };
const askedOf = (x: Offered | CardLook | RelicLook): Asked | null => ("relic" in x ? { thing: x.relic } : x.card !== undefined ? { card: x.card, tier: tierOf(x as CardLook) } : "thing" in x && x.thing !== undefined ? { thing: x.thing } : null);

/**
 * Null for a piece whose words speak of nothing he has: what it is good for is for him to find out. One that names a kind of
 * card says so too where he has none of them. `called`: a card of his by its name, the + behind it. `own`: the game's own answer, which is asked instead of the words.
 */
export function worksWith(terms: CompiledTerms, piece: Offered, run: { readonly deck: RunLook["deck"]; readonly relics: readonly Beside[] }, called: (c: CardLook) => string, own?: OwnAnswer): Works | null {
  const it = own === undefined ? null : askedOf(piece);
  if (own !== undefined && it === null) return null;
  const together = (x: CardLook | RelicLook): boolean => (it === null ? goTogether(terms, piece, x) : own!.together(it, askedOf(x)!));
  const goes = run.deck.filter(together), things = piece.card === undefined ? [] : run.relics.filter(together);
  if (goes.length === 0 && things.length === 0 && !(it === null ? namesCards(terms, piece) : own!.names?.(it) === true)) return null;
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
export function worksLine({ cards, n, of, things }: Works, called = "cards"): string {
  const own = things.map((t) => t.name), names = cards.slice(0, MOST).map((c) => (c.n > 1 ? `${c.name}\u00a0×${c.n}` : c.name)), verb = (many: boolean): string => (many ? "interact" : "interacts");
  if (n === 0) return own.length === 0 ? `None of your ${of} ${called} interacts with it yet.` : `${((all) => all.charAt(0).toUpperCase() + all.slice(1))(listed(own))} ${verb(own.length > 1)} with it.`;
  return `${n} of your ${of} ${called} ${verb(n > 1)} with it: ${listed(cards.length > MOST ? [...names, `${cards.length - MOST} more`] : names)}.${own.length === 0 ? "" : ` So ${own.length > 1 ? "do" : "does"} ${listed(own)}.`}`;
}
