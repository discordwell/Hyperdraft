// The player's energy as it changes during the turn: by what a card costs, and by what an effect gives or takes. The
// energy a turn starts with, and what is lost as it ends, are the turn's own (turn.ts).

import type { EncSim, Game, Sim } from "../rules.ts";
import { dealRule } from "../content.ts";
import { runEnergyChanged } from "../mechanic.ts";
import { sumSaid, wordsOf } from "../text/words.ts";

/** What a point of energy is worth in what cards are paid with: 1, or so much gold under a deal that has no energy (content `DealRules` goldForEnergy). */
export const pointOf = (game: Game): number => dealRule(game, "goldForEnergy") ?? 1;

/** Whether cards are paid for in gold here. The energy a player has is then the gold he has, and stays from turn to turn. */
export const paysGold = (game: Game): boolean => dealRule(game, "goldForEnergy") !== undefined;

/** So many points of energy, in what cards are paid with here: "2 energy", "$4". */
export const energySaid = (game: Game, points: number): string => (paysGold(game) ? sumSaid(wordsOf(game), points * pointOf(game)) : `${points} ${wordsOf(game).energy ?? "energy"}`);

/** What a card of so many points takes to play: energy, or what a deal makes of it: gold (`goldForEnergy`), or nothing (`playsFree`). */
export const priceOf = (game: Game, points: number): number => (dealRule(game, "playsFree") === true ? 0 : pointOf(game) * points);

export function changeEnergy(es: EncSim, delta: number): void {
  const player = es.enc.player;
  const before = player.energy;
  const after = Math.max(0, before + delta);
  if (after === before) return;
  if (paysGold(es.game)) {
    es.run.gold += after - before;
    es.log.emit({ e: "gold", delta: after - before, after: es.run.gold });
  }
  player.energy = after;
  es.log.emit({ e: "energy", delta: after - before, after });
  runEnergyChanged(es, before, after);
}

/** Gold came or went in a fight where cards are paid for in it: what there is to pay with follows. */
export function inPurse(sim: Sim): void {
  const { state, game, log } = sim;
  if (state.screen.screen !== "encounter" || !paysGold(game)) return;
  const player = state.screen.enc.player;
  const has = Math.max(0, state.run.gold);
  if (player.energy === has) return;
  log.emit({ e: "energy", delta: has - player.energy, after: has });
  player.energy = has;
}
