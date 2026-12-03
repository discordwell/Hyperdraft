// The player's turn. Unit: engine (U1).

import type { CardUid } from "../ids.ts";
import type { EncSim } from "../rules.ts";
import { defOf } from "./lookup.ts";
import { bleed, decayStatuses } from "./statuses.ts";
import { staticTotal } from "./triggers.ts";
import { fireHook } from "./triggers.ts";
import { drive } from "./interpreter.ts";
import { discardHandAtEndOfTurn, drawCards } from "./zones.ts";
import { runEnemyTurn } from "./enemy-turn.ts";

/**
 * Rule 13, in order: Block removed (not on turn 1); Bleeding; Drunk drops (rules.drink.turnStart);
 * energy set to economy.energy plus energyPerTurn statics; draw economy.draw
 * plus drawPerTurn statics (zones.drawCards); then turnStart triggers, relics in
 * the order got and then Habits in the order played. Resets `turnState`.
 */
export function startPlayerTurn(es: EncSim): void {
  const { enc, log } = es;
  const { economy } = es.game.content;
  const player = enc.player;
  log.open("turnStart", `Turn ${enc.turn + 1}`);
  enc.turn += 1;
  enc.phase = "player";
  // Rule 24: this turn's spend limit changes start from nothing.
  enc.turnState = { spendDelta: 0, bothPlayed: [], placed: false };
  log.emit({ e: "turnStarted", turn: enc.turn });

  // Rule 13: Block gained before your first turn (a start-of-encounter effect) is kept on turn 1.
  if (player.block > 0 && enc.turn > 1) {
    const removed = player.block;
    player.block = 0;
    log.emit({ e: "block", unit: { unit: "player" }, delta: -removed, after: 0 });
  }
  bleed(es, { unit: "player" });
  if (enc.outcome === null) {
    es.game.rules.drink.turnStart(es);
    const energy = Math.max(0, economy.energy + staticTotal(es, "energyPerTurn"));
    if (energy !== player.energy) {
      log.emit({ e: "energy", delta: energy - player.energy, after: energy });
      player.energy = energy;
    }
    drawCards(es, Math.max(0, economy.draw + staticTotal(es, "drawPerTurn")));
    // Draw triggers (Matchbook, Master Plan) run before start-of-turn effects.
    drive(es);
  }
  if (enc.outcome === null) {
    fireHook(es, { on: "turnStart" });
    drive(es);
  }
  log.close();
}

/**
 * Rule 21, in order: the chosen spend (already legal) goes to
 * caseTrack.endTurnSpend, which does Hunch, placement and the Floor; then the
 * rest of the hand is discarded except Pocket cards (zones.discardHandAtEndOfTurn);
 * then the player's Exposed and Shaken drop by 1 (rule 76). Unless the
 * encounter ended, the enemy turn runs (enemy-turn.ts) and the next turn starts.
 */
export function endTurn(es: EncSim, spend: readonly CardUid[], optionalFirst: boolean): void {
  const { enc, log } = es;
  log.open("endTurn", `End of turn ${enc.turn}`);
  es.game.rules.caseTrack.endTurnSpend(es, spend, optionalFirst);
  if (enc.outcome === null) {
    discardHandAtEndOfTurn(es);
    decayStatuses(es, "player");
    // Rule 17: unused energy is lost.
    if (enc.player.energy !== 0) {
      log.emit({ e: "energy", delta: -enc.player.energy, after: 0 });
      enc.player.energy = 0;
    }
  }
  log.close();
  if (enc.outcome !== null) return;
  runEnemyTurn(es);
  if (enc.outcome !== null) return;
  startPlayerTurn(es);
}

/** Every legal spend set for the current hand: subsets of spendable cards (not Junk) of size 0..spendLimit. */
export function spendSets(es: EncSim): CardUid[][] {
  // Rule 9: Junk cannot be spent.
  const spendable = es.enc.piles.hand
    .map((h) => h.uid)
    .filter((uid) => defOf(es.game, es.run, uid).type !== "junk")
    .sort((a, b) => a - b);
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
