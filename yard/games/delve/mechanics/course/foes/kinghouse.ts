// The King in his walking house (2026-12-24), one of the three ways he fights at the end. He has had the stolen houses
// built into one that walks. In her whole turn two of her blocks lie in the shadow of its feet (`FoeState.at` the left
// foot's, `next` the right one's), and what each strikes for is known (`n`). Her Work runs first; then the feet come down,
// left and right. A foot comes from above: it meets what stands on its block, then her Guard, and no wall that stands
// anywhere else. One rule carries the fight: a wall that still stands under a foot makes the house fall over once both are
// down. So she lays there what is done before the foot comes, sets what is meant to stand somewhere else, or stacks a wall
// there on purpose; one wall trips it, and two spare her the other foot as well.
//
// It walks one block further with each turn of steps, and each strikes twice as hard as the last, so a long fight needs a taller
// wall. At each notch of its health a piece falls off onto her blocks and stands there as a wall, so a deck with no walls
// gets the thing that trips it by hitting hard.

import type { EnemyUid } from "../../../../../packages/core/src/index.ts";
import { enemyByUid } from "../../../../../packages/core/src/index.ts";
import { HOUSE, HOUSE_MOVES, stepOf } from "../../../content/act3/foes.ts";
import { KIT } from "../../../content/kit.ts";
import type { Built, CourseState } from "../../types.ts";
import { MADE, standMade } from "../keepsakes.ts";
import { onCourse } from "../ops/counts.ts";
import type { Foe, FoeCtx } from "./foe.ts";

const on = (hard: boolean): 0 | 1 => (hard ? 1 : 0);
const GROWS = HOUSE.grows === 2 ? "twice" : `${HOUSE.grows} times`;

/** The blocks under its two feet at its turn of steps number `turn`, from 0: one block between them, a block further each time, and back again from the end of the course. */
export function feetAt(len: number, turn: number): readonly [number, number] {
  const last = Math.max(0, len - 3), there = last === 0 ? 0 : turn % (2 * last), left = there > last ? 2 * last - there : there;
  return [left, Math.min(left + 2, len - 1)];
}

/** The turns of steps it has made. */
const stepped = ({ me }: FoeCtx): number => Number(me.own?.["stepped"] ?? 0);

/** What each foot strikes for the next time it steps: its rule says it on every turn, also where it lies or has yet to come near. */
function weighs(x: FoeCtx): void {
  x.me.n = stepOf(x.hard, stepped(x));
}

/** Its shadow falls on the two blocks it steps on next. */
function looms(x: FoeCtx): void {
  const [at, next] = feetAt(x.c.len, stepped(x));
  Object.assign(x.me, { at, next });
}

const under = (c: CourseState, block: number): Built | undefined => c.built.find((b) => onCourse(b) && b.at <= block && block < b.at + b.width);
const isWall = (x: FoeCtx, b: Built): boolean => b.health > 0 && x.data(b.card).wall !== undefined;

/** One foot comes down on a block, on what stands there first; what that can't take goes on to her and meets her Guard alone. Whether a wall holds it. */
function step(x: FoeCtx, block: number): boolean {
  const { c } = x, amount = x.first() ?? 0, n = x.lands(amount);
  const hitsHer = (left?: number): void => x.strike(amount, [], c.built.map((b) => b.uid), left);
  x.sign("stomps", { block }, n);
  const there = under(c, block);
  if (there === undefined || there.flat || !isWall(x, there)) {
    if (there !== undefined && !there.flat) x.throwDown(there.uid);
    hitsHer();
    return false;
  }
  const held = Math.min(n, there.health);
  x.strikeWall(there.uid, amount);
  if (c.built.some((b) => b.uid === there.uid && b.health > 0)) {
    x.sign("trips", { block }, undefined, there.uid);
    return true;
  }
  if (n > held) hitsHer(n - held);
  return false;
}

/** How many notches of its bar its health is at or under. */
function behind({ es, foe }: FoeCtx): number {
  const { hp, maxHp } = enemyByUid(es, foe as EnemyUid)!;
  return Array.from({ length: HOUSE.parts - 1 }, (_, i) => i + 1).filter((i) => hp * HOUSE.parts <= maxHp * i).length;
}

/** The block a piece falls on: under the right foot, else under the left, else the last one, of those where nothing stands. */
const fallsOn = ({ c, me }: FoeCtx): number | undefined => [me.next, me.at, ...Array.from({ length: c.len }, (_, i) => c.len - 1 - i)].find((b) => b !== undefined && under(c, b) === undefined);

/** For each notch it has come past since this was last asked a piece of the house falls onto her blocks, and stands there as a wall of hers. */
function sheds(x: FoeCtx): void {
  if (enemyByUid(x.es, x.foe as EnemyUid) === null) return;
  const now = behind(x), was = Number(x.me.own?.["past"] ?? 0);
  if (now <= was) return;
  x.me.own = { ...x.me.own, past: now };
  for (let piece = was; piece < now; piece++) {
    const block = fallsOn(x);
    if (block === undefined) return;
    const uid = standMade(x.es, x.c, MADE.wall, block), health = stepOf(x.hard, stepped(x)) + HOUSE.piece[on(x.hard)];
    x.c.built.find((b) => b.uid === uid)!.health = health;
    x.c.pieces = { ...x.c.pieces, [uid]: piece };
    x.sign("sheds", { block }, health);
  }
}

export const kinghouse: Foe = {
  says: (hard, n = HOUSE.step[on(hard)]) => `Each turn it steps on two of your blocks, for ${n} with each foot. If a wall holds a foot, the house falls over and loses its next turn. Each time it steps, it steps ${GROWS} as hard.`,
  brief: () => "Each turn it steps on two of your blocks, and if a wall holds a foot, the house falls over and loses its next turn.",
  more: [
    "The two blocks lie in its shadow through your whole turn, always with one block between them. With each turn of steps it goes one block further, and at the end of your blocks it turns round.",
    "The left foot comes down first, then the right. One wall that holds is enough for the house to fall over, but the other foot still comes down before it does.",
    "A foot strikes what stands on its block. What is no wall is thrown down to the discard pile. A wall takes the step with its health, and holds it if it has more. What it can't take goes on to you.",
    "It comes from above, so your other walls do not meet it. Your Guard does.",
    `As it gets up, his menders patch up to ${HOUSE.patch[0]} of its health, ${HOUSE.patch[1]} on Hard, unless you have their bucket.`,
    `Its health bar has ${HOUSE.parts - 1} notches. For each one it has come past as your Work ends, a piece of the house falls off and stands on your blocks as a wall, with enough health to hold one step: under the right foot, or under the left if something stands there, or else on the last free block.`,
    "The shield-bearer's shield holds the first foot.",
  ],
  puts: { move: HOUSE_MOVES.rises, says: "It Gets Up after a turn in which something held its foot." },
  // Where it steps is on her own blocks, in the dark as well.
  seen: true,
  has: (me) => (me.down === true ? "It lies on the ground." : me.at === undefined || me.next === undefined ? null : `Its left foot comes down on block ${me.at + 1}, then its right foot on block ${me.next + 1}.`),
  strikesFor: true,
  enters: (x) => {
    x.me.own = { past: 0, stepped: 0 };
    weighs(x);
  },
  // Her course may have grown since its shadow fell.
  readies: (x) => void (x.me.at !== undefined && looms(x)),
  ends: sheds,
  shows: (x, picked) => (x.me.down === true ? HOUSE_MOVES.rises : picked),
  blow: (x, as) => ({ amount: x.me.n ?? as.amount, times: as.times }),
  acts: (x) => {
    // What the Cracks took as its turn came.
    sheds(x);
    const { at, next } = x.me;
    if (x.move !== HOUSE_MOVES.step || at === undefined || next === undefined) return;
    const goesOn = (): boolean => x.es.enc.outcome === null && enemyByUid(x.es, x.foe as EnemyUid) !== null;
    const shield = stepped(x) === 0 && x.es.run.flags.includes(KIT.warmth);
    if (shield) x.sign("trips", { block: at });
    const left = shield || step(x, at), right = goesOn() && step(x, next);
    if (goesOn() && (left || right)) {
      x.sign("falls", { foe: x.foe });
      x.me.down = true;
    }
    x.me.own = { ...x.me.own, stepped: stepped(x) + 1 };
    return true;
  },
  after: (x) => {
    if (x.move === HOUSE_MOVES.rises) delete x.me.down;
    weighs(x);
    if (x.me.down === true) for (const k of ["at", "next"] as const) delete x.me[k];
    else looms(x);
  },
  // What its moves strike for in the content is its first steps.
  blows: (x) => (x.me.n === undefined || x.me.at === undefined ? 0 : 2 * (x.me.n - HOUSE.step[on(x.hard)])),
  works: (x, thing) => {
    if (x.me.at === undefined || x.me.n === undefined || !onCourse(thing)) return Infinity;
    const n = x.me.n, wall = isWall(x, thing);
    // It comes back to every block within a walk there and back.
    for (let i = 0; i < 2 * x.c.len; i++) {
      const onIt = feetAt(x.c.len, stepped(x) + i).some((b) => thing.at <= b && b < thing.at + thing.width);
      if (onIt && (!wall || thing.health <= x.lands(n * HOUSE.grows ** i))) return i + 1;
      if (onIt && wall) return Infinity;
    }
    return Infinity;
  },
};
