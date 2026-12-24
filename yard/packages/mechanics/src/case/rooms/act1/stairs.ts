// Five on the Stairs (fights.md 13): they stand in a line, and only the front man reaches you and is reached. He hits
// harder for each man behind him, and what is left of the hit that drops him goes on to the next.

import type { ActionId, EncSim, EnemyUid } from "@yard/core";
import { showMove } from "@yard/core";
import { runAtOnce } from "../../steps.ts";
import { keep, roomOf, ruledFoes } from "../rule.ts";
import type { RoomRule } from "../rule.ts";

/** What each man behind him adds to the front man's hit, and what the two do: he swings, they wait. */
type Data = { readonly each: number; readonly swings: ActionId; readonly waits: ActionId };
const dataOf = (es: EncSim): Data => roomOf(es).rule as unknown as Data;

/** What was left of the hit that dropped the front man. */
type Left = { readonly over: number };

const front = (es: EncSim): EnemyUid | undefined => es.enc.enemies[0]?.uid;
/** What one of the line does where he stands. Whoever else came along stands in it too, and keeps his own moves: they reach you once he is in front. */
const place = (es: EncSim, foe: EnemyUid): ActionId | null => (!ruledFoes(es).some((e) => e.uid === foe) ? null : foe === front(es) ? dataOf(es).swings : dataOf(es).waits);
const stand = (es: EncSim, foe: EnemyUid): void => {
  const move = place(es, foe);
  if (move !== null) showMove(es, foe, move);
};

export const stairsRule: RoomRule<Left | null> = {
  id: "the_stairs",
  hooks: {
    // They took their places before the rule was here to ask.
    turnStart: (es, s) => {
      if (s !== null) return;
      keep(es, { over: 0 });
      for (const e of es.enc.enemies) stand(es, e.uid);
    },
  },
  afterFoeHit: (es, _s, hit) => {
    const he = es.enc.enemies.find((e) => e.uid === hit.foe);
    if (he !== undefined && he.hp <= 0) keep(es, { over: Math.max(0, hit.amount - hit.lost) });
  },
  foes: {
    move: (es, _s, foe, picked) => place(es, foe) ?? picked,
    attack: (es, _s, foe, as) => (foe === front(es) ? { amount: as.amount + dataOf(es).each * (es.enc.enemies.length - 1), times: as.times } : null),
    reach: (es, _s, foe) => foe === front(es),
    gone: (es, s) => {
      const next = front(es);
      keep(es, { over: 0 });
      if (next === undefined) return;
      stand(es, next);
      if ((s?.over ?? 0) > 0) runAtOnce(es, [{ op: "damage", amount: s!.over, times: 1, target: { sel: "chosen" } }], { source: { src: "case" }, target: next, subject: null, paired: false });
    },
    traits: (es, _s, foe) => (foe === front(es) ? [{ id: "at_the_front", name: "At the front", says: `Only he hits, and only he can be hit: ${dataOf(es).each} more for each man behind him. What's left of the hit that drops him lands on the next man.` }] : []),
  },
};
