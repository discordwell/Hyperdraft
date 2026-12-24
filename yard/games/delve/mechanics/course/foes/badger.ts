// The Badger (2026-12-24): one of the bosses of Act 1. At each notch of his health he strikes, and then he digs in. Asleep
// he strikes nobody and heals, until her Work wakes him, angrier each time, or his turns are up: she picks how long she has
// to get ready.
//
// He digs in after his blow and not in place of it: a sleep is a rest she pays for with his healing, and not a present for
// hitting hard. With the blow left out, each notch she passed saved her one, and the strongest test player lost 2 health to him.
//
// Why nobody waits for ever: a sleep left alone gives him back about all she took from one notch to the next, and he is
// up by himself after it. Each notch sends him down once, so what he has healed is taken again and there is no new sleep;
// and he strikes before each, so there is a blow between any two.
//
// He sleeps a number of turns and not until he is back at his notch: with that, Cracks that take what he heals had him
// asleep till he was dead.

import type { EnemyState, EnemyUid } from "../../../../../packages/core/src/index.ts";
import { applyStatus, enemyByUid } from "../../../../../packages/core/src/index.ts";
import { BADGER } from "../../../content/act1/foes.ts";
import { RISE } from "../../../content/statuses.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** What he does in place of his blow while he is down (content/act1/foes.ts, his asides). */
const SLEEP = "Sleep";

/** How many notches he has dug in at. */
const dug = (x: FoeCtx): number => Number(x.me.own?.["dug"] ?? 0);

/** Whether he is down at a notch he has not dug in at yet. */
const due = (x: FoeCtx): boolean => {
  const { hp, maxHp } = enemyByUid(x.es, x.foe as EnemyUid) as EnemyState;
  return Array.from({ length: BADGER.parts - 1 }, (_, i) => i + 1).filter((i) => hp * BADGER.parts <= maxHp * (BADGER.parts - i)).length > dug(x);
};

/** His move this turn: his blow, whatever notch he is at. */
const moveFor = (x: FoeCtx, order: string): string => (x.me.asleep !== undefined ? SLEEP : order);

/** Shows his move, and what stands on him asleep. */
function look(x: FoeCtx): void {
  const { me } = x;
  if (me.asleep !== undefined) me.asleep = { ...me.asleep, woken: x.wouldLand(x.order, BADGER.angrier) };
  if (x.move !== null) x.show(moveFor(x, x.order));
}

/** Her Work has woken him, by this card of hers where one did. His number is how often. */
function wakes(x: FoeCtx, by: number | undefined): void {
  const { es, me } = x, uid = x.foe as EnemyUid;
  if (me.asleep === undefined) return;
  delete me.asleep;
  me.n = (me.n ?? 0) + 1;
  x.sign("wakes", by === undefined ? { foe: x.foe } : { card: by }, BADGER.angrier);
  applyStatus(es, { unit: "enemy", uid }, RISE, BADGER.angrier, { source: { src: "enemy", enemy: uid }, target: null, subject: null, paired: false });
}

export const badger: Foe = {
  says: () => `At each of the ${BADGER.parts - 1} notches of his health he digs in, sleeps for up to ${BADGER.sleeps} turns and heals ${BADGER.heals} each turn. A hit or any noise wakes him, and each time he hits ${BADGER.angrier} harder for good.`,
  brief: () => `At each notch he digs in and sleeps; a hit or any noise wakes him, and then he hits ${BADGER.angrier} harder for good.`,
  more: [
    "When your Work has brought him down to a notch, he strikes on his own turn as ever, and then he digs in.",
    "Any hit wakes him, from a card or from a thing that stands, and so does any noise your Work makes: ore dug and rings, less what a card takes off. Then he strikes that same turn. Cracks do not wake him.",
    `Left alone he is up by himself after ${BADGER.sleeps} turns, and hits no harder than before.`,
    "Each notch sends him down once, though he heals back over it. Down past two at once, he digs in again after his next blow, if he is still below the second.",
  ],
  has: (me) => (me.asleep === undefined ? null : `He is asleep. Woken now he strikes for ${me.asleep.woken}. Left alone he is up in ${me.asleep.turns === 1 ? "1 turn" : `${me.asleep.turns} turns`}.`),
  shows: moveFor,
  readies: look,
  landed: (x, hit) => {
    wakes(x, hit.card);
    look(x);
  },
  counted: (x, { laid, noise }) => {
    if (noise > 0) wakes(x, laid.find((l) => l.dug)?.uid);
    look(x);
  },
  after: (x) => {
    const { me } = x;
    if (me.asleep !== undefined) {
      const turns = me.asleep.turns - 1;
      if (turns > 0) me.asleep = { ...me.asleep, turns };
      else {
        delete me.asleep;
        x.sign("up", { foe: x.foe });
      }
    } else if (due(x)) {
      me.own = { dug: dug(x) + 1 };
      me.asleep = { heals: BADGER.heals, turns: BADGER.sleeps, woken: x.wouldLand(x.order, BADGER.angrier) };
      x.sign("beds", { foe: x.foe });
    }
  },
};
