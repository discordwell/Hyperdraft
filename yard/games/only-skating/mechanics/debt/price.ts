// What a blessing costs, before she takes it: the feat its god asks in this act and in the next, and the Bailiff who
// comes to every fight until it is paid. The offer draws it (client/offer.tsx) and the hub says it (hub.ts), both from
// here, and here it is read off the rules themselves: `feats.ts` for the feat, `bailiff.ts` for his size.

import type { Game } from "../../../../packages/core/src/index.ts";
import { gods } from "../../bible/story.ts";
import type { Way } from "../feats.ts";
import { askWords, waysToPay } from "../feats.ts";
import type { Kind, Seen } from "../types.ts";
import { bailiffFor } from "./bailiff.ts";
import { debtTuning } from "./tuning.ts";

/** The last act a debt can be owed in (the Last Park's). */
const LAST_ACT = 4;

export type PriceIn = { readonly act: number; readonly ways: readonly Way[]; readonly asks: string; readonly bailiff: { readonly hp: number; readonly hit: number } };

/** A debt's price in this act, and in the next where there is one. */
export type DebtPrice = { readonly god: Kind; readonly now: PriceIn; readonly next: PriceIn | null };

/** The price of one more debt to `god` in `act`, for a skater holding `held` blessings whose feats the gods have `seen`. */
export function debtPrice(game: Game, god: Kind, act: number, held: number, seen: readonly Seen[]): DebtPrice {
  const at = (a: number): PriceIn => ({ act: a, ways: waysToPay(god, a, seen), asks: askWords(god, a, seen), bailiff: bailiffFor(game, god, a, held) });
  return { god, now: at(act), next: act < LAST_ACT ? at(act + 1) : null };
}

/** The price as words: what pays it, who comes until then, and what both become in the next act. */
export function priceWords(game: Game, p: DebtPrice): string {
  const t = debtTuning(game);
  const next = p.next === null ? "" : ` In Act ${p.next.act}, ${p.next.asks.charAt(0).toLowerCase()}${p.next.asks.slice(1)} His Bailiff has ${p.next.bailiff.hp} health and hits for ${p.next.bailiff.hit}.`;
  const cut = t.cut.maxHp > 0 ? ` Each fight you win until then takes ${t.cut.maxHp} of your most health.` : "";
  return `A debt to ${gods[p.god].name}. ${p.now.asks} Until then his Bailiff comes to every fight: ${p.now.bailiff.hp} health, and a hit of ${p.now.bailiff.hit} that doubles every turn.${cut}${next}`;
}
