// The fall's worth to the players that search and draft, in health: what a position holds that the chassis's own leaf
// (sim eval.ts: her health, the foes' health) cannot see. Read once the hunt's turn is over and before her next begins.

import type { CardId, EncSim, Game, RelicId } from "../../../../packages/core/src/index.ts";
import type { FallState } from "../types.ts";
import { cardOf, caseOf, faceAt, foeOf, keepsakeOf } from "./data.ts";
import { hunterOf, kinOf, kinPower, powerOf, toughnessOf } from "./floor.ts";
import { deedDone } from "./run.ts";
import { fallTuning } from "./tuning.ts";

/** Ten catch are about one health (sim EVAL_WEIGHTS.optionalGold). */
const CATCH = 0.1;

export function fallValue(es: EncSim, s: FallState, runWorth?: number): number {
  const won = fallWonValue(es, s, runWorth);
  if (es.enc.outcome === "victory") return won;
  let v = won - 0.3 * (hunterOf(es)?.hp ?? 0);
  for (const e of kinOf(es)) v -= 1.4 * kinPower(es, s, e);
  for (const f of s.followers) v += 1 + 1.8 * powerOf(es, s, f) + 0.5 * toughnessOf(es, s, f);
  return v + 0.2 * s.fall + 2 * s.sources.length + es.enc.piles.hand.length;
}

/** The deeds a win now would have done, at their catch, times `runWorth`: all a fight's state leaves the run. */
export function fallWonValue(es: EncSim, s: FallState, runWorth?: number): number {
  const done = (caseOf(es.game, es.enc.caseId).deeds ?? []).filter((d) => deedDone(s, d)).length;
  return done * fallTuning(es.game).deedPays * CATCH * (runWorth ?? 1);
}

/** The hunter's health lost, as a share. */
export function fallProgress(es: EncSim, _s: FallState): number {
  const hunter = es.enc.enemies.find((e) => foeOf(es.game, e.enemy)?.role === "hunter");
  if (hunter !== undefined) return hunter.maxHp <= 0 ? 1 : Math.min(1, Math.max(0, 1 - Math.max(0, hunter.hp) / hunter.maxHp));
  return es.enc.defeated.some((d) => foeOf(es.game, d.enemy)?.role === "hunter") ? 1 : 0;
}

/** A card's worth to the run policy: one play of it, in health. */
export function fallCardWorth(game: Game, card: CardId, upgraded: boolean): number {
  const data = cardOf(game, card);
  if (data === null) return 0;
  if (data.kind === "source") return 4;
  const face = faceAt(data, upgraded ? 1 : 0);
  return (face.body === undefined ? 4 : 3 * face.body.power + face.body.toughness + 1) + 1.5 * face.rule.length;
}

/** A keepsake's worth a fight, in health; 0 for a relic the fall does not read. */
export const fallRelicWorth = (game: Game, relic: RelicId): number => (keepsakeOf(game, relic) === null ? 0 : 3);
