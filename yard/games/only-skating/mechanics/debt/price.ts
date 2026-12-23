// What a blessing costs, before she takes it: the feat its god asks in this act and in the next, the Bailiff who comes to
// every fight until she lands it, and what he hits for once he is hers. The offer draws it (client/offer.tsx) and the hub
// says it (hub.ts), both from here, and here it is read off the rules themselves: `feats.ts` for the feat, `bailiff.ts` for
// his size.

import type { Game } from "../../../../packages/core/src/index.ts";
import { gods } from "../../bible/story.ts";
import type { Way } from "../feats.ts";
import { KIND_WORD, askWords, waysToPay } from "../feats.ts";
import type { DebtTuning, Kind, Seen } from "../types.ts";
import { bailiffFor, perTrick } from "./bailiff.ts";
import { MANNER } from "./manner.ts";

/** The last act a debt can be owed in (the Last Park's). */
const LAST_ACT = 4;

export type PriceIn = { readonly act: number; readonly ways: readonly Way[]; readonly asks: string; readonly bailiff: { readonly hp: number; readonly hit: number }; /** What he hits for, on her side, for each trick of his god's kind she has landed. */ readonly yours: number };

/** A debt's price in this act, and in the next where there is one. */
export type DebtPrice = { readonly god: Kind; readonly now: PriceIn; readonly next: PriceIn | null };

/** The price of one more debt to `god` in `act`, for a skater holding `held` blessings whose feats the gods have `seen`. */
export function debtPrice(game: Game, god: Kind, act: number, held: number, seen: readonly Seen[]): DebtPrice {
  const at = (a: number): PriceIn => ({ act: a, ways: waysToPay(god, a, seen), asks: askWords(god, a, seen), bailiff: bailiffFor(game, god, a, held), yours: perTrick(game, a) });
  return { god, now: at(act), next: act < LAST_ACT ? at(act + 1) : null };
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

/** The price as words: what pays it, who comes until then and in what manner (the Carver's is in his hit), what he does once it is paid, and what the next act makes of it. */
export function priceWords(p: DebtPrice): string {
  const next = p.next === null ? "" : ` In Act ${p.next.act}, ${p.next.asks.charAt(0).toLowerCase()}${p.next.asks.slice(1)} His Bailiff has ${p.next.bailiff.hp} health and hits for ${p.next.bailiff.hit}.`;
  return `A debt to ${gods[p.god].name}. ${p.now.asks}${onceWords(p.now.ways)} Until then his Bailiff comes to every fight: ${p.now.bailiff.hp} health, and a hit of ${p.now.bailiff.hit}${p.god === "spin" ? ", half as hard again as another god's," : ""} that doubles every turn. ${p.god === "spin" ? "" : `${MANNER[p.god]} `}Land it while he stands and he fights for you: he hits for ${p.now.yours} for each ${KIND_WORD[p.god][0]} you've landed.${next}`;
}
