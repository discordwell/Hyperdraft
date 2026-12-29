// The King in his walking house (2026-12-24), one of the three ways he fights at the end. He has had the stolen houses
// built into one that walks. In her whole turn two of her blocks lie in the shadow of its feet (`FoeState.at` the left
// foot's, `next` the right one's), and what each strikes for is known (`n`). Her Work runs first; then the feet come down,
// left and right. A foot comes from above: it meets what stands on its block, then her Guard, and no wall that stands
// anywhere else. One rule carries the fight: a wall that still stands under a foot makes the house fall over once both are
// down. So she lays there what is done before the foot comes, sets what is meant to stand somewhere else, or stacks a wall
// there on purpose; one wall trips it, and two spare her the other foot as well.
//
// While it lies it kicks (2026-12-24, as asked): the foot no wall held strikes once more, on the block it came down on,
// where it has just cleared what stood there; with both held, the left one does. A kick is a step in all else, but trips
// nothing, for the house lies already, and after it the house gets up. So of `at` and `next` only the foot that kicks is
// there while it lies. Till that day it lost the turn: one wall under one foot bought a whole free turn, and a pack that
// was ready in time paid him nothing.
//
// On Hard its left foot comes down as it comes near, on turn one, for `HOUSE.nears` (2026-12-24, as asked): a step in all
// else, so a wall that holds it has the house lie on turn two, where the right foot kicks the block it would have come to.
//
// It walks one block further with each turn of steps. Its steps get harder with every turn from its first one on (`HOUSE.grows`), also
// while it lies. Till 2026-12-24 only a turn of steps made them harder: whoever held a foot each time met 45 and then 90 two
// turns later, and 20 packs of 21 did, 18 of them unhurt.
//
// At each notch of its health bar a piece falls off onto the card that knocked it loose, there and then, and hits her (answers.ts,
// 2026-12-28); as her Work ends it stands there as a wall. Until that day it only fell as her Work ended, under a foot, a present.
import type { EnemyUid } from "../../../../../packages/core/src/index.ts";
import { enemyByUid } from "../../../../../packages/core/src/index.ts";
import { HOUSE, HOUSE_MOVES, stepOf } from "../../../content/act3/foes.ts";
import { KIT } from "../../../content/kit.ts";
import type { Built, CourseState, FoeHit } from "../../types.ts";
import { MADE, standMade } from "../keepsakes.ts";
import { onCourse } from "../ops/counts.ts";
import { ANSWERS_SAID, answers, hearsWork } from "./answers.ts";
import type { Foe, FoeCtx } from "./foe.ts";

const on = (hard: boolean): 0 | 1 => (hard ? 1 : 0);
/** How many times as hard its steps get with every turn, in words. */
export const GROWS = HOUSE.grows === 1.5 ? "one and a half times" : `${HOUSE.grows} times`;

/** The blocks under its two feet at its turn of steps number `turn`, from 0: one block between them, a block further each time, and back again from the end of the course. */
export function feetAt(len: number, turn: number): readonly [number, number] {
  const last = Math.max(0, len - 3), there = last === 0 ? 0 : turn % (2 * last), left = there > last ? 2 * last - there : there;
  return [left, Math.min(left + 2, len - 1)];
}

/** The turns of steps it has made. */
const stepped = ({ me }: FoeCtx): number => Number(me.own?.["stepped"] ?? 0);

/** The turn of its first step with both feet, for which its feet are as hard as its rule starts from. */
const firstStep = ({ me }: FoeCtx): number | undefined => (me.own?.["first"] === undefined ? undefined : Number(me.own["first"]));

/** What a foot strikes for in turn `turn`, and while it lies what it steps for in the one after: its rule says it on every turn, also where it has yet to come near. */
function weighs(x: FoeCtx, turn: number): void {
  const { me } = x, steps = stepped(x);
  // A fight saved before its first step was kept goes on from as hard as it was.
  if (me.own?.["first"] === undefined && steps > 0) me.own = { ...me.own, first: x.es.enc.turn - steps };
  const first = firstStep(x), then = (t: number): number => (first !== undefined && t < first ? HOUSE.nears[on(x.hard)] : stepOf(x.hard, first === undefined ? 0 : t - first));
  me.n = then(turn);
  if (me.down === true) me.feetFor = then(turn + 1);
  else delete me.feetFor;
}

/** Its shadow falls on the two blocks it steps on in turn `turn`, or on the left one alone as it comes near; while it lies, they are only told, and the shadow is that of the foot that kicks. */
function looms(x: FoeCtx, turn: number): void {
  const { me } = x, [at, next] = feetAt(x.c.len, stepped(x));
  delete me.feet;
  Object.assign(me, me.down === true ? { feet: [at, next] } : turn < (firstStep(x) ?? turn) ? { at } : { at, next });
}

/** The feet that are up over her blocks, left to right: both before a step, one as it comes near on Hard or while it lies, and none in a fight saved while it lay and lost that turn. */
const feetUp = ({ at, next }: FoeCtx["me"]): readonly number[] => [at, next].filter((b) => b !== undefined);

const under = (c: CourseState, block: number): Built | undefined => c.built.find((b) => onCourse(b) && b.at <= block && block < b.at + b.width);
const isWall = (x: FoeCtx, b: Built): boolean => b.health > 0 && x.data(b.card).wall !== undefined;

/** One foot comes down on a block, on what stands there first; what that can't take goes on to her and meets her Guard alone. Whether a wall holds it. */
function step(x: FoeCtx, block: number, as: "stomps" | "kicks" = "stomps"): boolean {
  const { c } = x, amount = x.first() ?? 0, n = x.lands(amount);
  x.sign(as, { block }, n);
  const there = under(c, block);
  if (there === undefined || there.flat || !isWall(x, there)) {
    if (there !== undefined && !there.flat) x.throwDown(there.uid);
    x.strikeOver(amount);
    return false;
  }
  const held = Math.min(n, there.health);
  x.strikeWall(there.uid, amount);
  if (c.built.some((b) => b.uid === there.uid && b.health > 0)) {
    x.sign("trips", { block }, undefined, there.uid);
    return true;
  }
  if (n > held) x.strikeOver(amount, n - held);
  return false;
}

/** How many notches of its bar its health is at or under. */
function behind({ es, foe }: FoeCtx): number {
  const { hp, maxHp } = enemyByUid(es, foe as EnemyUid)!;
  return Array.from({ length: HOUSE.parts - 1 }, (_, i) => i + 1).filter((i) => hp * HOUSE.parts <= maxHp * i).length;
}

/** The block a piece falls on: under the right foot, else under the left, while it lies under the one that kicks, else the last one, of those where nothing stands. */
const fallsOn = ({ c, me }: FoeCtx): number | undefined => [me.next, me.at, ...Array.from({ length: c.len }, (_, i) => c.len - 1 - i)].find((b) => b !== undefined && under(c, b) === undefined);

type Span = readonly [from: number, to: number, card: number];
/** The cards that knocked off the pieces which have fallen in this Work and do not stand yet, with their blocks. */
const knocked = ({ me }: FoeCtx): readonly Span[] => (me.own?.["knocked"] as readonly Span[] | undefined) ?? [];

/** A card has brought it to a notch, or past more: for each a piece falls off the house onto that card there and then, and hits her. */
function breaksOff(x: FoeCtx, hit: FoeHit): void {
  let goesOn = true;
  for (let i = Number(x.me.own?.["past"] ?? 0); goesOn && i < behind(x); i++) {
    x.me.own = { ...x.me.own, past: i + 1, knocked: [...knocked(x), [hit.block, hit.block + hit.width - 1, hit.card]] };
    goesOn = answers(x, hit, HOUSE.falls[on(x.hard)]);
  }
}
/** Where a piece that fell on a card stands once the Work is over: there, under a foot if one of the card's blocks is, else where any other falls. */
const standsOn = (x: FoeCtx, [from, to]: Span): number | undefined =>
  [x.me.next, x.me.at, ...Array.from({ length: to - from + 1 }, (_, i) => from + i)].find((b) => b !== undefined && b >= Math.max(0, from) && b <= to && under(x.c, b) === undefined) ?? fallsOn(x);

/** For each notch it has come past since this was last asked a piece of the house stands on her blocks as a wall of hers: one a card knocked off where it fell, any other falls now. */
function sheds(x: FoeCtx): void {
  if (enemyByUid(x.es, x.foe as EnemyUid) === null) return;
  const now = behind(x), fell = knocked(x), first = Number(x.me.own?.["past"] ?? 0) - fell.length;
  if (now <= first) return;
  const { knocked: _, ...own } = x.me.own ?? {};
  x.me.own = { ...own, past: now };
  for (let piece = first; piece < now; piece++) {
    const by = fell[piece - first], block = by === undefined ? fallsOn(x) : standsOn(x, by);
    if (block === undefined) return;
    const uid = standMade(x.es, x.c, MADE.wall, block, { foes: true }), health = (x.me.feetFor ?? x.me.n ?? 0) + HOUSE.piece[on(x.hard)];
    x.c.built.find((b) => b.uid === uid)!.health = health;
    x.c.pieces = { ...x.c.pieces, [uid]: piece };
    x.sign("sheds", { block }, health, by?.[2]);
  }
}

/** Whether only its left foot is up: on Hard, in the turn it comes near. */
const oneFoot = (me: FoeCtx["me"] | undefined): boolean => me?.at !== undefined && me.next === undefined && me.down !== true;

export const kinghouse: Foe = {
  // The sentence on its steps word for word as asked (2026-12-24), but for how much harder they get.
  says: (hard, n = HOUSE.step[on(hard)], _at, me) => `${oneFoot(me) ? `This turn only its left foot comes down, for ${n}, from next turn on both.` : `Each turn it steps on two of your blocks, for ${n} with each foot.`} If a wall holds a foot, the house falls over, and next turn only kicks with the other. Every turn its steps get ${GROWS} as hard, also while it lies. At each notch of its health a piece falls off onto the card that knocked it loose, hits you for ${HOUSE.falls[on(hard)]}, and stands there as a wall.`,
  // 2026-12-24, as asked: both sentences word for word.
  brief: (_hard, _n, _at, me) => `${oneFoot(me) ? "This turn only its left foot comes down." : "Each turn it steps on two of your blocks."} If a wall holds a foot, the house falls over, and in its next turn it only kicks with the other foot.`,
  more: [
    "The two blocks lie in its shadow through your whole turn, always with one block between them. With each turn of steps it goes one block further, and at the end of your blocks it turns round.",
    `On Hard its left foot comes down on turn one already, on your first block, for ${HOUSE.nears[1]}; if a wall holds it, the house falls over then, and its right foot kicks block 3 on turn two.`,
    "The left foot comes down first, then the right. One wall that holds is enough for the house to fall over, but the other foot still comes down before it does.",
    "While it lies, the foot that no wall held kicks the block it came down on. If walls held both feet, the left one kicks. After the kick the house gets up.",
    `A kick is as hard as a step of that turn, for every turn its steps get ${GROWS} as hard, also while it lies. The two blocks of its next step and what it strikes for there are marked by then.`,
    "A foot strikes what stands on its block, in a step and in a kick. What is no wall is thrown down to the discard pile. A wall takes the blow with its health, and holds it if it has more. What it can't take goes on to you.",
    "It comes from above, so your other walls do not meet it. Your Guard does.",
    `As it gets up, his menders patch up to ${HOUSE.patch[0]} of its health, ${HOUSE.patch[1]} on Hard, unless you have their bucket.`,
    `Its health bar has ${HOUSE.parts - 1} notches. ${ANSWERS_SAID} It strikes with a piece of the house, which falls onto that card for ${HOUSE.falls[0]}, or ${HOUSE.falls[1]} on Hard.`,
    "As your Work ends the piece stands on that card's block as a wall, with enough health to hold the next step: if the card lay under a foot, right there. So lay the card that knocks it off where you want the wall. Where something stands on the block already, or no card knocked it off, it stands under the right foot, or under the left, or else on the last free block, and while the house lies under the foot that kicks.",
    "The shield-bearer's shield holds the first foot.",
  ],
  puts: { move: HOUSE_MOVES.kicks, says: "It Kicks, and gets up, in the turn after something has held its foot." },
  // Where it steps is on her own blocks, in the dark as well.
  seen: true,
  has: (me) => (me.down === true ? `It lies on the ground.${feetUp(me).map((b) => ` Its ${b === me.at ? "left" : "right"} foot kicks block ${b + 1}, and then it gets up.`).join("")}${me.feet === undefined ? "" : ` Its next step is on block ${me.feet[0] + 1} and block ${me.feet[1] + 1}.`}` : me.at === undefined ? null : `Its left foot comes down on block ${me.at + 1}${me.next === undefined ? "" : `, then its right foot on block ${me.next + 1}`}.`),
  strikesFor: true,
  enters: (x) => {
    // Who is there as the fight opens comes in before its first turn has started.
    const turn = Math.max(1, x.es.enc.turn), nears = HOUSE.nears[on(x.hard)] > 0;
    x.me.own = { past: 0, stepped: 0, ...(nears ? { first: turn + 1 } : {}) };
    weighs(x, turn);
    if (nears) looms(x, turn);
  },
  // Her course may have grown since its shadow fell, and a turn it lost counts as any other.
  readies: (x) => {
    weighs(x, x.es.enc.turn);
    if (x.me.at !== undefined || x.me.down === true) looms(x, x.es.enc.turn);
  },
  starts: hearsWork,
  landed: breaksOff,
  ends: sheds,
  shows: (x, picked) => (x.me.down === true ? HOUSE_MOVES.kicks : picked),
  // But for a step it strikes once for each foot that is up, and with none nobody: a kick that is made, as the rest of its move comes after it, that of a fight saved while it lay and lost the turn, and one saved as it came near before it had a foot down then.
  blow: (x, as) => ({ amount: x.me.n ?? as.amount, times: x.move === HOUSE_MOVES.step ? as.times : feetUp(x.me).length }),
  acts: (x) => {
    // What the Cracks took as its turn came.
    sheds(x);
    const { at, next } = x.me;
    const goesOn = (): boolean => x.es.enc.outcome === null && enemyByUid(x.es, x.foe as EnemyUid) !== null;
    if (x.move === HOUSE_MOVES.kicks) {
      for (const block of feetUp(x.me)) step(x, block, "kicks");
      delete x.me.at;
      delete x.me.next;
      if (goesOn()) x.sign("stands", { foe: x.foe });
      return;
    }
    if (at === undefined || (x.move === HOUSE_MOVES.step ? next === undefined : x.move !== HOUSE_MOVES.nears)) return;
    const shield = stepped(x) === 0 && x.es.run.flags.includes(KIT.warmth);
    if (shield) x.sign("trips", { block: at });
    const left = shield || step(x, at), right = next !== undefined && goesOn() && step(x, next);
    if (goesOn() && (left || right)) {
      x.sign("falls", { foe: x.foe });
      x.me.down = true;
      // The one no wall held kicks; after its first foot that is the right one, on the block two further on.
      if (left && !right) {
        x.me.next = feetAt(x.c.len, stepped(x))[1];
        delete x.me.at;
      } else delete x.me.next;
    }
    x.me.own = { first: x.es.enc.turn, ...x.me.own, stepped: stepped(x) + 1 };
    return true;
  },
  after: (x) => {
    if (x.move === HOUSE_MOVES.kicks) delete x.me.down;
    weighs(x, x.es.enc.turn + 1);
    looms(x, x.es.enc.turn + 1);
  },
  // What its moves strike for in the content is its first steps.
  blows: ({ me, hard }) => (me.n === undefined || feetUp(me).length === 0 ? 0 : feetUp(me).length * me.n - 2 * HOUSE.step[on(hard)]),
  works: (x, thing) => {
    if (feetUp(x.me).length === 0 || x.me.n === undefined || !onCourse(thing)) return Infinity;
    const n = x.me.n, wall = isWall(x, thing), lies = x.me.down === true ? 1 : 0, now = feetUp(x.me);
    // It comes back to every block within a walk there and back.
    for (let i = 0; i < 2 * x.c.len; i++) {
      const feet = i === 0 ? now : feetAt(x.c.len, stepped(x) + i - lies);
      const onIt = feet.some((b) => thing.at <= b && b < thing.at + thing.width);
      if (onIt && (!wall || thing.health <= x.lands(n * HOUSE.grows ** i))) return i + 1;
      if (onIt && wall) return Infinity;
    }
    return Infinity;
  },
};
