// The player's turn. Unit: engine (U1).

import type { CardUid } from "../ids.ts";
import type { EncSim } from "../rules.ts";
import { freshTurnState } from "../state.ts";
import { defOf } from "./lookup.ts";
import { bleed, decayStatuses } from "./statuses.ts";
import { hasStatic, staticTotal, staticsOf } from "./triggers.ts";
import { fireHook } from "./triggers.ts";
import { drive, pushEffect } from "./interpreter.ts";
import { discardHandAtEndOfTurn, drawCards } from "./zones.ts";
import { runEnemyTurn } from "./enemy-turn.ts";
import type { ActWatch } from "./enemy-turn.ts";
import { billChances, billOf, blurredSpendable, endBillMarks, rollReeling } from "./bill.ts";

/**
 * Rule 13, in order: Block removed (not on turn 1); Bleeding; the bill read
 * from Drunk (rule 165, engine/bill.ts); Drunk drops (rules.drink.turnStart);
 * energy set to economy.energy plus energyPerTurn statics (added to the
 * carried energy under energyCarry, V34e); draw tuning.draw plus drawPerTurn
 * statics (zones.drawCards), each card that is not Junk rolled for Blur as it
 * joins the hand (rule 166); Reeling rolled (rule 169); then turnStart
 * triggers, relics in the order got and then Habits in the order played;
 * then the effects stored for this turn, in the order stored (V11). Cards
 * those last two draw are never Blurred (rule 168). Resets `turnState`.
 */
export function startPlayerTurn(es: EncSim): void {
  const { enc, log } = es;
  const { economy, tuning } = es.game.content;
  const player = enc.player;
  log.open("turnStart", `Turn ${enc.turn + 1}`);
  enc.turn += 1;
  enc.phase = "player";
  // Rule 24: this turn's spend limit changes start from nothing.
  enc.turnState = freshTurnState();
  log.emit({ e: "turnStarted", turn: enc.turn });

  // Rule 13: Block gained before your first turn (a start-of-encounter effect) is kept on turn 1.
  if (player.block > 0 && enc.turn > 1) {
    const removed = player.block;
    player.block = 0;
    log.emit({ e: "block", unit: { unit: "player" }, delta: -removed, after: 0 });
  }
  bleed(es, { unit: "player" });
  if (enc.outcome === null) {
    // 2026-12-03, the owner's "play now, pay later": the bill reads Drunk before it drops (rules 13, 165).
    const bill = billOf(player.drunk, tuning);
    const chances = billChances(bill, tuning);
    es.game.rules.drink.turnStart(es);
    // V34e: with energy carried over, rule 13's "set to 3" is "gain 3".
    const carried = hasStatic(es, "energyCarry") ? player.energy : 0;
    const energy = carried + Math.max(0, economy.energy + staticTotal(es, "energyPerTurn"));
    if (energy !== player.energy) {
      log.emit({ e: "energy", delta: energy - player.energy, after: energy });
      player.energy = energy;
    }
    drawCards(es, Math.max(0, tuning.draw + staticTotal(es, "drawPerTurn")), chances.blur);
    // Draw triggers (Matchbook, Master Plan) run before start-of-turn effects.
    drive(es);
    // Rules 13 and 169: Reeling is rolled after the draw, before start-of-turn effects, so a relic sees it.
    if (enc.outcome === null) rollReeling(es, chances.reel, bill);
  }
  if (enc.outcome === null) {
    fireHook(es, { on: "turnStart" });
    drive(es);
  }
  // V11: effects stored for this turn, after relics and Habits, in the order
  // stored. They go on the stack together, the first on top, so one that
  // pauses for a choice carries the rest into `pending` with it.
  const due = enc.delayed.filter((d) => d.turn === enc.turn);
  enc.delayed = enc.delayed.filter((d) => d.turn !== enc.turn);
  if (enc.outcome === null) {
    for (let i = due.length - 1; i >= 0; i--) pushEffect(es, due[i]!.effect, { source: due[i]!.source, target: null, subject: null, paired: false }, null);
    drive(es);
  }
  log.close();
}

/**
 * Rule 21, in order: the chosen spend (already legal, step 1) goes to
 * caseTrack.endTurnSpend, which does steps 2 to 6 (turnEnd triggers, Hunch,
 * placement, the Floor, Spent: texts); then (step 7) the rest of the hand is
 * discarded except Pocket cards and the cards endOfTurnKeep statics keep
 * (zones.discardHandAtEndOfTurn); then (step 8) the player's Exposed and
 * Shaken drop by 1 (rule 76); then Blur and Reeling end (rules 167, 170);
 * then rule 17, with energyCarry's cap (V34e).
 * Unless the encounter ended, the enemy turn runs (enemy-turn.ts) and the
 * next turn starts.
 */
export function endTurn(es: EncSim, spend: readonly CardUid[], optionalFirst: boolean): void {
  endTurnThroughEnemyTurn(es, spend, optionalFirst);
  if (es.enc.outcome !== null) return;
  startPlayerTurn(es);
}

/**
 * endTurn short of the next turn: rule 21 and the enemy turn, stopping before
 * the next draw, so a search can value the end of a turn and the screen can
 * forecast it (`watch`, forecast.ts).
 */
export function endTurnThroughEnemyTurn(es: EncSim, spend: readonly CardUid[], optionalFirst: boolean, watch?: ActWatch): void {
  const { enc, log } = es;
  log.open("endTurn", `End of turn ${enc.turn}`);
  es.game.rules.caseTrack.endTurnSpend(es, spend, optionalFirst);
  if (enc.outcome === null) {
    discardHandAtEndOfTurn(es);
    decayStatuses(es, "player");
    endBillMarks(es);
    // Rule 17: unused energy is lost, but for what energyCarry keeps.
    const kept = Math.min(enc.player.energy, energyCarryCap(es));
    if (enc.player.energy !== kept) {
      log.emit({ e: "energy", delta: kept - enc.player.energy, after: kept });
      enc.player.energy = kept;
    }
  }
  log.close();
  if (enc.outcome !== null) return;
  runEnemyTurn(es, watch);
}

/** V34e: how much energy rule 17 keeps; the largest cap in force, 0 without energyCarry. */
export function energyCarryCap(es: EncSim): number {
  let cap = 0;
  for (const s of staticsOf(es, "energyCarry")) cap = Math.max(cap, s.cap);
  return cap;
}

/**
 * The cards you may spend: the hand's, and the window's front card under
 * spendFromWindow (V34a). Junk never (rule 9); a Blurred card only under
 * Rosa's Tab (V34c) or Fork 3's blurSpendable (rule 167).
 */
export function spendableCards(es: EncSim): CardUid[] {
  const { piles } = es.enc;
  const front = piles.window[0];
  const blurredOk = blurredSpendable(es);
  const cards = piles.hand.filter((h) => blurredOk || h.blurred !== true).map((h) => h.uid);
  if (front !== undefined && hasStatic(es, "spendFromWindow")) cards.push(front);
  return cards.filter((uid) => defOf(es.game, es.run, uid).type !== "junk");
}

/** Every legal spend set: subsets of the spendable cards of size 0..spendLimit. */
export function spendSets(es: EncSim): CardUid[][] {
  const spendable = spendableCards(es).sort((a, b) => a - b);
  const limit = Math.min(spendable.length, Math.max(0, es.game.rules.caseTrack.spendLimit(es)));
  const out: CardUid[][] = [];
  // By size, then ascending uids: combinations in lexicographic order for each size.
  for (let size = 0; size <= limit; size++) {
    const pick = (from: number, chosen: CardUid[]): void => {
      if (chosen.length === size) {
        out.push([...chosen]);
        return;
      }
      for (let i = from; i <= spendable.length - (size - chosen.length); i++) {
        chosen.push(spendable[i]!);
        pick(i + 1, chosen);
        chosen.pop();
      }
    };
    pick(0, []);
  }
  return out;
}
