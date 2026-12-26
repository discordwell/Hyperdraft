// The Gas Toad (2026-12-24): the second boss of Act 2. It breathes gas out over her blocks, one more each turn, on Hard two,
// from the last one towards her. The first card or thing of hers that hits or digs in the gas sets off all of it, and the toad takes three
// times what she does.
//
// When to set it off is the whole fight, so what the blast would do to her and to it stand on the page all the time, and
// grow together (`FoeState.n`, and three times that). No wall stops it. Guard does, and what a card lays before the one that
// sets it off is up by then. Left alone the gas has every block after four turns, and in the fifth it reaches her and goes
// off by itself.
//
// On Hard it has them after two and goes off in the third, and its breath goes past her walls as the blast does (2026-12-25, as
// asked: "it asks another question before it hits harder"). At one block a turn her hitters had two or three clear blocks until
// the toad fell, and one good wall met its blow and its breath: 34 packs at the door of a boss of Act 2 lost 13 health to it, 12
// of them 5 at most, and it ended none. So on Hard its turns go round, its blow, its breath, the blast, and walls meet
// the first alone: they lose 19, 9 of them 5 at most, and it ends one. With its breath still stopped by walls, and that and its
// blows a quarter bigger, 13 lost 5 at most and it ended three: size takes from the weak packs and not from the strong ones.
//
// Its own blow comes only in a turn that starts with gas over one block at most. With a blow in every turn, setting off one
// block's worth each turn was free: Guard for the blow met the blast as well, and nobody waited. With more gas out it is
// its breath that hits her, by the blocks the gas lies over as its move comes. Gas gone off is breath gone too, so each turn
// is the one or the other.
//
// Walls stop its blow, and on Regular its breath; the blast goes past them. It was the other way round for a day: one good wall
// laid in the first turn met every blow and every blast, mended whole while the toad breathed, and eleven of seventeen
// players' packs paid nothing.

import { BREATH } from "../../../content/act2/foes.ts";
import type { FoeState } from "../../types.ts";
import { lightStands } from "../ops/counts.ts";
import type { Foe, FoeCtx } from "./foe.ts";

/** What the blast strikes her for with gas over one block, and how much more with each further one: Regular, Hard. */
export const GAS = { first: [6, 9], more: [4, 6] } as const;
/** How many times as hard the blast strikes the toad. */
export const TIMES = 3;
/** What the blast strikes her for with gas over `blocks` blocks: on Hard 9, 15, 21, 27, 33. */
export function blastOf(hard: boolean, blocks: number): number {
  const on = hard ? 1 : 0;
  return blocks === 0 ? 0 : GAS.first[on] + GAS.more[on] * (blocks - 1);
}

const gasOf = (me: FoeState): readonly number[] => me.gas ?? [];

/** The blocks it can still spread over, the nearest to it first: gas lies over none where a light stands. */
function clear({ c, data, me }: Pick<FoeCtx, "c" | "data" | "me">): number[] {
  const lit = c.built.filter((b) => b.at >= 0 && lightStands(b, data));
  return Array.from({ length: c.len }, (_, i) => c.len - 1 - i).filter((b) => !gasOf(me).includes(b) && !lit.some((l) => l.at <= b && b < l.at + l.width));
}

/** How many blocks more it spreads over a turn: Regular, Hard. Where none of it lies, after a blast, it starts again with one. */
const SPREADS = [1, 2] as const;
const spreadsBy = (x: FoeCtx): number => (gasOf(x.me).length === 0 ? 1 : SPREADS[x.hard ? 1 : 0]);

/** Its gas lies over these blocks now, and the blast is worth what they make it. */
function lies(x: FoeCtx, blocks: readonly number[]): void {
  const { me } = x;
  me.gas = [...blocks].sort((a, b) => a - b);
  me.n = blastOf(x.hard, blocks.length);
  const [next] = clear(x);
  if (next === undefined) delete me.next;
  else me.next = next;
}
/** When it goes off by itself, as her turn starts: in the toad's next turn with nowhere left to spread, in the one after where it is to have every block by then. */
function dues(x: FoeCtx): void {
  const left = clear(x).length;
  if (gasOf(x.me).length === 0 || left > spreadsBy(x)) delete x.me.due;
  else x.me.due = left === 0 ? 1 : 2;
}

/** All of it goes off: it is gone before the blast strikes, so nothing that answers the blast sets it off again. */
function goesOff(x: FoeCtx): void {
  const n = x.me.n ?? 0;
  lies(x, []);
  dues(x);
  x.blast(TIMES * n, n, ["reach"]);
}

/** What it does in its blow's place with more gas out (content/act2/foes.ts, the move its order leaves out). */
export const BREATHES = "Breathe Out";
/** How many blocks its breath comes from as its move comes: none once the gas has gone off, by a card or by itself. */
const breathFrom = ({ c, data, me }: FoeCtx): number => (me.due === 1 && clear({ c, data, me }).length === 0 ? 0 : gasOf(me).length);
const moveFor = (x: FoeCtx, order: string): string => (gasOf(x.me).length > 1 ? BREATHES : order);

const said = (n: number): string => `${n} from you and ${TIMES * n} from it`;
const blocksOf = (gas: readonly number[]): string => {
  const [first, last] = [gas[0]! + 1, gas.at(-1)! + 1];
  if (gas.length === 1) return `block ${first}`;
  if (gas.length === 2) return `blocks ${first} and ${last}`;
  return last - first + 1 === gas.length ? `blocks ${first} to ${last}` : `blocks ${gas.slice(0, -1).map((b) => b + 1).join(", ")} and ${last}`;
};

export const toad: Foe = {
  // Its words as asked, 2026-12-24.
  says: (hard) => `Each turn its gas spreads over ${hard ? "two more blocks" : "one more block"}. The first card that hits there sets off all of it, and it takes three times what you take. Its breath hits harder with every block. Walls stop ${hard ? "neither the breath nor the blast" : "the breath, not the blast"}.`,
  brief: (hard) => `Each turn its gas spreads ${hard ? "two blocks" : "one block"}, and a card that hits there sets it off: it takes three times what you take. Walls stop ${hard ? "neither breath nor blast" : "its breath, not the blast"}.`,
  more: [
    `The blast strikes you for ${GAS.first[0]} with gas over one block, and for ${GAS.more[0]} more with each further one. On Hard for ${GAS.first[1]}, and ${GAS.more[1]} more.`,
    "A card that digs there sets it off as well. It goes off before the card that set it off does anything. The toad is struck first, and if that fells it you take nothing.",
    "Your Guard meets the blast, your walls do not. Only the Guard you have by then counts, so lay it to the left of the card that sets it off.",
    "Cards and things that neither hit nor dig are safe in the gas. A wall can stand there, and so can a Cairn.",
    "A light burns the gas off its own block as it is lit, and no gas spreads over a block where a light stands. Lights beside your blocks change nothing.",
    "After a blast the air is clear, and the gas starts again with the last block alone. On Hard it spreads over two blocks a turn from there on.",
    `In a turn that starts with gas over two blocks or more it breathes out in place of its blow. That hits you for ${BREATH[0]} for each block the gas lies over when its turn comes, on Hard for ${BREATH[1]}. Your Guard meets it, then your walls. On Hard it goes past your walls.`,
    "Once the gas has gone off, its breath does nothing that turn.",
    "With no block left to spread over, it goes off by itself on the toad's next turn, before its move.",
    "When it loses its move, the gas does not spread and does not go off by itself. A card can still set it off.",
  ],
  has: (me) => {
    const gas = gasOf(me);
    if (gas.length === 0) return null;
    const off = me.due === 1 ? " It goes off by itself this turn." : me.due === 2 ? " It goes off by itself next turn." : "";
    return `Its gas lies over ${blocksOf(gas)}. Set off now, it takes ${said(me.n ?? 0)}.${off}`;
  },
  // Where its gas lies and what it would do is on her own blocks, in the dark as well.
  seen: true,
  enters: (x) => (lies(x, [x.c.len - 1]), dues(x)),
  // Her course may have grown, or a light may have gone.
  readies: (x) => {
    lies(x, gasOf(x.me));
    dues(x);
    if (x.move !== null) x.show(moveFor(x, x.order));
  },
  shows: moveFor,
  blow: (x, as) => (x.move !== BREATHES ? null : { amount: as.amount * breathFrom(x), times: breathFrom(x) > 0 ? 1 : 0 }),
  over: (x) => x.hard && x.move === BREATHES,
  spent: ({ me }) => TIMES * (me.n ?? 0),
  owes: (x) => (gasOf(x.me).length <= 1 ? x.wouldLand(x.order, 0) : x.me.due === 1 ? (x.me.n ?? 0) : BREATH[x.hard ? 1 : 0] * gasOf(x.me).length),
  swings: (x, { card, block, width }) => {
    if (!gasOf(x.me).some((b) => block <= b && b < block + width)) return;
    x.sign("sparks", { card }, x.me.n);
    goesOff(x);
  },
  lights: (x, { card, block, width }) => {
    const burnt = gasOf(x.me).filter((b) => block <= b && b < block + width);
    if (burnt.length === 0) return;
    lies(x, gasOf(x.me).filter((b) => !burnt.includes(b)));
    for (const b of burnt) x.sign("burns", { block: b }, x.me.n, card);
  },
  acts: (x) => {
    // Due since her turn started: a light she lays on its last clear block does not bring it forward, and one that clears a block for it puts it off.
    if (x.me.due !== 1 || gasOf(x.me).length === 0 || clear(x).length > 0) return;
    x.sign("blows", { foe: x.foe }, x.me.n);
    goesOff(x);
    return x.es.enc.outcome !== null || !x.es.enc.enemies.some((e) => e.uid === (x.foe as number));
  },
  after: (x) => {
    const more = clear(x).slice(0, spreadsBy(x));
    lies(x, [...gasOf(x.me), ...more]);
    dues(x);
    for (const block of more) x.sign("spreads", { block }, x.me.n);
    if (x.me.due === 1) x.sign("looms", { foe: x.foe }, x.me.n);
  },
};
