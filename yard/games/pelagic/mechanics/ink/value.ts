// The ink's worth (T4 unit ink, 2026-12-19; synthesis 6.2 `value`; docs/yard/harness/X4-contract.md, "A module's value
// at the search's leaf"). In health, sized from the game's own rules and the leaf's own prices, never fitted to a win
// rate. It reads and writes nothing else.
//
// - `inkValue`: the leaf is read after the turn's end and the hunt's turn, before the next start. The cut is in the
//   leaf's health already; what lies past it is the ink's to price: the bill owed (the health it will take, never below
//   1, and a card for its draw at `DRAW_WORTH`), the next bill's price, as far as this fight's inks have raised it over
//   the first's (a draw at `DRAW_WORTH`, health at its own; under `first: "free"` spending the free ink raises it by the
//   draw), and, where the first ink stops what later ones only halve (`form` "firstStops"), the stop once spent: half the
//   hunter's strike, what a stop keeps that a later halving does not. So the searching player spends a strong first ink
//   on a strike worth it, not on the first strike it meets (the ink's designer, 2026-12-21). At a won leaf, and as
//   `wonValue`, it is 0: no bill lands once the fight is won, and the ink carries nothing into the run, so `runWorth`
//   multiplies nothing.
// - `inkRelicWorth`: Old Shell's and Squirt's worth a fight, over `INKS_A_FIGHT` inks (the given first and one chosen).

import type { EncSim, Game, RelicId } from "../../../../packages/core/src/index.ts";
import { foeOf } from "../fall/data.ts";
import { theHunter } from "../fall/floor.ts";
import type { Bill, InkState } from "../types.ts";
import { billFor, cutFor, holdsOldShell, inkKeepsakeOf } from "./bill.ts";
import { inkTuning } from "./tuning.ts";

/**
 * A card drawn, in health: the leaf's own price of a card a draw brings (sim eval.ts `EVAL_WEIGHTS.missDraw`), stated
 * here, not imported, so the pack never loads the sim; test/ink.test.ts holds it to the leaf's. The bill's draw is that
 * card not drawn.
 */
export const DRAW_WORTH = 1.5;

/** A point of a foe's health, in the player's health (sim eval.ts `EVAL_WEIGHTS.enemyHp`), stated as `DRAW_WORTH` is. */
export const FOE_HP = 0.6;

/**
 * The inks of a fight a keepsake's worth is read over: the given first and one she chooses. F2's built bill is kept
 * while a second ink comes in some fights and not most (14.3), so two is the most a fight's keepsake is counted for.
 */
export const INKS_A_FIGHT = 2;

/** A bill's price in health: its health, and a card for its draw. */
export const billPrice = (b: Bill): number => b.health + (b.draw ? DRAW_WORTH : 0);

/** What a spent first ink that stopped the hunt's strikes keeps from her later: half the hunter's printed strike. */
function stopSpent(es: EncSim): number {
  const hunter = theHunter(es);
  const e = hunter === null ? undefined : es.enc.enemies.find((x) => x.uid === hunter);
  return e === undefined ? 0 : (foeOf(es.game, e.enemy)?.power ?? 0) / 2;
}

export function inkValue(es: EncSim, s: InkState, _runWorth?: number): number {
  if (es.enc.outcome === "victory") return 0;
  const t = inkTuning(es.game);
  const shell = holdsOldShell(es.game, es.run);
  let cost = 0;
  if (s.owed !== null) cost += Math.max(0, Math.min(s.owed.health, es.run.hp - 1)) + (s.owed.draw ? DRAW_WORTH : 0);
  cost += Math.max(0, billPrice(billFor(t, s.inks + 1, shell)) - billPrice(billFor(t, 1, shell)));
  if (s.inks > 0 && cutFor(t, 1).stop && !cutFor(t, 2).stop) cost += stopSpent(es);
  return cost > 0 ? -cost : 0;
}

/** What the ink's state is worth at a won leaf: nothing, since no bill lands once the fight is won. */
export function inkWonValue(_es: EncSim, _s: InkState, _runWorth?: number): number {
  return 0;
}

/** The kin standing as a fight of the content opens, on the mean over its fights (cases whose foes carry a hunter). */
export function kinAFight(game: Game): number {
  let fights = 0;
  let kin = 0;
  for (const c of Object.values(game.content.cases)) {
    const roles = c.enemies.map((slot) => foeOf(game, slot.enemy)?.role ?? null);
    if (!roles.includes("hunter")) continue;
    fights++;
    kin += roles.filter((r) => r === "kin").length;
  }
  return fights === 0 ? 0 : kin / fights;
}

/** Old Shell's and Squirt's worth a fight, in health; 0 for a relic the ink does not read. */
export function inkRelicWorth(game: Game, relic: RelicId): number {
  const k = inkKeepsakeOf(game, relic);
  if (k === null) return 0;
  const t = inkTuning(game);
  let worth = 0;
  for (let n = 1; n <= INKS_A_FIGHT; n++) {
    if (k.k === "oldShell") worth += billFor(t, n, false).health - billFor(t, n, true).health;
    else worth += k.n * n * kinAFight(game) * FOE_HP;
  }
  return worth;
}
