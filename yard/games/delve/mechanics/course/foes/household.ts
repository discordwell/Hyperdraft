// The King's Miner (2026-12-22): the one nearest Wren lays his pick on a free block as each of her turns starts. It
// fires at her in her own Work as a Pick laid there would fire, so what raises her cards raises it, and that is his whole
// turn. The Miners behind him make their moves.

import { MINERS_PICK } from "../../../content/act3/foes.ts";
import { onEither } from "../../../content/hard.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** The move he shows while his pick lies on the course, never one of his order (content/act3/foes.ts). */
const MOVE = "Pick";
/** Where he lays it, by turns, from 0. */
const PLACES: readonly number[] = [3, 2, 4];

/** The free block nearest `want`, the one further right of two as near; null for none. */
function nearest(want: number, free: readonly number[]): number | null {
  return [...free].sort((a, b) => Math.abs(a - want) - Math.abs(b - want) || b - a)[0] ?? null;
}

/**
 * What his pick strikes for in one Work before his statuses, `tiers` up and fired `times` times: one blow, so the most it
 * can be holds for all its fires together (2026-12-22: Double Shift after an Anvil made it 80, and killed from full
 * health on turn 1). His Rise is added after, so the most holds with it in.
 */
function struck(x: FoeCtx, tiers: number, times = 1): number {
  const n = (k: keyof typeof MINERS_PICK): number => onEither(MINERS_PICK[k], x.hard ? "hard" : "regular");
  return Math.max(0, Math.min((n("from") + n("tier") * tiers + x.rise) * times, n("most")) - x.rise);
}

const fired = (x: FoeCtx): boolean => x.me.own?.["fired"] === x.es.enc.turn;
const [from, tier, most] = [MINERS_PICK.from, MINERS_PICK.tier, MINERS_PICK.most];

export const household: Foe = {
  says: () => "He lays his pick on your course. It strikes you in your Work, and what raises your cards raises it.",
  more: [
    "The King's Miner nearest Wren lays it as the fight opens and as each foes' turn ends: on block 4, then block 3, then block 5, by turns, or on the nearest block that is free. No card can be laid there while he stands.",
    `It fires when the Work comes to its block, for ${from[0]} and ${tier[0]} more a tier, at most ${most[0]} in one Work; on Hard for ${from[1]} and ${tier[1]} more a tier, at most ${most[1]} in one Work. Your Guard so far meets it, then the walls standing by then.`,
    "It gains what a Pick laid there would gain, and a card that has the next one fire twice doubles it, up to the same most. It is no edge of yours, so Temper lifts it and does not count it.",
    "That is all he does that turn. Felled or stilled before the Work comes to it, it does not fire. The Miners behind him make their moves. Of those who came in together, the second opened on the second of his moves and the third on the third.",
  ],
  readies: (x) => {
    delete x.me.at;
    const at = x.nth > 0 ? null : nearest(PLACES[(x.es.enc.turn - 1) % PLACES.length]!, x.open());
    if (at === null) return;
    x.me.at = at;
    x.show(MOVE);
  },
  shuts: (me) => (me.at === undefined ? [] : [me.at]),
  before: (x, at) => {
    if (at.block !== x.me.at) return;
    delete x.me.at;
    const n = struck(x, at.gain + at.edge, at.times);
    x.me.own = { fired: x.es.enc.turn, n };
    x.sign("pick", { block: at.block }, x.lands(n));
    x.strike(n);
  },
  // His head says what his pick will strike for, as raised by the row once the Work is played on the copy.
  blow: (x) => (x.move !== MOVE ? null : { amount: fired(x) ? Number(x.me.own!["n"]) : struck(x, 0), times: 1 }),
  acts: fired,
};
