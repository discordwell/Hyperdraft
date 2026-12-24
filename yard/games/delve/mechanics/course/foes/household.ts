// The King's Miner (2026-12-22): the one nearest Wren lays his pick on a free block as each of her turns starts. It
// fires at her in her own Work as a Pick laid there would fire, so what raises her cards raises it, and that is his whole
// turn. The Miners behind him make their moves. In the Old Country he digs under her thickest wall on her second turn and on her fourth:
// one wall laid on turn one took his every blow, and half the fights at Miner, Hound and Mender, in the Horn Hall and at the
// Fountain cost nothing (as asked: "one thing its foes do that changes what she lays on turn two or three"). The
// fourth since 2026-12-23: after a fight's third Work the strongest player lost next to nothing in the act's rooms, on Hard.

import { MINERS_PICK } from "../../../content/act3/foes.ts";
import { onEither } from "../../../content/hard.ts";
import { thickestWall } from "../ops/walls.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** The move he shows while his pick lies on the course, never one of his order (content/act3/foes.ts). */
const MOVE = "Pick";
/** Where he lays it, by turns, from 0. */
const PLACES: readonly number[] = [3, 2, 4];
/** The turns he digs under a wall of hers in the Old Country. */
const DIGS: readonly number[] = [2, 4];
const digsUnder = (x: FoeCtx, turn: number): boolean => x.c.place === "hall" && DIGS.includes(turn) && !rests(x, turn);
/**
 * Of two that opened the fight, both standing, the front one lays no pick every second turn (2026-12-22, as
 * asked of The Menders' Yard, the one room that opens on two: "change what the Miner does in that room, not his wall
 * everywhere"). His pick took 28 of the 39 health it cost on Hard, 15 of them from under her wall on turn two.
 */
const rests = ({ es, c, me }: FoeCtx, turn: number): boolean => turn % 2 === 0 && es.enc.enemies.filter((e) => c.foes?.[e.uid]?.ask === me.ask && /^s\d/.test(e.origin)).length > 1;

/** The free block nearest `want`, the one further right of two as near; null for none. */
function nearest(want: number, free: readonly number[]): number | null {
  return [...free].sort((a, b) => Math.abs(a - want) - Math.abs(b - want) || b - a)[0] ?? null;
}

/**
 * What his pick strikes for in one Work before his statuses, `tiers` up and fired `times` times: one blow, so the most it
 * can be holds for all its fires together (2026-12-22: Double Shift after an Anvil made it 80, and killed from full
 * health on turn 1). His Rise is added after, so the most holds with it in, and once it is past the most this is below
 * nothing (2026-12-24: cut at nothing, the pick struck for nothing while his sign said his Rise).
 *
 * On Regular the dark's own steps raise the most, once it has drawn in (as asked, 2026-12-24): nine cards that make walls and
 * Guard met 30 a turn for as long as she liked, and the fight at The Miners had no end.
 */
function struck(x: FoeCtx, tiers: number, times = 1): number {
  const n = (k: keyof typeof MINERS_PICK): number => onEither(MINERS_PICK[k], x.hard ? "hard" : "regular");
  return Math.min((n("from") + n("tier") * tiers + x.rise) * times, n("most") + (x.hard ? 0 : x.darkRise)) - x.rise;
}

const fired = (x: FoeCtx): boolean => x.me.own?.["fired"] === x.es.enc.turn;
const [from, tier, most] = [MINERS_PICK.from, MINERS_PICK.tier, MINERS_PICK.most];

export const household: Foe = {
  says: () => "He lays his pick on your blocks. It strikes you in your Work, and what raises your cards raises it.",
  brief: () => "He lays his pick on your blocks: it strikes you in your Work, and what raises your cards raises it.",
  more: [
    "The King's Miner nearest Wren lays it as the fight opens and as each foes' turn ends: on block 4, then block 3, then block 5, by turns, or on the nearest block that is free. No card can be laid there while he stands.",
    "Where two of them open a fight, he lays it on turns 1, 3, 5 and so on while both stand. On the turns between he makes his move.",
    "In the Old Country the pick he lays on turns 2 and 4 goes in under a wall of yours. That is the wall with the most health as your turn starts, of two alike the one further right. His pick strikes as the Work comes to that block, and that wall does not meet it: your Guard so far does, and every other wall. With no wall standing it is block 3.",
    `It activates when the Work comes to its block, for ${from[0]} and ${tier[0]} more a level, at most ${most[0]} in one Work; on Hard for ${from[1]} and ${tier[1]} more a level, at most ${most[1]} in one Work. Your Guard so far meets it, then the walls standing by then.`,
    "It gains what a Pick laid there would gain, and a card that has the next one activate twice doubles it, up to the same most. It is no tool of yours, so Temper lifts it and does not count it.",
    "On Regular that most goes up by the Rise the dark has given him, once it has drawn in.",
    "That is all he does that turn. Felled or stilled before the Work comes to it, it does not activate. The Miners behind him make their moves. Of two who came in together, the second opened further on in the order of his moves.",
  ],
  has: ({ mines }, thing) => (mines === undefined ? null : mines === "next" ? "Next turn he digs under your thickest wall." : `His pick is under your ${thing(mines)}, which does not meet it.`),
  readies: (x) => {
    const { me, es } = x, { turn } = es.enc;
    delete me.at;
    delete me.mines;
    if (x.nth > 0 || rests(x, turn)) return;
    const wall = digsUnder(x, turn) ? thickestWall(x.c, x.data) : null;
    const at = wall?.at ?? nearest(PLACES[(turn - 1) % PLACES.length]!, x.open());
    if (wall !== null) me.mines = wall.uid;
    else if (digsUnder(x, turn + 1)) me.mines = "next";
    if (at === null) return;
    me.at = at;
    x.show(MOVE);
  },
  // Under a wall it takes no block from her: the wall has it.
  shuts: ({ at, mines }) => (at === undefined || typeof mines === "number" ? [] : [at]),
  before: (x, at) => {
    const { me } = x;
    if (at.block !== me.at) return;
    const under = typeof me.mines === "number" ? me.mines : undefined;
    delete me.at;
    if (under !== undefined) delete me.mines;
    const n = struck(x, at.gain + at.edge, at.times);
    me.own = { fired: x.es.enc.turn, n };
    if (under !== undefined && x.c.built.some((b) => b.uid === under)) x.sign("past", { card: under });
    // He makes the move he shows, so his sign and his blow are one number, whatever a keepsake of hers takes off it.
    x.sign("pick", { block: at.block }, x.lands());
    x.make(undefined, under === undefined ? undefined : [under]);
  },
  // His head says what his pick will strike for, as raised by the row once the Work is played on the copy.
  blow: (x) => (x.move !== MOVE ? null : { amount: fired(x) ? Number(x.me.own!["n"]) : struck(x, 0), times: 1 }),
  acts: fired,
};
