// The Work's port onto the fight (types.ts WorkPort), over core's exported verbs: the one way the Work reads and
// writes the encounter. Owned by the T4 unit "course".

import type { CardUid, EncSim, EnemyUid } from "../../../../packages/core/src/index.ts";
import { addBlock, dealHit, emitMech, enemyByUid, hesitate, removeFromHand, toDiscard, toExhausted } from "../../../../packages/core/src/index.ts";
import type { WorkPort } from "../types.ts";
import { COURSE } from "../types.ts";
import { isNight, snapsOf } from "./data.ts";

/** A card leaves the hand for the exhausted pile, where it waits while it stands or after it is used up. */
function leaveHand(es: EncSim, card: number): void {
  const uid = card as CardUid;
  if (es.enc.piles.hand.some((h) => h.uid === uid)) removeFromHand(es, uid);
  toExhausted(es, uid);
}

/** The port the course module gives the Work: core's verbs on this encounter. */
export function coursePort(es: EncSim): WorkPort {
  return {
    foes: () => es.enc.enemies.map((e) => e.uid),
    night: (foe) => {
      const e = enemyByUid(es, foe as EnemyUid);
      return e !== null && isNight(es.game, e.enemy);
    },
    snaps: (foe) => {
      const e = enemyByUid(es, foe as EnemyUid);
      return e === null ? 0 : snapsOf(es.game, e.enemy);
    },
    snap: (foe, amount) => {
      if (amount <= 0) return;
      dealHit(es, { src: "enemy", enemy: foe as EnemyUid }, { unit: "enemy", uid: foe as EnemyUid }, { unit: "player" }, amount, true);
    },
    hit: (card, foe, amount) => {
      if (amount <= 0) return;
      dealHit(es, { src: "card", card: card as CardUid, attack: true }, { unit: "player" }, { unit: "enemy", uid: foe as EnemyUid }, amount, true);
    },
    guard: (amount) => addBlock(es, { unit: "player" }, amount),
    stone: (foe) => hesitate(es, foe as EnemyUid),
    built: (card) => leaveHand(es, card),
    usedUp: (card) => leaveHand(es, card),
    toppled: (card) => toDiscard(es, card as CardUid),
    emit: (ev, n) => emitMech(es, COURSE, ev, n),
    fired: () => {},
    over: () => es.enc.outcome !== null,
  };
}
