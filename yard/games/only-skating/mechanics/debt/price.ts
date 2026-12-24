// What a blessing costs, before she takes it: the feat its god asks in this act, the Bailiff who comes to every fight until
// she lands it, and what he hits for once he is hers. Nothing of a later act: its price is that act's to say, and the
// wiki's (the lead, 2026-12-23: an offer says what is asked now and what the Bailiff does now). The offer draws it (client/offer.tsx) and the hub
// says it (hub.ts), both from here, and here it is read off the rules themselves: `feats.ts` for the feat, `bailiff.ts` for
// his size.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { Way } from "../feats.ts";
import { KIND_WORD, askWords, waysToPay } from "../feats.ts";
import type { DebtTuning, Kind, Seen } from "../types.ts";
import { bailiffFor } from "./bailiff.ts";
import { MANNER } from "./manner.ts";

/** A debt's price in the act it is taken in. */
export type DebtPrice = { readonly god: Kind; readonly act: number; readonly ways: readonly Way[]; readonly asks: string; readonly bailiff: { readonly hp: number; readonly hit: number; readonly most: number } };

/** The price of one more debt to `god` in `act`, for a skater holding `held` blessings whose feats the gods have `seen`. */
export function debtPrice(game: Game, god: Kind, act: number, held: number, seen: readonly Seen[]): DebtPrice {
  return { god, act, ways: waysToPay(god, act, seen), asks: askWords(god, act, seen), bailiff: bailiffFor(game, god, act, held) };
}

/** How much more a Bailiff hits for with each blessing she held as she took his: "as much again", or a share of it. */
export const moreEach = (t: DebtTuning): string => (t.bailiff.perBlessing === 1 ? "as much again" : t.bailiff.perBlessing === 1 / 4 ? "a quarter more" : `${Math.round(t.bailiff.perBlessing * 100)} per cent more`);

/** What his Bailiff does that his numbers do not show: how his hit grows, and his manner (the Carver's is the size of his hit). */
export const hisWords = ({ god, bailiff }: Pick<DebtPrice, "god" | "bailiff">): string => (god === "spin" ? `His hit is half as hard again as another god's, and doubles every turn, up to ${bailiff.most}.` : `His hit doubles every turn, up to ${bailiff.most}. ${MANNER[god]}`);

/** The price as words: what pays it, who comes until then and in what manner. */
export function priceWords(p: DebtPrice): string {
  return `${p.asks} Until then his Bailiff is in every fight: ${p.bailiff.hp} health, a hit of ${p.bailiff.hit}. ${hisWords(p)}`;
}
