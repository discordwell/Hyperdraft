// What a blessing costs, before she takes it: the feat its god asks in this act, the Bailiff who comes to every fight until
// she lands it, and what he hits for once he is hers; and what the same debt comes to if she still owes it in the next act
// (`laterWords`; the lead, 2026-12-25: whoever had never played took one for its price of the day, and he came with 20
// health, then 180). The offer draws it (client/offer.tsx) and the hub
// says it (hub.ts), both from here, and here it is read off the rules themselves: `feats.ts` for the feat, `bailiff.ts` for
// his size. At the pump room the gods may want health there and then in place of a debt (`healthFor`).

import type { Game } from "../../../../packages/core/src/index.ts";
import { gods } from "../../bible/story.ts";
import type { Way } from "../feats.ts";
import { askWords, wayWords, waysToPay } from "../feats.ts";
import type { DebtTuning, Kind, Seen } from "../types.ts";
import { bailiffFor } from "./bailiff.ts";
import { DAEMON, MANNER } from "./manner.ts";
import { debtTuning } from "./tuning.ts";

/** A debt's price in the act it is taken in. */
export type DebtPrice = { readonly god: Kind; readonly act: number; readonly ways: readonly Way[]; readonly asks: string; readonly bailiff: { readonly hp: number; readonly hit: number; readonly most: number }; /** How much more he hits for with each blessing she holds already (`moreEach`); null with none. */ readonly each: string | null; /** What it comes to if she still owes it as the next act begins; null in the last. */ readonly later: { readonly asks: string | null; readonly hp: number } | null };

/** The act whose one Rest is the pump room, with the last fight after it (2.10, LN614). */
export const PUMP_ACT = 4;

/** What a blessing costs: a debt, or health there and then. */
export type GiftPrice = DebtPrice | { readonly hp: number };

/**
 * The health the gods take for a blessing there and then, or null where she owes for it; `held`, those she holds.
 * Regression (2026-12-24, a person's whole evening): at the pump room a debt is a Bailiff of 600 in the last fight, with
 * no fight after it to be rid of him in: "it cannot tempt anybody". So there they want health, which is worth less with
 * one fight left and is not the same to two people who stand there. Whoever can still hold all of a run's blessings owes
 * for these as for any other, since all of them, free and clear, are what the secret ending is for (LN614).
 */
export function healthFor(t: DebtTuning, act: number, held: readonly { readonly act: number }[]): number | null {
  const left = t.perAct - held.filter((b) => b.act === act).length;
  return act >= PUMP_ACT && held.length + left < t.perRun ? t.atOnce.hp : null;
}

/** What a blessing of `god` costs in `act`, for a skater who holds `held` and whose feats the gods have `seen`. */
export function giftPrice(game: Game, god: Kind, act: number, held: readonly { readonly act: number }[], seen: readonly Seen[]): GiftPrice {
  const hp = healthFor(debtTuning(game), act, held);
  return hp === null ? debtPrice(game, god, act, held.length, seen) : { hp };
}

/** The price of one more debt to `god` in `act`, for a skater holding `held` blessings whose feats the gods have `seen`. */
export function debtPrice(game: Game, god: Kind, act: number, held: number, seen: readonly Seen[]): DebtPrice {
  const next = act + 1, ways = (a: number): string => waysToPay(god, a).map((w) => wayWords(w, god)).join(", or ");
  const later = act >= PUMP_ACT ? null : { asks: ways(next) === ways(act) ? null : ways(next), hp: bailiffFor(game, god, next, held).hp };
  return { god, act, ways: waysToPay(god, act, seen), asks: askWords(god, act, seen), bailiff: bailiffFor(game, god, act, held), each: held > 0 ? moreEach(debtTuning(game)) : null, later };
}

/** How much more a Bailiff hits for with each blessing she held as she took his: "as much again", or a share of it. */
export const moreEach = (t: DebtTuning): string => (t.bailiff.perBlessing === 1 ? "as much again" : t.bailiff.perBlessing === 1 / 4 ? "a quarter more" : `${Math.round(t.bailiff.perBlessing * 100)} per cent more`);

/**
 * What his Bailiff does that his numbers do not show: what makes his hit what it is, how it grows, and his manner (the
 * Carver's is the size of his hit). By hand, 2026-12-27: the Carver's first came with a 3, and the Kick's after him with a 3
 * too, and that the second is harder for the first one held stood nowhere on the page.
 */
export function hisWords({ god, bailiff, each }: Pick<DebtPrice, "god" | "bailiff" | "each">): string {
  const is = [...(god === "spin" ? ["half as hard again as another god's"] : []), ...(each === null ? [] : [`${each} for each blessing you have`])];
  return `${DAEMON[god].his === "her" ? "Her" : "His"} hit ${is.length === 0 ? "" : `is ${is.join(", ")}, and `}doubles every turn, up to ${bailiff.most}.${god === "spin" ? "" : ` ${MANNER[god]}`}`;
}

/** What he wants and has if she still owes him in the next act, as a sentence; "" in the last. */
export const laterWords = ({ god, act, later }: Pick<DebtPrice, "god" | "act" | "later">): string =>
  later === null ? "" : `If you still owe ${gods[god].name} ${act + 1 === PUMP_ACT ? "in the last fight" : `in Act ${act + 1}`}, ${later.asks === null ? "" : `he wants ${later.asks}, and `}a ${DAEMON[god].one} has ${later.hp} health.`;

/** That a blessing paid in health is paid. */
export const PAID_NOW = "No daemon comes for it.";
/** What a blessing costs, as words. */
export const giftWords = (p: GiftPrice): string => ("hp" in p ? `${p.hp} health, now. ${PAID_NOW}` : priceWords(p));

/** A debt's price as words: what pays it, who comes until then, whose he is, in what manner, and what it comes to in the next act. */
export function priceWords(p: DebtPrice): string {
  return `${p.asks} Until you pay, a ${DAEMON[p.god].one} is in every fight: ${p.bailiff.hp} health, a hit of ${p.bailiff.hit}. ${[hisWords(p), laterWords(p)].filter((x) => x !== "").join(" ")}`;
}
