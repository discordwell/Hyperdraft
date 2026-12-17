// The two modules' state as each reads the other's (the T4 architect, round 1, 2026-12-13). Read-only: nothing here
// writes. The debt reads the line's public state (its bails, ridden, whether it came through, who she landed on); the
// line reads the gifts that work for Air, Grip, Owe It, Cracked Deck and Hook Bearings. A gift works while it is held
// (owed with its gift, or let off and hers for good) and its Bailiff does not stand (2.5, promise 15).

import type { EncSim, Game, RunState } from "../../../packages/core/src/index.ts";
import { debtTuning } from "./debt/tuning.ts";
import type { DebtRun, DebtState, Gift, GiftSizes, LineState } from "./types.ts";
import { DEBT, LINE } from "./types.ts";

/** The line's state in this fight, or null before its `init` (between fights). */
export const lineOf = (es: EncSim): LineState | null => (es.enc.mech?.[LINE] as unknown as LineState | undefined) ?? null;

/** The debt's state in this fight, or null before its `init`. */
export const debtOf = (es: EncSim): DebtState | null => (es.enc.mech?.[DEBT] as unknown as DebtState | undefined) ?? null;

/** The debt's run state, or null for a run that has none yet. */
export const debtRunOf = (run: RunState): DebtRun | null => (run.mech?.[DEBT] as unknown as DebtRun | undefined) ?? null;

/** The gifts she holds in this fight: those owed with a gift, then those let off. In a fight the fight's list counts, as it changes. */
export function giftsHeld(es: EncSim): readonly Gift[] {
  const d = debtOf(es);
  const r = d ?? debtRunOf(es.run);
  if (r === null) return [];
  return [...r.owed.flatMap((x) => (x.gift === null ? [] : [x.gift])), ...r.free];
}

/** The Bailiffs standing now. */
export function bailiffsStanding(es: EncSim): number {
  const d = debtOf(es);
  if (d === null) return 0;
  const on = new Set(es.enc.enemies.map((e) => e.uid as number));
  return d.standing.filter((b) => on.has(b.uid)).length;
}

/**
 * Every Bailiff on the board: a debt's, and those a fight places (Act 3's *The Bailiffs*), each a foe whose line data
 * names the Bailiff's role. Hook Bearings reads it ("While a Bailiff stands"; T5 finding 8: it read a debt's alone).
 */
export function bailiffsOnBoard(es: EncSim): number {
  return es.enc.enemies.filter((e) => e.hp > 0 && (es.game.content.enemies[e.enemy]?.mech?.[LINE] as { readonly role?: string } | undefined)?.role === "bailiff").length;
}

/** Whether a gift works now: held, and its Bailiff not standing (promise 15). A gift held twice works while either copy does. */
export function giftWorks(es: EncSim, gift: Gift): boolean {
  const d = debtOf(es);
  const r = d ?? debtRunOf(es.run);
  if (r === null) return false;
  if (r.free.includes(gift)) return true;
  const off = new Set((d?.standing ?? []).map((b) => b.debt));
  return r.owed.some((x) => x.gift === gift && !off.has(x.id));
}

/** The gifts' sizes this game plays (fork gift-size). */
export const giftSizes = (game: Game): GiftSizes => {
  const t = debtTuning(game);
  return t.sizes[t.gifts];
};
