// The start of a fight (`freshTrain`), and the start of a turn, in the two halves core calls it in. Its end is whistle.ts.
//
// `turnStarts`, once your Block has gone or been kept and before the draw:
// 1. The places of boxcars gone in the foes' turn leave the train. The turn's tally is fresh. What a card left until now is over.
// 2. Block a `blockToHeat` kept becomes Heat. The cards a `handBack` names, and those promised back (a carriage that burned
//    up as the last turn ended among them), come to the hand, as many as it has room for; those that will couple again leave
//    the piles, so the draw takes none of them.
// 3. On the fight's first turn, the fight's start is heard: a card that starts it coupled (Carry On) couples then, with what
//    comes with it off the draw pile. The foes are settled: what left with one that fell in their turn goes. Those who would
//    move before they fall in this one are counted (foe-words/round.ts).
//
// `handDrawn`, once the hand is drawn:
// 1. What was promised comes: energy and Block, then the cards that couple again. On the fight's first turn the Berth's
//    card couples before them. A card that couples now does not activate: the pass is about to come to it.
// 2. Each card drawn is heard, then the turn's start is.
// 3. The train makes its pass, or as many as hold or were promised, unless that was promised away, and the foes are settled.
//    A moon put out by then is this turn's dark one. Then what the Town threw comes down, and the bottles a foe hands out
//    come to the hand.

import type { Drew, HandCard, Lay, Promised, TrainCtx, TrainState } from "../types.ts";
import { at } from "../types.ts";
import { couple, settleIn, stand } from "./couple.ts";
import { hearFirstHand, inPile, nobodyKnows } from "./family/hand.ts";
import { betsOpen } from "./foe-words/bets.ts";
import { handsOut, isBottle } from "./foe-words/bottles.ts";
import { alreadyDark } from "./foe-words/moon.ts";
import { countParting } from "./foe-words/round.ts";
import { comesDown, settleFoes } from "./foes.ts";
import type { Spoken } from "./hear.ts";
import { happens } from "./hear.ts";
import { blockToHeat } from "./hits.ts";
import { holding, holdsNow } from "./holds.ts";
import { isBack } from "./lays.ts";
import { closeUp, emptyPlaces } from "./places.ts";
import { flatcarOf, freshRun, freshTurn, giveBlock, newChain, runTrain } from "./run.ts";

const nothingNext = (): Promised => ({ draw: 0, energy: 0, block: 0, hand: [], back: [], noPass: false });

/** A fight's train as it starts: no car, no Heat, no Drag, the tallies fresh; the run's own cows in the cab. */
export function freshTrain(flatcars: number, cows = 0): TrainState {
  return {
    flatcars,
    cars: {},
    order: [],
    laid: [],
    holds: {},
    heat: 0,
    drag: 0,
    resting: [],
    boarders: {},
    hook: [],
    aim: null,
    alight: {},
    cows: {},
    cab: cows,
    lasting: [],
    next: nothingNext(),
    built: 0,
    run: freshRun(),
    turn: freshTurn(),
    fight: { count: {}, asked: {}, used: {}, lostBy: {}, gone: [], lately: 0, ended: 0, tuned: [], worn: {}, notes: {}, worked: {} },
    lastRun: {},
    berthsDone: false,
  };
}

const each = <T extends object>(xs: readonly T[]): T[] => xs.map((x) => ({ ...x }));

/**
 * A copy of a fight's train, to play ahead on: it shares no list and no record with `s` but the rules a card left, which
 * nothing writes. The value makes two for every leaf a search weighs, so it is written out for this shape: copied as any
 * JSON is, it was two fifths of the thinking player's time.
 */
export function copyTrain(s: TrainState): TrainState {
  const { next, run, turn, fight } = s;
  return {
    ...s,
    cars: { ...s.cars },
    order: [...s.order],
    laid: s.laid.map((l) => ({ ...l, free: [...l.free], ...(l.lines === undefined ? {} : { lines: { n: l.lines.n, by: [...l.lines.by] } }) })),
    holds: { ...s.holds },
    resting: [...s.resting],
    boarders: { ...s.boarders },
    hook: [...s.hook],
    alight: { ...s.alight },
    cows: { ...s.cows },
    lasting: each(s.lasting),
    ...(s.shut === undefined ? {} : { shut: [...s.shut] }),
    next: { ...next, hand: [...next.hand], back: each(next.back), ...(next.free === undefined ? {} : { free: { ...next.free } }) },
    run: { fired: { ...run.fired }, heatBy: { ...run.heatBy }, damage: { ...run.damage }, blockBy: { ...run.blockBy } },
    turn: {
      ...turn,
      count: { ...turn.count },
      asked: { ...turn.asked },
      used: { ...turn.used },
      acted: { ...turn.acted },
      since: { ...turn.since },
      cards: [...turn.cards],
      less: { ...turn.less },
      kept: [...turn.kept],
      laid: [...turn.laid],
      swung: [...turn.swung],
      ...(turn.parting === undefined ? {} : { parting: [...turn.parting] }),
      hitFoes: [...turn.hitFoes],
      reached: { ...turn.reached },
      hits: turn.hits == null ? null : { ...turn.hits },
      lineup: turn.lineup === null ? null : [...turn.lineup],
      landing: turn.landing === null ? null : { ...turn.landing, took: [...turn.landing.took], gone: [...turn.landing.gone] },
      ...(turn.returned === undefined ? {} : { returned: [...turn.returned] }),
      ...(turn.free === undefined ? {} : { free: { ...turn.free } }),
      ...(turn.copied === undefined ? {} : { copied: { ...turn.copied } }),
      ...(turn.moves === undefined ? {} : { moves: Object.fromEntries(Object.entries(turn.moves).map(([foe, ms]) => [foe, [...ms]])) }),
    },
    fight: {
      ...fight,
      count: { ...fight.count },
      asked: { ...fight.asked },
      used: { ...fight.used },
      lostBy: { ...fight.lostBy },
      gone: [...fight.gone],
      tuned: [...fight.tuned],
      worn: { ...fight.worn },
      notes: { ...fight.notes },
      worked: { ...fight.worked },
      ...(fight.firstOn === undefined ? {} : { firstOn: [...fight.firstOn] }),
      ...(fight.blockLeft === undefined ? {} : { blockLeft: { ...fight.blockLeft } }),
    },
    lastRun: { ...s.lastRun },
    ...(s.thrown === undefined ? {} : { thrown: { ...s.thrown } }),
    ...(s.lined === undefined ? {} : { lined: [...s.lined] }),
    ...(s.plays === undefined ? {} : { plays: [...s.plays] }),
    ...(s.again === undefined ? {} : { again: { ...s.again } }),
    ...(s.hired === undefined ? {} : { hired: { ...s.hired } }),
    ...(s.lastBlock === undefined ? {} : { lastBlock: { ...s.lastBlock } }),
    ...(s.blind === undefined ? {} : { blind: [...s.blind] }),
    ...(s.unseen === undefined ? {} : { unseen: [...s.unseen] }),
  };
}

/** The passes a turn starts with: the most of what holds and what was `promised`, and one with neither. */
const passesNow = (ctx: TrainCtx, promised = 1): number => Math.max(1, holding(ctx, "startPasses", 1), promised);

/**
 * Whether the coming turn has no hand: a card played from the hand said so, which stands whatever is done since; or a carriage
 * does, by what holds or by a Play line it did, and no Highball has been made. The lead, 24 December 2026: a coupled Look, No
 * Hooves left no way to mend a train the foes took apart, and each handless turn nothing to choose.
 */
export function noHandNext(ctx: TrainCtx): boolean {
  const { noHand, highballed } = ctx.s.next;
  return noHand === "card" || (highballed !== true && (noHand === "carriage" || holdsNow(ctx, "noHand")));
}

/** How many passes the train makes as the coming turn starts: none where that was promised away, else the most that holds or was promised. */
export const passesNext = (ctx: TrainCtx): number => (ctx.s.next.noPass ? 0 : passesNow(ctx, ctx.s.next.passes));

/** The cards a turn's hand is, where one is drawn, from the chassis's number: with what holds of it. */
export const handSize = (ctx: TrainCtx, chassis: number): number => Math.max(0, chassis + holding(ctx, "moreDraw", 0));

/** The cards the coming turn draws: its hand, where it has one, and what was promised. */
export const drawNow = (ctx: TrainCtx, chassis: number): number => (noHandNext(ctx) ? 0 : handSize(ctx, chassis)) + ctx.s.next.draw;

/** `spoken`: what is spoken for as the fight starts, read on its first turn alone. */
export function turnStarts(ctx: TrainCtx, spoken: Spoken = { places: [], cards: [] }): void {
  const { s, port } = ctx;
  closeUp(ctx);
  const { cards: played, returned: late } = s.turn;
  s.turn = freshTurn();
  s.fight.lately = s.fight.ended;
  s.fight.ended = 0;
  blockToHeat(ctx);
  s.lasting = s.lasting.filter((l) => l.till === "fight");
  const back = holding(ctx, "handBack", 0);
  const promised = [...(back > 0 ? played.filter((uid) => !isBottle(ctx, uid)).slice(-back) : []), ...s.next.hand];
  for (const uid of promised) if (port.room() > 0 && inPile(ctx, uid)) {
    port.toHand(uid);
    isBack(ctx, uid);
    port.emit("returned", 0, { card: uid });
  }
  // One that came back after her last turn had ended is back now.
  for (const uid of late ?? []) if (port.hand().some((c) => c.uid === uid)) isBack(ctx, uid);
  s.next.hand = [];
  if (s.next.free !== undefined) s.turn.free = s.next.free;
  delete s.next.free;
  s.next.back = s.next.back.filter((b) => flatcarOf(ctx, b.card) === null && !s.hook.includes(b.card));
  for (const b of s.next.back) port.couple(b.card);
  s.turn.kept = port.hand().map((c) => c.uid);
  if (port.turn() === 1) {
    betsOpen(ctx);
    // The run's own cows stood in the cab before a word was told of the fight: a page that follows what it is told has them now.
    if (s.cab > 0) port.emit("cab", s.cab);
    happens(ctx, "fight", { spoken }, newChain("hand"));
  }
  settleFoes(ctx);
  countParting(ctx);
}

/** The cards of the hand that were not in it as the turn started. */
const drawnNow = (ctx: TrainCtx): readonly HandCard[] => ctx.port.hand().filter((c) => !ctx.s.turn.kept.includes(c.uid));

/** `berths`: the card the Berth puts on its carriage, drawn beside the first hand and no part of it. `drew`: what the draw took, off the hand unless given (value.ts, whose copy draws no cards). */
export function handDrawn(ctx: TrainCtx, berths: readonly Lay[], drew?: Drew): void {
  const { s, port } = ctx;
  const { energy, block, back } = s.next;
  const bare = noHandNext(ctx);
  // What was promised is spent here, and what holds is asked again once the train has done what it does as the turn starts.
  const { noPass, passes } = s.next;
  s.next = nothingNext();
  if (bare) port.emit("noHand", 0);
  const more = energy + holding(ctx, "moreEnergy", 0);
  if (more > 0) port.gainEnergy(more);
  else port.spendEnergy(-more);
  giveBlock(ctx, block);
  const drawn = drawnNow(ctx).filter((c) => s.berthsDone || !berths.some((b) => b.card === c.uid));
  nobodyKnows(ctx, drawn);
  if (!s.berthsDone) {
    for (const b of berths) if (port.hand().some((c) => c.uid === b.card) && s.cars[at(b.flatcar)] === undefined) {
      couple(ctx, b);
      settleIn(ctx, b.card, 0, newChain("start"));
    }
    s.berthsDone = true;
  }
  for (const b of back) comeBack(ctx, b);
  hearFirstHand(ctx, drew ?? { n: drawn.length, cinders: drawn.filter((c) => c.cinder).length });
  happens(ctx, "turnStart", {}, newChain("start"));
  if (noPass) port.emit("still", 0);
  for (let left = noPass ? 0 : passesNow(ctx, passes); left > 0 && !port.over(); left--) runTrain(ctx, "run");
  settleFoes(ctx);
  alreadyDark(ctx);
  comesDown(ctx);
  handsOut(ctx);
}

/** A card promised back couples on the carriage it stood on, or on the first empty one; with none empty it goes to the discard pile. */
function comeBack(ctx: TrainCtx, lay: Lay): void {
  const empty = emptyPlaces(ctx.s);
  const flatcar = empty.includes(lay.flatcar) ? lay.flatcar : empty[0];
  if (flatcar === undefined) return ctx.port.toDiscard(lay.card);
  stand(ctx, { card: lay.card, flatcar });
  settleIn(ctx, lay.card, 0, newChain("start"));
}
