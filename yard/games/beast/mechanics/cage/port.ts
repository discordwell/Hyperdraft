// The cage's port onto the engine (types.ts `CagePort`): core's verbs behind the one interface `cage/rules.ts` reads and
// writes the fight through. Owned by the T4 unit "cage": the signatures are the architect's.
//
// Fright lowers a thing's health through core's `loseHp` with the card as its source (LN36, LN115); a burst's half nerve
// is core's `healEnemy`; a door is one `defeatEnemies(es, uids, "caged")`; Cornered is core's `hitBonus` status
// (content/keys.ts `CORNERED`), Starstruck core's `dealsLess` for one move (`STARSTRUCK`), a prize core's `hesitate`;
// a held door's price is core's `loseHp` on the player, which Block does not stop; the Counting Man's count and fork
// left's bite are core's `hitBonus` status under the count's key (`COUNTED`).
//
// Two members the rules read are not in types.ts yet: `CagePort.count` and `ThingView.star` (the T4 unit rules asks the
// integrator to add them). The port gives both already (`Port`, `View`), so it holds the contract before and after.

import type { CardUid, EffectSource, EncSim, EnemyState, EnemyUid, StatusKey, StatusStacks, UnitRef } from "../../../../packages/core/src/index.ts";
import { addBlock, changeStacks, defeatEnemies, drawCards, emitMech, enemyDef, healEnemy, hesitate, loseHp } from "../../../../packages/core/src/index.ts";
import { CORNERED, COUNTED, STARSTRUCK } from "../../content/keys.ts";
import type { CagePort, ThingData, ThingView } from "../types.ts";
import { CAGE } from "../types.ts";
import { hidersIn, thingDataOf } from "./data.ts";
import { cageTuning } from "./tuning.ts";

/** The port as built: the contract's, and `count`, which adds n to a thing's count (each n harder on every hit after). */
export type Port = CagePort & { readonly count: (uid: number, n: number) => void };
/** A thing as the port shows it: the contract's view, and whether it is Starstruck now (Never Seen Anything Like It reads it). */
export type View = ThingView & { readonly star: boolean };

/** A thing with no cage data plays as a Safe thing that pushes with nothing (the cage's check reports it). */
const NO_DATA: ThingData = { push: 0, cls: "safe" };

const asUid = (uid: number): EnemyUid => uid as EnemyUid;
const enemyUnit = (uid: number): UnitRef => ({ unit: "enemy", uid: asUid(uid) });
const PLAYER: UnitRef = { unit: "player" };

/** A thing's stacks of a status of the game's own table (core's `Statuses` type names the classic four). */
export const stacksOf = (e: EnemyState, id: StatusKey): number => (e.statuses as unknown as StatusStacks)[id] ?? 0;

/**
 * A thing's shown move's largest hit and how many times it lands, before any status: what Cornered is sized from (2.6).
 * 0 and 0 for a thing that shows no move, hesitates (a prize: the move does not land) or shows a move with no hit.
 */
export function shownHit(es: EncSim, e: EnemyState): { readonly hit: number; readonly times: number } {
  if (e.intent === null || e.intent.hesitate) return { hit: 0, times: 0 };
  const action = enemyDef(es.game.content, e.enemy).pattern.actions.find((a) => a.id === e.intent!.action);
  let best = { hit: 0, times: 0 };
  for (const op of action?.effect ?? []) {
    if (op.op !== "attack" || typeof op.amount !== "number" || op.amount <= best.hit) continue;
    best = { hit: op.amount, times: typeof op.times === "number" ? op.times : 1 };
  }
  return best;
}

/** A thing on the board as the rules read it (types.ts `ThingView`): its nerve and what is left of it, its data, its shown hit. */
export function viewOf(es: EncSim, e: EnemyState, hiders: ReadonlySet<string> = hidersIn(es.game, es.enc.caseId)): View {
  const d = thingDataOf(es.game, e.enemy) ?? NO_DATA;
  const { hit, times } = shownHit(es, e);
  return {
    uid: e.uid,
    enemy: e.enemy,
    nerve: e.maxHp,
    left: e.hp,
    push: Math.round((d.push * cageTuning(es.game).pushBps) / 10000),
    cls: d.cls,
    hides: hiders.has(e.enemy),
    counts: d.counts ?? 0,
    hit,
    times,
    star: stacksOf(e, STARSTRUCK) > 0,
  };
}

/**
 * The real port, for one card (the source of its Fright, LN115: core's `loseHp` names it, so the strength measure and
 * the balance page credit the card and not Bleeding) or for none (the turn's end and start, an enemy's word). Its
 * events are the cage's (`emitMech`), about the thing they name and the card where there is one, worded by the cage's
 * `tell`.
 */
export function cagePort(es: EncSim, card: CardUid | null): Port {
  const find = (uid: number): EnemyState | undefined => es.enc.enemies.find((e) => e.uid === uid);
  const by: EffectSource | undefined = card === null ? undefined : { src: "card", card, attack: false };
  const setStacks = (uid: number, status: StatusKey, n: number): void => {
    const e = find(uid);
    if (e === undefined) return;
    const now = stacksOf(e, status);
    if (n !== now) changeStacks(es, enemyUnit(uid), status, n - now);
  };
  return {
    things: () => {
      const hiders = hidersIn(es.game, es.enc.caseId);
      return es.enc.enemies.map((e) => viewOf(es, e, hiders));
    },
    loseNerve: (uid, n) => {
      const e = find(uid);
      if (e === undefined || n <= 0) return 0;
      const took = Math.min(n, e.hp);
      if (took > 0) loseHp(es, enemyUnit(uid), took, by);
      return took;
    },
    restoreNerve: (uid, left) => {
      const e = find(uid);
      if (e !== undefined && left > e.hp) healEnemy(es, asUid(uid), left - e.hp);
    },
    cage: (uids) => void defeatEnemies(es, uids.map(asUid), "caged"),
    corner: (uid, stacks) => setStacks(uid, CORNERED, Math.max(0, stacks)),
    // One move (promise 25): a thing already Starstruck is not Starstruck twice.
    star: (uid) => {
      const e = find(uid);
      if (e !== undefined && stacksOf(e, STARSTRUCK) === 0) changeStacks(es, enemyUnit(uid), STARSTRUCK, 1);
    },
    hesitate: (uid) => hesitate(es, asUid(uid)),
    count: (uid, n) => {
      if (n > 0 && find(uid) !== undefined) changeStacks(es, enemyUnit(uid), COUNTED, n);
    },
    draw: (n) => (n > 0 ? drawCards(es, n) : 0),
    block: (n) => addBlock(es, PLAYER, n),
    hurt: (n) => {
      if (n > 0) loseHp(es, PLAYER, n);
    },
    health: () => es.run.hp,
    row: () => {
      const map = es.run.map;
      const at = map?.at ?? null;
      const stop = at === null ? undefined : map!.stops.find((x) => x.id === at);
      return stop === undefined ? 0 : stop.row + 1;
    },
    emit: (ev, n, foe) => {
      const about = { ...(foe === undefined ? {} : { foe: asUid(foe) }), ...(card === null ? {} : { card }) };
      emitMech(es, CAGE, ev, n, undefined, Object.keys(about).length === 0 ? undefined : about);
    },
  };
}
