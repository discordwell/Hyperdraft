// What a board part would do for the deck she holds, before she takes it: the cards it works with, lit among the rest, and
// for a part that goes by her coin, her debts or how few cards she has, what it would do now. The offer draws it
// (client/fit.tsx), a choice of parts always has one that suits her (`lineSuits`, core `Mechanic.relicSuits`), and all of it
// is the part's own row (`parts.ts` `works`, `now`), beside its words and its worth.

import type { Game, RelicId, RunState } from "../../../../packages/core/src/index.ts";
import type { CardKey } from "../../content/keys.ts";
import { debtRunOf } from "../state.ts";
import type { Kind, LineTuning } from "../types.ts";
import { KINDS } from "../types.ts";
import { POOL } from "./cards.ts";
import { isOf } from "./kinds-of.ts";
import type { Held, HeldCard } from "./parts.ts";
import { PART_ROWS, partKey } from "./parts.ts";
import { lineTuning } from "./tuning.ts";

/** `each`: every card of the deck, those it works with first. `now`: what it would do as her run stands, in the words it acts with. */
export type Fit = { readonly each: readonly { readonly kind: Kind | null; readonly lit: boolean }[]; readonly lit: number; readonly now: string | null };

type InDeck = { readonly card: string; readonly upgraded: boolean };

/** A deck and her purse as the parts read them. */
export function heldOf(deck: readonly InDeck[], more: { readonly coin?: number; readonly debts?: number; readonly blessings?: number } = {}): Held {
  const cards = deck.flatMap((c): HeldCard[] => {
    const card = (POOL as Readonly<Record<string, (typeof POOL)[CardKey] | undefined>>)[c.card];
    return card === undefined ? [] : [{ key: c.card as CardKey, card, tier: c.upgraded ? 1 : 0 }];
  });
  const many = (k: Kind): number => cards.filter((c) => isOf(k)(c.card)).length;
  return { cards, size: deck.length, kinds: [...KINDS].sort((a, b) => many(b) - many(a)), coin: more.coin ?? 0, debts: more.debts ?? 0, blessings: more.blessings ?? 0 };
}

/** A strip's order: the kinds in theirs, the plain cards last. */
const rank = (k: Kind | null): number => (k === null ? KINDS.length : KINDS.indexOf(k));

/** What a part would do for her, or null for a part that is for anybody, or for no card and no number. */
export function fitOf(relic: string, held: Held, t: LineTuning): Fit | null {
  const key = partKey(relic);
  const row = key === null ? null : PART_ROWS[key];
  if (row === null || (row.works === undefined && row.now === undefined)) return null;
  const { works } = row;
  const each = works === undefined ? [] : held.cards.map((c) => ({ kind: c.card.kind, lit: works(c, held) })).sort((a, b) => Number(b.lit) - Number(a.lit) || rank(a.kind) - rank(b.kind));
  const n = row.now?.(held, t.parts) ?? 0;
  return { each, lit: each.filter((c) => c.lit).length, now: n > 0 ? row.did(n) : null };
}

/** The share of a deck, and the fewest cards, that make a part one for that deck. */
const SHARE = 0.25;
const FEWEST = 3;
export const suitsFit = (f: Fit | null, held: Held): boolean => f !== null && (f.now !== null || f.lit >= Math.max(FEWEST, SHARE * held.size));

/** The run's deck and purse, and whether a part is for them. */
export function lineSuits(game: Game, run: RunState): (relic: RelicId) => boolean {
  const debt = debtRunOf(run);
  const held = heldOf(Object.values(run.deck).map((c) => ({ card: c.card, upgraded: c.tier > 0 })), { coin: run.gold, debts: debt?.owed.length ?? 0, blessings: debt?.blessings.length ?? 0 });
  const t = lineTuning(game);
  return (relic) => suitsFit(fitOf(relic, held, t), held);
}
