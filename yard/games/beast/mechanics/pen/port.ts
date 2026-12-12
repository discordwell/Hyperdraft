// The press's port onto the fight (types.ts `PressPort`), over core's exported verbs: the one way the press reads and
// writes the encounter. Owned by the T4 unit "pen".

import type { EffectSource, EncSim, EnemyState, EnemyUid, StatusKey, StatusStacks } from "../../../../packages/core/src/index.ts";
import { changeStacks, defeatEnemies, emitMech, enemyDef, healEnemy, hesitate, loseHp } from "../../../../packages/core/src/index.ts";
import { RILED, SHAKEN } from "../../content/keys.ts";
import type { PenState, PressPort, ThingData, ThingView } from "../types.ts";
import { PEN, key } from "../types.ts";
import { thingOf } from "./data.ts";
import { penSayIn } from "./words.ts";

/** A thing with no pen data plays as a Safe thing that pushes with nothing (the pen's check reports it). */
const NO_DATA: ThingData = { strain: 0, cls: "safe" };

const asUid = (uid: number): EnemyUid => uid as EnemyUid;

/** A thing's stacks of a status of the game's own table (core's `Statuses` type names the classic four). */
export const stacksOf = (e: EnemyState, id: StatusKey): number => (e.statuses as unknown as StatusStacks)[id] ?? 0;
const unit = (uid: number) => ({ unit: "enemy", uid: asUid(uid) }) as const;

/** The pen's fight state in this fight. */
export function penIn(es: EncSim): PenState {
  const s = es.enc.mech?.[PEN];
  if (s === undefined || s === null) throw new Error("the pen keeps no state in this fight");
  return s as unknown as PenState;
}

/** A thing on the board as the press reads it: its nerve, its Fright (nerve less health, plus panic), its data. */
export function viewOf(es: EncSim, pen: PenState, e: EnemyState): ThingView {
  const d = thingOf(es.game, e.enemy) ?? NO_DATA;
  return {
    uid: e.uid,
    enemy: e.enemy,
    nerve: e.maxHp,
    fright: e.maxHp - e.hp + (pen.past[key(e.uid)] ?? 0),
    strain: d.strain,
    cls: d.cls,
    porter: d.porter === true,
  };
}

/**
 * The hit a thing shows for the things' next turn: each attack of its shown move, its amount times its hits, before
 * any status. 0 for a thing that shows no move or hesitates.
 */
export function shownHit(es: EncSim, e: EnemyState): number {
  if (e.intent === null || e.intent.hesitate) return 0;
  const action = enemyDef(es.game.content, e.enemy).pattern.actions.find((a) => a.id === e.intent!.action);
  if (action === undefined) return 0;
  let n = 0;
  for (const op of action.effect) {
    if (op.op !== "attack" || typeof op.amount !== "number") continue;
    n += op.amount * (typeof op.times === "number" ? op.times : 1);
  }
  return n;
}

/** One attack's amount of a thing's shown move (its largest), before any status: what Riled adds half of. */
function shownAttack(es: EncSim, e: EnemyState): number {
  if (e.intent === null || e.intent.hesitate) return 0;
  const action = enemyDef(es.game.content, e.enemy).pattern.actions.find((a) => a.id === e.intent!.action);
  if (action === undefined) return 0;
  return Math.max(0, ...action.effect.map((op) => (op.op === "attack" && typeof op.amount === "number" ? op.amount : 0)));
}

/**
 * The real port: `things` from `es.enc.enemies` with each thing's data (`data.ts thingOf`) and Fright (its nerve less
 * its health, plus `past`); `loseNerve` by core `loseHp` (so the lab reads it as health lost, X4-contract HR-A);
 * `restoreNerve` by `healEnemy`; `hold` by `hesitate`; `rile` and `shake` by the pack's `riled` and `shaken` statuses
 * (`changeStacks`); `cage` by `defeatEnemies(es, uids, "caged")`, one batch; `emit` by `emitMech` with `about.foe` and
 * the pen's words naming the things each event is about (`words.ts penSayIn`).
 *
 * `pen` is the state whose panic `things` reads: the fight's own, or a copy a forecast runs the press on. `by` is the card
 * whose word to the pen this port carries (a scare, a Loud number): the nerve it takes is that card's work, so core's
 * `loseHp` names it, and the strength measure and the balance page credit the card, not Bleeding (LN115, the maintainer
 * 2026-12-11). A port with no card (the press, a trophy, a dare's cheer) names none.
 */
export function penPort(es: EncSim, pen: PenState = penIn(es), by?: EffectSource): PressPort {
  const find = (uid: number): EnemyState | undefined => es.enc.enemies.find((e) => e.uid === uid);
  return {
    things: () => es.enc.enemies.map((e) => viewOf(es, pen, e)),
    loseNerve: (uid, n) => {
      const e = find(uid);
      if (e === undefined || n <= 0) return 0;
      const took = Math.min(n, e.hp);
      if (took > 0) loseHp(es, unit(uid), took, by);
      return took;
    },
    restoreNerve: (uid, left) => {
      const e = find(uid);
      if (e !== undefined && left > e.hp) healEnemy(es, asUid(uid), left - e.hp);
    },
    hold: (uid) => void hesitate(es, asUid(uid)),
    // A burst's harder hit (2.4 step 3): Riled's stacks of `halves` halves of its shown hit, rounded up (half again as
    // hard at a fight's first burst, twice at its second, and so on: S21), which the pen takes off at the next turn's
    // start (index.ts).
    rile: (uid, halves) => {
      const e = find(uid);
      if (e === undefined) return;
      const more = Math.ceil((shownAttack(es, e) * halves) / 2) - stacksOf(e, RILED);
      if (more > 0) changeStacks(es, unit(uid), RILED, more);
    },
    shake: (uid, on) => {
      const e = find(uid);
      if (e === undefined) return;
      const now = stacksOf(e, SHAKEN);
      if (on && now === 0) changeStacks(es, unit(uid), SHAKEN, 1);
      if (!on && now > 0) changeStacks(es, unit(uid), SHAKEN, -now);
    },
    cage: (uids) => void defeatEnemies(es, uids.map(asUid), "caged"),
    emit: (ev, n, foe, by) => emitMech(es, PEN, ev, n, () => penSayIn(es, pen, ev, n, foe, by), foe === undefined ? undefined : { foe: asUid(foe) }),
  };
}
