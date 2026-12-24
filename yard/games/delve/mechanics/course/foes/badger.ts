// The Badger (2026-12-24): one of the bosses of Act 1. At each notch of his health he strikes, and then he digs in. Asleep
// he strikes nobody and heals, until her Work wakes him, angrier each time, or his turns are up: she picks how long she has
// to get ready.
//
// Woken he comes up from below that same turn, past her walls, and only Guard meets that blow. With his Claw there a wall took
// the whole of it, so the strongest test player woke him on her very next turn at 32 of 35 sleeps and never asked when. Up by
// himself he comes out with his Claw: who fetches him gets the other one.
//
// The longer he has slept, the weaker that blow is (2026-12-24, as asked). At the same number every turn she still woke him at
// once, in 19 of 20 fights: a turn of waiting gave him 10 health and her only another hand, and her Guard was gone by then. Now
// the number over his head falls while his health climbs. What waking adds for good is in his Claw alone, so that no number
// grows and shrinks in one place.
//
// He digs in after his blow and not in place of it: a sleep is a rest she pays for with his healing, and not a present for
// hitting hard. With the blow left out, each notch she passed saved her one, and the strongest test player lost 2 health to him.
//
// Why nobody waits for ever: a sleep left alone gives him back about all she took from one notch to the next, and he is
// up by himself after it. Each notch sends him down once, so what he has healed is taken again and there is no new sleep;
// and he strikes before each, so there is a blow between any two.
//
// Noise wakes him as it wakes all that sleeps in the game, at the mark (rule noise): what her Works have made since he dug in,
// whoever makes it. While any noise did, he woke with nothing laid in 21 of 28 turns (2026-12-24, counted), since a Fold that
// stands rings in every Work, and she had no choice.
//
// He sleeps a number of turns and not until he is back at his notch: with that, Cracks that take what he heals had him
// asleep till he was dead.

import type { EnemyState, EnemyUid } from "../../../../../packages/core/src/index.ts";
import { enemyByUid } from "../../../../../packages/core/src/index.ts";
import { BADGER } from "../../../content/act1/foes.ts";
import { NOISE_TUNING, noiseTuning } from "../../noise/tuning.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** What he does in place of his Claw while he is down, and as he is woken (content/act1/foes.ts, his asides). */
const SLEEP = "Sleep", BURST_UP = "Burst Up";

/** How many notches he has dug in at. */
const dug = (x: FoeCtx): number => Number(x.me.own?.["dug"] ?? 0);

/** Whether he is down at a notch he has not dug in at yet. */
const due = (x: FoeCtx): boolean => {
  const { hp, maxHp } = enemyByUid(x.es, x.foe as EnemyUid) as EnemyState;
  return Array.from({ length: BADGER.parts - 1 }, (_, i) => i + 1).filter((i) => hp * BADGER.parts <= maxHp * (BADGER.parts - i)).length > dug(x);
};

/** The block he comes up at in his next move, since her Work has woken him; undefined while he is not to. */
const risesAt = (x: FoeCtx): number | undefined => x.me.own?.["rises"] as number | undefined;

const moveFor = (x: FoeCtx, order: string): string => (x.me.asleep !== undefined ? SLEEP : risesAt(x) !== undefined ? BURST_UP : order);
/** The whole turns he has slept since he dug in, or had as he was woken. */
const slept = ({ me }: FoeCtx): number => (me.asleep !== undefined ? BADGER.sleeps - me.asleep.turns : Number(me.own?.["slept"] ?? 0));
/** What he comes up for, woken after so many turns of the `nth` time he digs in, from 1. */
const fromBelow = (nth: number, turns: number): number => BADGER.up + (nth - 1) * BADGER.deeper - turns * BADGER.fades;
/** What he strikes for if this Work wakes him. */
const woken = (x: FoeCtx): number => x.wouldLand(BURST_UP, 0);

/** Shows his move, and what stands on him asleep. */
function look(x: FoeCtx): void {
  const { me } = x;
  if (me.asleep !== undefined) me.asleep = { ...me.asleep, woken: woken(x) };
  if (x.move !== null) x.show(moveFor(x, x.order));
}

/** She has woken him, by this card of hers on its block where one did. His number is how often. */
function wakes(x: FoeCtx, by: { readonly card: number; readonly block: number } | undefined): void {
  const { me, c } = x, turns = slept(x);
  if (me.asleep === undefined) return;
  delete me.asleep;
  me.n = (me.n ?? 0) + 1;
  // What stands beside the course has no block, and he comes up at the end nearest to him.
  me.own = { ...me.own, slept: turns, rises: by === undefined || by.block < 0 ? c.len - 1 : by.block };
  x.sign("wakes", by === undefined ? { foe: x.foe } : { card: by.card }, BADGER.angrier);
}

/** 2026-12-24, as asked: "Any hit wakes him, and so does 3 noise." */
const WAKING = `Any hit wakes him, and so does ${NOISE_TUNING.mark} noise`;

export const badger: Foe = {
  // 2026-12-24, his words as asked, and "The longer he has slept, the weaker it is" on the number over his head (client/table.tsx `asleepHead`).
  says: () => `Three times he digs in, sleeps and heals ${BADGER.heals} each turn. ${WAKING}. Whoever wakes him gets his blow from below, past every wall; the longer he has slept, the weaker it is. So you choose when to wake him.`,
  brief: () => `At each notch he digs in and sleeps. ${WAKING}: he comes up past your walls that very turn, weaker the longer he has slept.`,
  more: [
    "When your Work has brought him down to a notch, he strikes on his own turn as ever, and then he digs in.",
    `A hit wakes him at once, from a card or from a thing that stands. Noise adds up from when he digs in: ore dug and rings, whatever makes them, less what a card takes off. At ${NOISE_TUNING.mark} he wakes as the Work ends, and the next time he digs in it starts from 0. Cracks do not wake him.`,
    `Woken he comes up from below that same turn. Your walls do not stop that blow, but Guard does. It hits for ${fromBelow(1, 0)} the first time he digs in, ${fromBelow(2, 0)} the second and ${fromBelow(3, 0)} the third, and for ${BADGER.fades} less for each whole turn he has slept. Woken after his own turn, he comes up in his next.`,
    `Each time you wake him his Claw hits ${BADGER.angrier} harder for good.`,
    `Left alone he is up by himself after ${BADGER.sleeps} turns, hits no harder than before, and strikes with his Claw, which your walls stop.`,
    "Each notch sends him down once, though he heals back over it. Down past two at once, he digs in again after his next blow, if he is still below the second.",
  ],
  has: (me) => (me.asleep === undefined ? null : `He is asleep. Woken now he hits for ${me.asleep.woken} past your walls. Left alone he is up in ${me.asleep.turns === 1 ? "1 turn" : `${me.asleep.turns} turns`}.`),
  shows: moveFor,
  blow: (x, as) => ({ amount: as.flags.includes("reach") ? fromBelow(dug(x), slept(x)) : as.amount + BADGER.angrier * (x.me.n ?? 0), times: as.times }),
  readies: look,
  landed: (x, hit) => {
    wakes(x, hit);
    look(x);
  },
  ends: (x, { noise, loud }) => {
    const { me } = x;
    if (me.asleep !== undefined && noise > 0) {
      const heard = Math.min(me.asleep.of, me.asleep.heard + noise);
      me.asleep = { ...me.asleep, heard };
      x.sign("stirs", { foe: x.foe }, heard);
      if (heard >= me.asleep.of) wakes(x, loud);
    }
    look(x);
  },
  acts: (x) => {
    const block = risesAt(x);
    if (block !== undefined) x.sign("tunnels", { block: Math.min(block, x.c.len - 1) }, x.lands());
  },
  after: (x) => {
    const { me } = x;
    if (risesAt(x) !== undefined) me.own = { dug: dug(x) };
    if (me.asleep !== undefined) {
      const turns = me.asleep.turns - 1;
      if (turns > 0) me.asleep = { ...me.asleep, turns };
      else {
        delete me.asleep;
        x.sign("up", { foe: x.foe });
      }
    } else if (due(x)) {
      me.own = { dug: dug(x) + 1 };
      me.asleep = { heals: BADGER.heals, turns: BADGER.sleeps, woken: woken(x), heard: 0, of: noiseTuning(x.es.game).mark };
      x.sign("beds", { foe: x.foe });
    }
  },
};
