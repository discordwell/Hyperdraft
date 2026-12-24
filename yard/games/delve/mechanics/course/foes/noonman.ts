// The Digger (2026-12-22): as its turn starts it digs one ore out of the seam from its own side, and carries it. Every
// ore on its back makes its hits harder, and all of it is Wren's when it falls.

import type { EnemyState } from "../../../../../packages/core/src/index.ts";
import { emitAbout } from "../port.ts";
import { oreBeyondOf } from "../ops/dig.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** What each ore it carries adds to each of its hits. */
const HARDER = 2;

const digsYet = (e: EnemyState): boolean => !e.justIn && e.intent !== null && !e.intent.hesitate;

/** Whether it will still dig this turn: not done yet, and the seam holds an ore more than the Diggers before it will take. */
function willDig({ es, c, me, foe, move }: FoeCtx): boolean {
  if (move === null || me.own?.["dug"] === es.enc.turn) return false;
  const line = es.enc.enemies;
  const before = line.slice(0, line.findIndex((e) => e.uid === foe)).filter((e) => {
    const other = c.foes?.[e.uid];
    return other?.ask === me.ask && other.own?.["dug"] !== es.enc.turn && digsYet(e);
  });
  return c.seam.ore > before.length;
}

export const noonman: Foe = {
  says: () => `Each turn it digs one of your ore and hits ${HARDER} harder. Fell it, and the ore is yours.`,
  brief: () => `Each turn it digs one of your ore and hits ${HARDER} harder; fell it, and the ore is yours.`,
  more: [
    "It digs as its turn starts, before its move, and from its own side: a thing on the last block does not stop it, and it makes no noise. With the seam empty it digs nothing and still makes its move. It digs nothing on a turn whose move it has lost.",
    `Each of its hits is ${HARDER} harder for every ore it carries, both hits of Two Blows too. Two Diggers each dig and carry their own.`,
    "When it falls, however it falls, all it carries is yours at once. That is ore beyond the seam's own, as ore shaken loose is, but it makes no noise.",
  ],
  has: (me) => ((me.n ?? 0) === 0 ? null : `It carries ${me.n} of your ore.`),
  blow: (x, as) => ({ amount: as.amount + HARDER * ((x.me.n ?? 0) + (willDig(x) ? 1 : 0)), times: as.times }),
  acts: (x) => {
    if (!willDig(x)) return;
    const { me, c } = x;
    me.own = { dug: x.es.enc.turn };
    me.n = (me.n ?? 0) + 1;
    c.seam.ore -= 1;
    x.sign("digs", { block: c.len - 1 }, 1);
  },
  falls: ({ es, c, me, foe }) => {
    const n = me.n ?? 0;
    if (n === 0) return;
    c.loose += n;
    c.beyond = oreBeyondOf(c) + n;
    emitAbout(es, "packed", n, { foe });
  },
  // Strike hits once, Two Blows twice and Stand Firm not at all: once a turn.
  blows: ({ me }) => HARDER * (me.n ?? 0),
};

/** The ore the Diggers carry: hers as each falls, so the fight, won, pays it. */
export const oreCarried = (foes: { readonly [uid: string]: { readonly ask: string; readonly n?: number } } | undefined): number =>
  Object.values(foes ?? {}).reduce((n, me) => n + (me.ask === "noonman" ? (me.n ?? 0) : 0), 0);
