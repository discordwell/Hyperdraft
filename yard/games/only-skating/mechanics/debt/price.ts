// What a blessing costs, before she takes it: the feat its god asks in this act, the Bailiff who comes to every fight until
// she lands it, and what he hits for once he is hers. Nothing of a later act: its price is that act's to say, and the
// wiki's (the lead, 2026-12-23: an offer says what is asked now and what the Bailiff does now). The offer draws it (client/offer.tsx) and the hub
// says it (hub.ts), both from here, and here it is read off the rules themselves: `feats.ts` for the feat, `bailiff.ts` for
// his size.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { Way } from "../feats.ts";
import { KIND_WORD, askWords, waysToPay } from "../feats.ts";
import type { DebtTuning, Kind, Seen } from "../types.ts";
import { bailiffFor, perTrick } from "./bailiff.ts";
import { MANNER } from "./manner.ts";

/** A debt's price in the act it is taken in. */
export type DebtPrice = { readonly god: Kind; readonly act: number; readonly ways: readonly Way[]; readonly asks: string; readonly bailiff: { readonly hp: number; readonly hit: number }; /** What he hits for, on her side, for each trick of his god's kind she has landed. */ readonly yours: number };

/** The price of one more debt to `god` in `act`, for a skater holding `held` blessings whose feats the gods have `seen`. */
export function debtPrice(game: Game, god: Kind, act: number, held: number, seen: readonly Seen[]): DebtPrice {
  return { god, act, ways: waysToPay(god, act, seen), asks: askWords(god, act, seen), bailiff: bailiffFor(game, god, act, held), yours: perTrick(game, act) };
}

/** How much more a Bailiff hits for with each blessing she held as she took his: "as much again", or a share of it. */
export const moreEach = (t: DebtTuning): string => (t.bailiff.perBlessing === 1 ? "as much again" : `${Math.round(t.bailiff.perBlessing * 100)} per cent more`);

/**
 * That a way to pay is spent once it has paid (Act 1's seen rule, LN569), said before the debt is taken.
 * Regression (2026-12-23, a fresh player who took every gift): they took the Scab's beside the Kick's because three kinds
 * in one line paid both prices, and it paid the first alone.
 */
export const EACH_ONCE = "Each works once, for one debt.";
/** The same where one feat pays and may be landed again (Act 2 on): two debts want it twice (the same player, at Act 4's offer). */
export const ONE_EACH = "That pays one debt. With two debts you have to land it twice.";
const onceWords = (ways: readonly Way[]): string => (ways.some((w) => w.feat === "fourByFour" || w.feat === "groove") ? ` ${ONE_EACH}` : ways.filter((w) => !w.seen).length > 1 ? ` ${EACH_ONCE}` : "");

/** What his Bailiff does that his numbers do not show: how his hit grows, and his manner (the Carver's is the size of his hit). */
export const hisWords = (god: Kind): string => (god === "spin" ? "His hit is half as hard again as another god's, and doubles every turn." : `His hit doubles every turn. ${MANNER[god]}`);

/** The price as words: what pays it (and that it pays one debt, for whoever `owes` one already), who comes until then and in what manner, and that he is hers from then on. */
export function priceWords(p: DebtPrice, owes = 0): string {
  return `${p.asks}${owes === 0 ? "" : onceWords(p.ways)} Until then his Bailiff is in every fight: ${p.bailiff.hp} health, a hit of ${p.bailiff.hit}. ${hisWords(p.god)} Then he fights for you: ${p.yours} for each ${KIND_WORD[p.god][0]} you've landed.`;
}
