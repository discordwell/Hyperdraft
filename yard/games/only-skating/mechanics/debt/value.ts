// The debt's worth at a search's leaf (unit debt-hub; 11.2 `value`; HS-a `runWorth`), by the weighing's own terms
// (weigh.ts), so a gift is priced the same at the offer and in a fight. Read after the foes' turn, from the state it
// leaves:
// - each debt whose Bailiff is to come later, at (1 - p) of his cost, negative, and its gift at its share of the
//   health the fights before the boss take, and at p of the boss's and the later acts'; p is the chance a 720 lets it go
//   first, by its place from the oldest;
// - each debt whose Bailiff is told or queued in this fight, at all of his cost, and its gift at none: he comes and
//   takes it;
// - each debt whose Bailiff stands, at nothing: the leaf counts him as any foe, and beaten he takes his gift;
// - each gift let off at its share of all the health ahead, hers for good;
// - breath while she owes a debt still to come: `weigh.breath` for each fight left;
// - Winded next turn at a card; an energy next turn where Speed pays it (the line rides through their turn, or every
//   turn under round 1's sizes).
// Debts and gifts are carried into the run, so those terms are multiplied by `runWorth`; Winded and the energy are
// not. A won fight has no next turn, and what it told never comes. Sized by behaviour, never by a win rate: the share
// of turn ends the searching player rides on, and the share of offers it refuses (11.4). `relicWorth`: Bailiff's
// Receipt, Cracked Deck and Hook Bearings, in health a fight.

import type { EncSim, Game, RelicId } from "../../../../packages/core/src/index.ts";
import { part } from "../../content/keys.ts";
import { lineTuning } from "../line/tuning.ts";
import { A_FIGHT, FOE_HP } from "../line/value.ts";
import { giftSizes, giftWorks, lineOf } from "../state.ts";
import type { DebtState } from "../types.ts";
import { weighTerms } from "./weigh.ts";
import { debtTuning } from "./tuning.ts";

/**
 * A card drawn and an energy, in health: the chassis's leaf prices (sim eval.ts: a card's draw at 3 in `effectWorth`,
 * an energy at 3 in `drunkEnergy`).
 */
export const CARD_WORTH = 3;
export const ENERGY_WORTH = 3;

export function debtValue(es: EncSim, s: DebtState, runWorth = 1): number {
  const over = es.enc.outcome !== null;
  const carried = s.owed.length + s.free.length === 0 ? 0 : carriedWorth(es, s, over);
  if (over) return runWorth * carried;
  return runWorth * carried - (windedNext(es, s) ? CARD_WORTH : 0) + speedNext(es) * ENERGY_WORTH;
}

/** What her debts and gifts are worth to the run, in health, by the weighing's terms. */
function carriedWorth(es: EncSim, s: DebtState, over: boolean): number {
  const w = weighTerms(es.game, es.run);
  const a = w.ahead;
  const standing = standingFor(es, s);
  const coming = over ? new Set<number>() : comingNow(es, s, standing);
  let v = 0;
  let later = false;
  s.owed.forEach((d, k) => {
    if (standing.has(d.id)) return;
    if (coming.has(d.id)) {
      v -= w.bailiff(k);
      return;
    }
    later = true;
    const p = w.p(k);
    v -= (w.comes ? 1 : 1 - p) * w.bailiff(k);
    if (d.gift !== null) v += w.share(d.gift) * (a.before + p * (a.boss + a.later));
  });
  for (const g of s.free) v += w.share(g) * (a.before + a.boss + a.later);
  if (later) v -= w.breath * a.fights * (1 - w.p(0) / 2);
  return v;
}

/** The debts whose Bailiffs stand on the board now. */
function standingFor(es: EncSim, s: DebtState): Set<number> {
  const on = new Set(es.enc.enemies.map((e) => e.uid as number));
  return new Set(s.standing.filter((b) => on.has(b.uid)).map((b) => b.debt));
}

/**
 * The debts whose Bailiffs come in this fight: those told or queued, and for each bail the debt has not read yet (it
 * reads them at her next turn's start, fight.ts), the oldest debt not yet collected.
 */
function comingNow(es: EncSim, s: DebtState, standing: ReadonlySet<number>): Set<number> {
  const out = new Set([...s.told, ...s.queued]);
  const unread = Math.max(0, (lineOf(es)?.bails ?? s.bailsSeen) - s.bailsSeen);
  const told = new Set(s.told);
  for (let i = 0; i < unread; i++) {
    const next = s.owed.find((d) => !standing.has(d.id) && !told.has(d.id));
    if (next === undefined) break;
    told.add(next.id);
    out.add(next.id);
  }
  return out;
}

/** Whether she starts her next turn Winded: a Bailiff stands, or under breath she owed at her turn's end and their turn took health (promises 15, 28). */
function windedNext(es: EncSim, s: DebtState): boolean {
  if (standingFor(es, s).size > 0) return true;
  return debtTuning(es.game).breath === "winded" && s.owedAtEnd && es.run.hp < s.hpAtEnd;
}

/** The energy Speed gives next turn: on a turn her line came through their turn (it rides now), or every turn under round 1's sizes. */
function speedNext(es: EncSim): number {
  if (!giftWorks(es, "speed")) return 0;
  const z = giftSizes(es.game).speed;
  const riding = (lineOf(es)?.tricks.length ?? 0) > 0;
  return z.everyTurn || riding ? z.energy : 0;
}

/**
 * The parts that lean into debts, a fight, on the line's own reading of a fight (line/value.ts `A_FIGHT`: her turns and
 * the tricks she plays a turn) and its price of foe health (`FOE_HP`). A run that owes meets a Bailiff at each act's
 * boss and rarely between (T3: 291 and 315 Bailiffs at a boss in 200 runs, 4 and 0 outside), about one fight in ten,
 * where he stands about two of her turns. A deck that takes Cracked Deck holds a gift at least.
 */
const BAILIFFS_A_FIGHT = 0.1;
const BAILIFF_TURNS = 2;
const GIFTS_HELD = 1;

export function debtRelicWorth(game: Game, relic: RelicId): number {
  const parts = lineTuning(game).parts;
  const t = debtTuning(game);
  const tricks = A_FIGHT.turns * A_FIGHT.tricks;
  if (relic === part("cracked_deck")) return parts.crackedDeck * GIFTS_HELD * tricks * FOE_HP;
  if (relic === part("hook_bearings")) return parts.hookBearings * A_FIGHT.tricks * BAILIFF_TURNS * BAILIFFS_A_FIGHT * FOE_HP;
  if (relic === part("bailiffs_receipt")) return (1 - t.receipt) * t.bailiff.hp[0] * FOE_HP * BAILIFFS_A_FIGHT;
  return 0;
}
