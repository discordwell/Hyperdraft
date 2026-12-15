// The cage's rules on a fake room (docs/yard/beast/mechanic/synthesis.md 2, 4, 5, 9 and 20.1 item 2; the T4 architect's
// unit "rules", round 2): promises 3, 4, 5, 6, 7, 8 and 17, the noise half of promise 2, the Hype half of promise 16,
// the rules' half of promises 9, 15 and 18, and promise 24's fixture as the owner met it (section 9). Each example is a
// function of the part it tests, so each deliberate break of 20.3 runs the same example on a planted copy (the real
// function with one defect wrapped round it) and is caught. LN249's four rules are built here and named.

import { describe, expect, it } from "vitest";
import { applyCardEv, canHold, cagePush, corneredStacks, emptyCage, endOfTurn, holdPrice, loose, pickLock, pickRunner, short, turnStartRules } from "../mechanics/cage/rules.ts";
import type { CagePort, CageState, RuleCtx, ThingView } from "../mechanics/types.ts";
import { ctxOf, fakeRoom, playKind, tuning } from "./helpers/fake-room.ts";
import { KINDS } from "../mechanics/cage/cards.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { PROMISES } from "../bible/plan.ts";
import type { ApplyFn, Room, ThingSpec } from "./helpers/fake-room.ts";

const T = tuning();
const MOTH: ThingSpec = { enemy: "moth", nerve: 8, push: 4, cls: "safe", hit: 4 };
const GUARD: ThingSpec = { enemy: "guard", nerve: 14, push: 5, cls: "euclid", hit: 6 };
const COUNTING: ThingSpec = { enemy: "counting", nerve: 68, push: 23, cls: "keter", hit: 6, counts: 1 };
/** A thing too brave to run in during a test that reads Fright. */
const BIG: ThingSpec = { enemy: "wall", nerve: 500, push: 1, cls: "keter", hit: 5 };

type EndFn = typeof endOfTurn;
type CanHoldFn = typeof canHold;
type TurnStartFn = typeof turnStartRules;

/** At its nerve, with `past` of panic. */
const at = (sp: ThingSpec, past = 0): ThingSpec => ({ ...sp, fright: sp.nerve + past });
const ids = (r: Room): number[] => r.board.map((x) => x.uid);

// ---- the examples ------------------------------------------------------------------------------------------------

/** Promise 2, its noise half: a Loud 2 card moves every loose thing 2 and a thing in the cage 2, its own target too. */
function promise2(apply: ApplyFn): void {
  const r = fakeRoom([BIG, { ...BIG, fright: 3 }, at(MOTH)], { inside: [3] });
  apply(r.s, r.port, "loud", 2, null, r.ctx);
  expect([r.fright(1), r.fright(2), r.fright(3)]).toEqual([2, 5, 10]);
  expect(r.s.panic["3"]).toBe(2);
  // Found You! (Frighten one thing 9, Loud 2) on the first: 9 and its own noise on it, 2 on the rest.
  playKind(r, "found_you", 1, apply);
  expect([r.fright(1), r.fright(2), r.fright(3)]).toEqual([13, 7, 12]);
}

/** Promise 3: a thing runs in the moment its Fright reaches its nerve, after the card that did it; in the cage no card can aim at it. */
function promise3(apply: ApplyFn): void {
  // In the middle of a card it is not in yet: the run-in is after the card's act and its noise.
  const mid = fakeRoom([{ ...MOTH, fright: 7 }]);
  apply(mid.s, mid.port, "aimed", 0, 1, mid.ctx);
  apply(mid.s, mid.port, "scare", 5, 1, mid.ctx);
  expect([mid.fright(1), mid.s.inCage]).toEqual([12, []]);
  apply(mid.s, mid.port, "loud", 1, 1, mid.ctx);
  expect(mid.s.inCage).toEqual([1]);
  const r = fakeRoom([{ ...MOTH, fright: 7 }, MOTH]);
  // Surprise! on the second moth: its Loud 1 takes the first to its nerve, and it is in before the next card.
  playKind(r, "surprise", 2, apply);
  expect(r.s.inCage).toEqual([1]);
  expect(r.said("ran")).toEqual([{ ev: "ran", n: 1, foe: 1 }]);
  expect(loose(r.s, r.port).map((th) => th.uid)).toEqual([2]);
  // A Surprise! aimed at it does not reach it: only the card's noise lands, as panic.
  const before = r.fright(1);
  playKind(r, "surprise", 1, apply);
  expect(r.fright(1)).toBe(before + 1);
}

/** Promise 4: panic is push in the cage; Duck calms the cage to its nerve. A moth of nerve 8 and push 4. */
function promise4(apply: ApplyFn): void {
  const r = fakeRoom([at(MOTH)], { inside: [1], s: { bars: 4 } });
  // At Fright 8 it is held by 4 bars.
  expect(short(r.s, r.port, r.ctx)).toBe(0);
  // Noise reaches it in the cage: a Loud 3 card takes it to 11, 3 short on 4 bars.
  apply(r.s, r.port, "loud", 3, null, r.ctx);
  expect(r.fright(1)).toBe(11);
  expect(cagePush(r.s, r.port, r.ctx)).toBe(7);
  expect(short(r.s, r.port, r.ctx)).toBe(3);
  // Duck: Block 5, and the cage falls back to its nerve: held by 4 again.
  playKind(r, "duck", null, apply);
  expect(r.fright(1)).toBe(8);
  expect(r.s.panic).toEqual({});
  expect(short(r.s, r.port, r.ctx)).toBe(0);
  expect(r.hero.block).toBe(5);
}

/** Promise 5: the bars cover the push, so the door shuts on everything in the cage as one cell that takes every bar; an empty cage keeps its bars. */
function promise5(end: EndFn): void {
  const r = fakeRoom([at(MOTH), at(GUARD), MOTH], { inside: [1, 2], s: { bars: 20 }, row: 4 });
  const res = end(r.s, r.port, "press", r.ctx);
  expect(res.shut).toEqual([1, 2]);
  expect(res.mark).toEqual({ kind: "door", heads: 2, held: false, mid: false });
  expect(r.caged).toEqual([[1, 2]]);
  expect(r.s.cells).toEqual([{ heads: 2, kinds: ["moth", "guard"], classes: ["safe", "euclid"], row: 4, hundred: false }]);
  expect(r.s.bars).toBe(0);
  expect(r.s.inCage).toEqual([]);
  expect(ids(r)).toEqual([3]);
  expect(r.said("shut")).toEqual([{ ev: "shut", n: 2 }]);
  // The same end of turn with nothing in the cage: the bars stand.
  const e = fakeRoom([MOTH], { s: { bars: 20 } });
  expect(end(e.s, e.port, "press", e.ctx)).toEqual({ mark: null, shut: [], out: [], paid: 0 });
  expect(e.s.bars).toBe(20);
  expect(e.caged).toEqual([]);
}

/** Promise 6: a short cage offers both ends; held, he pays the door's price a bar short past his Block, and the door shuts; not offered when it would end the run. */
function promise6(hold: CanHoldFn, end: EndFn): void {
  // Push 7 on 6 bars, Block 10: both ends on the menu.
  const r = fakeRoom([at(MOTH, 3)], { inside: [1], s: { bars: 6 }, block: 10, health: 50 });
  expect(short(r.s, r.port, r.ctx)).toBe(1);
  expect(hold(r.s, r.port, r.ctx)).toBe(true);
  const price = holdPrice(r.s, r.port, r.ctx);
  expect(price).toBe(T.doorPrice);
  const res = end(r.s, r.port, "hold", r.ctx);
  expect(res.paid).toBe(price);
  expect(r.hero.health).toBe(50 - price);
  expect(r.hero.block).toBe(10);
  expect(res.shut).toEqual([1]);
  expect(res.mark).toEqual({ kind: "door", heads: 1, held: true, mid: false });
  expect(r.caged).toEqual([[1]]);
  // At the price's health the burst alone is on the menu, and `hold` bursts.
  const p = fakeRoom([at(MOTH, 3)], { inside: [1], s: { bars: 6 }, block: 10, health: T.doorPrice });
  expect(hold(p.s, p.port, p.ctx)).toBe(false);
  const pr = end(p.s, p.port, "hold", p.ctx);
  expect(pr.out).toEqual([1]);
  expect(p.hero.health).toBe(T.doorPrice);
}

/** Promise 7: a burst takes every bar and lets everything out at half its nerve with no panic, Cornered once more; nothing it lets out runs back in unfrightened. */
function promise7(end: EndFn, apply: ApplyFn): void {
  const r = fakeRoom([at(MOTH, 5), at(GUARD, 2)], { inside: [1, 2], s: { bars: 3 } });
  const res = end(r.s, r.port, "press", r.ctx);
  expect(res.mark).toEqual({ kind: "burst", out: 2 });
  expect(res.out).toEqual([1, 2]);
  expect(r.s.bars).toBe(0);
  expect(r.s.inCage).toEqual([]);
  expect([r.fright(1), r.fright(2)]).toEqual([4, 7]);
  expect(r.s.panic).toEqual({});
  expect(r.s.cornered).toEqual({ "1": 1, "2": 1 });
  expect([r.thing(1).cornered, r.thing(2).cornered]).toEqual([2, 3]);
  expect(r.said("burst")).toEqual([{ ev: "burst", n: 2 }]);
  // An end of turn with no card played changes nothing in the cage, and a quiet card sends no one back in.
  expect(end(r.s, r.port, "press", r.ctx)).toEqual({ mark: null, shut: [], out: [], paid: 0 });
  playKind(r, "put_up_bars", null, apply);
  expect(r.s.inCage).toEqual([]);
  expect([r.fright(1), r.fright(2)]).toEqual([4, 7]);
  expect(r.caged).toEqual([]);
}

/** Promise 8: a Cornered thing hits half again as hard for each time it got out, until it is caged. A hit of 8. */
function promise8(end: EndFn, start: TurnStartFn): void {
  const r = fakeRoom([at({ ...MOTH, hit: 8 })], { inside: [1] });
  end(r.s, r.port, "press", r.ctx);
  expect(r.hits(1)).toBe(12);
  // Frightened back in on short bars, it gets out a second time.
  r.thing(1).left = 0;
  r.s.inCage.push(1);
  end(r.s, r.port, "press", r.ctx);
  expect(r.hits(1)).toBe(16);
  // A new intent: its stacks are sized again from it at the turn's start.
  r.thing(1).hit = 6;
  start(r.s, r.port, r.ctx, 3);
  expect(r.hits(1)).toBe(12);
  // Caged, it is gone, and so is its Cornered.
  r.thing(1).left = 0;
  r.s.inCage.push(1);
  r.s.bars = 10;
  end(r.s, r.port, "press", r.ctx);
  expect(ids(r)).toEqual([]);
  expect(r.s.cornered).toEqual({});
}

/**
 * Promise 17: a converter spends what it reads, and a route's reader has a floor, but for the four a boss's cards (T5 r7,
 * looker-rules finding 7: the example never played them at no count, so it passed while they broke the promise).
 */
function promise17(apply: ApplyFn): void {
  // T5 r7: Rattle the Bars spends the half it reads, as Behind the Bars does.
  const rattle = fakeRoom([BIG, BIG], { s: { bars: 20 } });
  playKind(rattle, "rattle", null, apply);
  expect([rattle.fright(1), rattle.fright(2), rattle.s.bars]).toEqual([10, 10, 10]);
  const behind = fakeRoom([BIG], { s: { bars: 20 } });
  playKind(behind, "behind", null, apply);
  expect([behind.hero.block, behind.s.bars]).toEqual([10, 10]);
  const reveal = fakeRoom([BIG], { s: { hype: 6 } });
  playKind(reveal, "big_reveal", null, apply);
  expect([reveal.s.hype, reveal.fright(1)]).toEqual([0, 18]);
  const cool = fakeRoom([BIG], { s: { hype: 6 } });
  playKind(cool, "cool_down", null, apply);
  expect([cool.s.hype, cool.hero.block]).toEqual([0, 18]);
  // At Hype 0 The Unboxing frightens 6 (and its Loud 1), and Crowd Barrier puts up 6 bars.
  const unbox = fakeRoom([BIG, BIG]);
  playKind(unbox, "unboxing", 1, apply);
  expect([unbox.fright(1), unbox.fright(2)]).toEqual([6 + 1, 1]);
  const barrier = fakeRoom([BIG]);
  playKind(barrier, "crowd_barrier", null, apply);
  expect(barrier.s.bars).toBe(6);
  // Air Horn after four Surprise! and the kept Hello, Everybody! reads no big noise: its act is 3 on every loose thing
  // (T5 r9, looker-rules finding 2: the kept card is under the big line). After Lights Out, 23.
  const horn = fakeRoom([BIG, BIG]);
  for (let i = 0; i < 4; i++) playKind(horn, "surprise", 1, apply);
  playKind(horn, "hello", null, apply);
  expect(horn.s.noise).toBe(0);
  const a = horn.fright(2);
  playKind(horn, "air_horn", null, apply);
  expect(horn.fright(2) - a - KINDS.air_horn.base.loud).toBe(3);
  turnStartRules(horn.s, horn.port, horn.ctx, 2);
  playKind(horn, "lights_out", null, apply);
  expect(horn.s.noise).toBe(5);
  const b = horn.fright(2);
  playKind(horn, "air_horn", null, apply);
  expect(horn.fright(2) - b - KINDS.air_horn.base.loud).toBe(23);
  // Every route reader the pack holds, played at no count, on a cage of one thing past its nerve and a loose one: the
  // floored do their floor, and the boss's four do nothing but their Loud (and, for Make Some Noise!, put down its rule).
  const readers = (Object.keys(KINDS) as KindKey[]).filter((k) => (KINDS[k] as { readonly role?: string }).role === "reader");
  expect(readers.sort()).toEqual(["air_horn", "big_reveal", "cool_down", "crowd_barrier", "make_noise", "megaphone", "unboxing", "wall_of_sound"]);
  const did = (k: KindKey): number => {
    const r = fakeRoom([BIG, BIG]);
    const before = r.fright(1) + r.fright(2);
    playKind(r, k, 1, apply);
    return r.fright(1) + r.fright(2) - before - 2 * KINDS[k].base.loud + r.s.bars + r.hero.block;
  };
  const floors = Object.fromEntries(readers.map((k) => [k, did(k)]));
  expect(floors).toEqual({ air_horn: 6, big_reveal: 0, cool_down: 0, crowd_barrier: 6, make_noise: 0, megaphone: 0, unboxing: 6, wall_of_sound: 6 });
  expect(PROMISES[16]).toMatch(/The Big Reveal, Cool Down, Megaphone and Make Some Noise!/);
}

/** Promise 24, section 9's fixture as the owner met it: one hall moth, frightened 3 past its nerve. */
function promise24(end: EndFn, apply: ApplyFn, start: TurnStartFn): void {
  // 8 bars up: it pushes 4 and 3 of panic against 8, and the door shuts.
  const held = fakeRoom([at(MOTH, 3)], { inside: [1], s: { bars: 8 } });
  expect(end(held.s, held.port, "press", held.ctx).shut).toEqual([1]);
  expect(held.board).toEqual([]);
  // 4 bars up: 3 short. The control offers "hold the door (take 6)" at the draft price, and the burst.
  const r = fakeRoom([at(MOTH, 3)], { inside: [1], s: { bars: 4 } });
  expect(short(r.s, r.port, r.ctx)).toBe(3);
  expect(canHold(r.s, r.port, r.ctx)).toBe(true);
  expect(holdPrice(r.s, r.port, r.ctx)).toBe(3 * T.doorPrice);
  const res = end(r.s, r.port, "press", r.ctx);
  expect(res.out).toEqual([1]);
  // After the burst the moth stands at 4 of 8, the bars at none.
  expect([r.fright(1), r.s.bars]).toEqual([4, 0]);
  // The next turn's Put Up Bars and one Surprise! cage it.
  start(r.s, r.port, r.ctx, 2);
  playKind(r, "put_up_bars", null, apply);
  playKind(r, "surprise", 1, apply);
  expect(r.s.inCage).toEqual([1]);
  expect(short(r.s, r.port, r.ctx)).toBe(0);
  expect(end(r.s, r.port, "press", r.ctx).shut).toEqual([1]);
  expect(r.board).toEqual([]);
}

/** Promise 16, its Hype half: Hype never falls but by a card that spends it. Ten turns with no Hype card. */
function promise16hype(start: TurnStartFn, end: EndFn, apply: ApplyFn): void {
  const r = fakeRoom([MOTH, MOTH, MOTH, COUNTING], { s: { hype: 5 } });
  for (let turn = 1; turn <= 10; turn++) {
    start(r.s, r.port, r.ctx, turn);
    playKind(r, "put_up_bars", null, apply);
    playKind(r, "surprise", r.board[0]?.uid ?? null, apply);
    playKind(r, "hello", null, apply);
    end(r.s, r.port, turn % 2 === 0 ? "hold" : "press", r.ctx);
    expect(r.s.hype).toBe(5);
  }
}

/** Promise 9, the rules' half: a boss that counts still counts the move he loses to a prize; one just come in has no move to count. */
function promise9count(start: TurnStartFn, apply: ApplyFn): void {
  const r = fakeRoom([COUNTING, { ...COUNTING, enemy: "called" }], { s: { arrived: { "2": 2 } } });
  start(r.s, r.port, r.ctx, 1);
  expect(r.thing(1).count).toBe(0);
  // He hits on turn 1 at his count; turn 2 counts that move.
  const last = r.hits(1);
  start(r.s, r.port, r.ctx, 2);
  expect(r.thing(1).count).toBe(1);
  // A prize on turn 2 takes his move, and turn 3 counts it: his next hit is 2 harder than his last, not 1.
  playKind(r, "prize", 1, apply);
  expect(r.s.prized).toEqual([1]);
  start(r.s, r.port, r.ctx, 3);
  expect(r.s.prized).toEqual([]);
  expect(r.hits(1) - last).toBe(2);
  // The thing called in on turn 2 had no move that turn: it counts first at turn 4.
  expect(r.thing(2).count).toBe(0);
  start(r.s, r.port, r.ctx, 4);
  expect(r.thing(2).count).toBe(1);
}

// ---- the promises ------------------------------------------------------------------------------------------------

describe("the cage's promises on a fake room", () => {
  it("promise 2: the noise lands on everything not shut in, the card's own target too", () => promise2(applyCardEv));
  it("promise 3: a thing runs in after the card that takes it to its nerve, and no card aims at it in the cage", () => promise3(applyCardEv));
  it("promise 4: panic is push in the cage, and Duck calms it", () => promise4(applyCardEv));
  it("promise 5: covered bars shut the door on one cell that takes every bar; an empty cage keeps them", () => promise5(endOfTurn));
  it("promise 6: a held door costs health past Block, and is not offered when it would end the run", () => promise6(canHold, endOfTurn));
  it("promise 7: a burst takes the bars and lets everything out at half its nerve, Cornered, with nothing back in", () => promise7(endOfTurn, applyCardEv));
  it("promise 8: Cornered stacks half again of the shown hit for each time it got out, sized from each new intent", () => promise8(endOfTurn, turnStartRules));
  it("promise 17: a converter spends what it reads, and a route's reader has a floor, but for a boss's four", () => promise17(applyCardEv));
  it("promise 24: the owner's fight, held at 8 bars, bursts at 4 to half its nerve and is caged the next turn", () => promise24(endOfTurn, applyCardEv, turnStartRules));
  it("promise 16: Hype never falls over ten turns of doors, holds and bursts with no card that spends it", () => promise16hype(turnStartRules, endOfTurn, applyCardEv));
  it("promise 9: a boss that counts counts the move a prize takes, and a thing just in counts nothing", () => promise9count(turnStartRules, applyCardEv));
});

// ---- the deliberate breaks (20.3) --------------------------------------------------------------------------------

/** Noise that does not reach the cage: the real rules with Earplugs always on. */
const deafCage: ApplyFn = (s, port, ev, n, target, ctx) => applyCardEv(s, port, ev, n, target, { ...ctx, r: { ...ctx.r, earplugs: true } });
/** A cell that leaves the bars standing. */
const barsStay: EndFn = (s, port, payload, ctx) => {
  const bars = s.bars;
  const res = endOfTurn(s, port, payload, ctx);
  if (res.shut.length > 0) s.bars = bars;
  return res;
};
/** A held door that Block pays for. */
const blockPays: EndFn = (s, port, payload, ctx) => endOfTurn(s, { ...port, hurt: (n) => port.block(-n) }, payload, ctx);
/** A held door offered at a price that ends the run. */
const holdAtAnyPrice: CanHoldFn = (s, port, ctx) => ctx.t.door === "held" && short(s, port, ctx) > 0;
/** A burst that leaves things at their nerve (v0.5's soft lock). */
const burstAtNerve: EndFn = (s, port, payload, ctx) => endOfTurn(s, port, payload, { ...ctx, t: { ...ctx.t, burstBps: 10000 } });
/** Rattle the Bars that keeps the bars. */
const rattleKeeps: ApplyFn = (s, port, ev, n, target, ctx) => {
  const bars = s.bars;
  applyCardEv(s, port, ev, n, target, ctx);
  if (ev === "rattle") s.bars = bars;
};
/** A boss whose count waits while he holds a prize. */
const countWaits: TurnStartFn = (s, port, ctx, turn) => {
  const prized = [...s.prized];
  const wait: CagePort = { ...port, count: (uid, n) => (prized.includes(uid) ? undefined : port.count(uid, n)) };
  turnStartRules(s, wait, ctx, turn);
};

/** A planted copy fails its example's own assertion, not by a crash of its own. */
const caught = (example: () => void): void => {
  expect(example).toThrow(/expected/);
};

describe("the deliberate breaks, each caught", () => {
  it("break: noise that does not reach the cage, caught by promises 2 and 4", () => {
    caught(() => promise2(deafCage));
    caught(() => promise4(deafCage));
  });
  it("break: a cell that leaves the bars standing, caught by promise 5", () => caught(() => promise5(barsStay)));
  it("break: a held door that Block pays for, caught by promise 6", () => caught(() => promise6(canHold, blockPays)));
  it("break: a held door offered at a price that ends the run, caught by promise 6", () => caught(() => promise6(holdAtAnyPrice, endOfTurn)));
  it("break: a burst that leaves things at their nerve, caught by promises 7 and 24", () => {
    caught(() => promise7(burstAtNerve, applyCardEv));
    caught(() => promise24(burstAtNerve, applyCardEv, turnStartRules));
  });
  it("break: Rattle the Bars that keeps the bars, caught by promise 17", () => caught(() => promise17(rattleKeeps)));
  it("break: a boss whose count waits while he holds a prize, caught by promise 9", () => caught(() => promise9count(countWaits, applyCardEv)));
});

// ---- LN249: the four rules the document did not say ----------------------------------------------------------------

describe("LN249's rules", () => {
  it("promise 18: A Hundred Days shuts the hardest pusher in a cell of its own whatever the bars, and leaves the bars standing", () => {
    const keter: ThingSpec = { enemy: "monitor", nerve: 34, push: 13, cls: "keter", hit: 11 };
    for (const bars of [0, 10]) {
      const r = fakeRoom([at(MOTH, 2), at(keter)], { inside: [1, 2], s: { bars }, row: 3 });
      expect(pickLock(r.s, r.port, r.ctx)).toBe(2);
      playKind(r, "hundred_days", null);
      expect(r.caged).toEqual([[2]]);
      expect(r.s.cells).toEqual([{ heads: 1, kinds: ["monitor"], classes: ["keter"], row: 3, hundred: true }]);
      expect(r.s.inCage).toEqual([1]);
      expect(r.s.bars).toBe(bars);
      expect(r.s.marks).toEqual([{ kind: "door", heads: 1, held: false, mid: true }]);
      expect(r.said("locked")).toEqual([{ ev: "locked", n: 100, foe: 2 }]);
    }
    // The first in wins a tie; with the cage empty it does nothing.
    const tie = fakeRoom([at(MOTH), at(MOTH)], { inside: [2, 1] });
    expect(pickLock(tie.s, tie.port, tie.ctx)).toBe(2);
    const empty = fakeRoom([MOTH]);
    expect(pickLock(empty.s, empty.port, empty.ctx)).toBe(null);
    playKind(empty, "hundred_days", null);
    expect([empty.caged, empty.s.marks, empty.s.cells]).toEqual([[], [], []]);
  });

  it("Slam the Door shuts in the middle of the turn when the bars hold; on an empty cage or short bars it shuts nothing, marks nothing, and only its noise lands", () => {
    const r = fakeRoom([at(MOTH), at(MOTH), BIG], { inside: [1, 2], s: { bars: 8 } });
    playKind(r, "slam", null);
    expect(r.caged).toEqual([[1, 2]]);
    expect(r.s.marks).toEqual([{ kind: "door", heads: 2, held: false, mid: true }]);
    expect([r.s.bars, r.s.inCage]).toEqual([0, []]);
    // Its noise lands after the door, on what is left.
    expect(r.fright(3)).toBe(3);
    for (const room of [fakeRoom([BIG], { s: { bars: 8 } }), fakeRoom([at(MOTH, 1), BIG], { inside: [1], s: { bars: 4 } })]) {
      const bars = room.s.bars;
      const big = room.board.length;
      playKind(room, "slam", null);
      expect([room.caged, room.s.marks, room.s.cells, room.s.bars]).toEqual([[], [], [], bars]);
      expect(room.fright(big)).toBe(3);
    }
  });

  it("promise 18: Last One In is the module's pick, the loose thing of most nerve at half its nerve or more, and names no thing", () => {
    // A moth at half its nerve and the boss under half: the moth runs in.
    const r = fakeRoom([{ ...COUNTING, fright: 20 }, { ...MOTH, fright: 4 }]);
    expect(pickRunner(r.s, r.port, r.ctx)).toBe(2);
    playKind(r, "last_one", null);
    expect(r.s.inCage).toEqual([2]);
    expect(r.fright(2)).toBe(8 + 1);
    // Of two at half or more, the one with the most nerve; the first on the board on a tie.
    const two = fakeRoom([{ ...MOTH, fright: 4 }, { ...GUARD, fright: 7 }, { ...GUARD, fright: 9 }]);
    expect(pickRunner(two.s, two.port, two.ctx)).toBe(2);
    // None fits: no one runs, and only its noise lands.
    const none = fakeRoom([{ ...MOTH, fright: 3 }]);
    expect(pickRunner(none.s, none.port, none.ctx)).toBe(null);
    playKind(none, "last_one", null);
    expect([none.s.inCage, none.fright(1)]).toEqual([[], 4]);
  });

  it("the cage writes the Counting Man's count at the turn's start, for a move made or lost", () => promise9count(turnStartRules, applyCardEv));
});

describe("LN248: a door is marked before the chassis cages anyone", () => {
  // The cage's state as the chassis's `cage` is called is what the dare's `run.close` reads if that call closes the fight.
  it("Slam the Door that takes the room's last things, A Hundred Days, and the turn's own door each mark first", () => {
    const slam = fakeRoom([at(MOTH), at(MOTH)], { inside: [1, 2], s: { bars: 8 } });
    playKind(slam, "slam", null);
    expect([slam.caged, slam.atCage]).toEqual([[[1, 2]], [{ marks: 1, cells: 1, inCage: [] }]]);
    const lock = fakeRoom([at(MOTH), at(GUARD)], { inside: [1, 2] });
    playKind(lock, "hundred_days", null);
    expect([lock.caged, lock.atCage]).toEqual([[[2]], [{ marks: 1, cells: 1, inCage: [1] }]]);
    // Two doors in one turn, in order: the slam's, then the turn's own on what ran in after it.
    const two = fakeRoom([at(MOTH), at(MOTH), { ...MOTH, fright: 7 }], { inside: [1, 2], s: { bars: 8 } });
    playKind(two, "slam", null);
    expect(two.s.inCage).toEqual([3]);
    two.s.bars = 10;
    endOfTurn(two.s, two.port, "press", two.ctx);
    expect([two.caged, two.atCage.map((x) => x.marks)]).toEqual([[[1, 2], [3]], [1, 2]]);
    expect(two.s.marks).toEqual([{ kind: "door", heads: 2, held: false, mid: true }, { kind: "door", heads: 1, held: false, mid: false }]);
  });
});

// ---- the rest of the rules, word by word ---------------------------------------------------------------------------

describe("the noise (2.3, 3.1, 8.2)", () => {
  it("a Spooked thing hears every Loud number twice, in the cage too", () => {
    const r = fakeRoom([BIG, at(MOTH)], { inside: [2] });
    playKind(r, "creepy_mask", 1);
    expect(r.s.spooked).toEqual([1]);
    expect(r.fright(1)).toBe(4 + 2);
    r.s.spooked.push(2);
    applyCardEv(r.s, r.port, "loud", 3, null, r.ctx);
    expect([r.fright(1), r.fright(2)]).toEqual([6 + 6, 8 + 1 + 6]);
  });

  it("Louder! doubles every Loud number the rest of the turn, its own among them, and the turn's start ends it", () => {
    const r = fakeRoom([BIG]);
    playKind(r, "louder", null);
    expect(r.fright(1)).toBe(2);
    playKind(r, "lights_out", null);
    expect(r.fright(1)).toBe(2 + 10);
    turnStartRules(r.s, r.port, r.ctx, 2);
    playKind(r, "lights_out", null);
    expect(r.fright(1)).toBe(12 + 5);
  });

  it("the big noise adds the Loud of cards of 3 or more as it landed; Make Some Noise! doubles only those; the turn's start empties it", () => {
    const r = fakeRoom([BIG]);
    playKind(r, "make_noise", null);
    expect(r.s.powers.amp).toBe(true);
    playKind(r, "surprise", 1);
    playKind(r, "jump_scare", 1);
    expect(r.s.noise).toBe(6);
    expect(r.fright(1)).toBe(1 + (5 + 1) + (12 + 6));
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect(r.s.noise).toBe(0);
    expect(r.s.powers.amp).toBe(true);
  });

  it("Wall of Sound reads the big noise: 6 and 3 for each point", () => {
    const r = fakeRoom([BIG]);
    playKind(r, "lights_out", null);
    playKind(r, "wall_of_sound", null);
    expect(r.s.bars).toBe(6 + 3 * 5);
  });

  it("The Bullhorn adds to the first card of Loud 3 or more each turn; Indoor Voice makes a card of Loud 1 quiet; Earplugs keep it out of the cage; Party Popper draws at the first card of Loud 3 or more", () => {
    // T5 r9 (looker-rules finding 3): the starter's Surprise! is never lifted; the first big card is, and only it.
    const horn = fakeRoom([BIG], { ctx: ctxOf({}, ["bullhorn"]) });
    playKind(horn, "put_up_bars", null);
    playKind(horn, "surprise", 1);
    playKind(horn, "jump_scare", 1);
    playKind(horn, "jump_scare", 1);
    expect(horn.fright(1)).toBe(5 + 1 + 12 + 3 + T.bullhorn + 12 + 3);
    const indoor = fakeRoom([BIG], { ctx: ctxOf({}, ["indoor", "bullhorn"]) });
    playKind(indoor, "surprise", 1);
    expect([indoor.fright(1), indoor.s.bigPlayed]).toEqual([5, 0]);
    playKind(indoor, "jump_scare", 1);
    expect(indoor.fright(1)).toBe(5 + 12 + 3 + T.bullhorn);
    const plugs = fakeRoom([BIG, at(MOTH)], { inside: [2], ctx: ctxOf({}, ["earplugs"]) });
    playKind(plugs, "hello", null);
    expect([plugs.fright(1), plugs.fright(2)]).toEqual([2 + 2, 8]);
    // T5 r8, looker-rules finding 1 (LN139, LN297): the starter's own Surprise! draws nothing; the first big card does.
    const popper = fakeRoom([BIG], { ctx: ctxOf({}, ["popper"]) });
    playKind(popper, "surprise", 1);
    playKind(popper, "surprise", 1);
    expect(popper.hero.hand).toBe(0);
    playKind(popper, "hello", null);
    playKind(popper, "jump_scare", 1);
    expect(popper.hero.hand).toBe(1);
    expect(popper.s.drawn).toBe(0);
    // Under The Bullhorn a Surprise! is not lifted (T5 r9), so it draws nothing; the kept Hello, Everybody! is Loud 2.
    const both = fakeRoom([BIG], { ctx: ctxOf({}, ["popper", "bullhorn"]) });
    playKind(both, "surprise", 1);
    playKind(both, "hello", null);
    expect(both.hero.hand).toBe(0);
  });
});

describe("the run-in (2.4)", () => {
  it("Everybody Back In: each thing that runs in frightens every loose thing a quarter of its own nerve, until no one else runs", () => {
    const r = fakeRoom([{ ...GUARD, nerve: 16, fright: 15 }, { ...MOTH, fright: 4 }, { ...MOTH, fright: 0 }]);
    playKind(r, "pile_in", null);
    // The guard runs in (15 + 1): 4 on each moth. The first moth reaches 8+1 and runs: 2 more on the last.
    expect(r.s.powers.echo).toBe(25);
    expect(r.s.inCage).toEqual([1, 2]);
    expect(r.fright(3)).toBe(1 + 4 + 2);
  });

  it("Fright past the nerve is panic, kept by the cage while the chassis's nerve stops at 0", () => {
    const r = fakeRoom([MOTH]);
    playKind(r, "jump_scare", 1);
    expect([r.thing(1).left, r.s.panic["1"], r.fright(1)]).toEqual([0, 7, 15]);
    expect(r.said("panicked")).toEqual([{ ev: "panicked", n: 4, foe: 1 }, { ev: "panicked", n: 3, foe: 1 }]);
  });
});

describe("doors, bars and trophies (2.5, 2.6, 8.4)", () => {
  it("Scaffolding, the cell-bars fork's second arm and The Old Padlock's first door take only the bars a cell needs", () => {
    const scaffold = fakeRoom([at(MOTH)], { inside: [1], s: { bars: 6 } });
    playKind(scaffold, "scaffolding", null);
    expect(scaffold.s.bars).toBe(10);
    endOfTurn(scaffold.s, scaffold.port, "press", scaffold.ctx);
    expect(scaffold.s.bars).toBe(6);
    const needed = fakeRoom([at(MOTH)], { inside: [1], s: { bars: 10 }, ctx: ctxOf({ cellBars: "needed" }) });
    endOfTurn(needed.s, needed.port, "press", needed.ctx);
    expect(needed.s.bars).toBe(6);
    const pad = fakeRoom([at(MOTH), MOTH], { inside: [1], s: { bars: 10 }, ctx: ctxOf({}, ["padlock"]) });
    endOfTurn(pad.s, pad.port, "press", pad.ctx);
    expect([pad.s.bars, pad.s.spent.padlock]).toEqual([6, true]);
    pad.thing(2).left = 0;
    pad.s.inCage.push(2);
    endOfTurn(pad.s, pad.port, "press", pad.ctx);
    expect(pad.s.bars).toBe(0);
  });

  it("Spare Key's door costs its price a bar; the door-price fork's third arm offers no held door", () => {
    const key = fakeRoom([at(MOTH, 3)], { inside: [1], s: { bars: 4 }, ctx: ctxOf({}, ["spare_key"]) });
    expect(holdPrice(key.s, key.port, key.ctx)).toBe(3 * T.spareKey);
    const none = fakeRoom([at(MOTH, 3)], { inside: [1], s: { bars: 4 }, ctx: ctxOf({ door: "none" }) });
    expect(canHold(none.s, none.port, none.ctx)).toBe(false);
    expect(endOfTurn(none.s, none.port, "hold", none.ctx).out).toEqual([1]);
  });

  it("The Padded Cage's first burst each fight leaves nothing Cornered", () => {
    const r = fakeRoom([at(MOTH, 2)], { inside: [1], ctx: ctxOf({}, ["padded"]) });
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect([r.s.cornered, r.thing(1).cornered, r.s.spent.padded]).toEqual([{}, 0, true]);
    r.thing(1).left = 0;
    r.s.inCage.push(1);
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect(r.s.cornered).toEqual({ "1": 1 });
  });

  // T5 r6: the Chalk landed at the door, so a door at the turn's end raised Fright by the turn, which Fright's sentence
  // does not say (content.counts-explained), and a loose thing it took past its nerve stayed loose through the things' turn.
  it("Ring Light and The Crowd Goes Wild pay Hype at a door; a door of two or more readies The Stick of Chalk, whose Fright lands with the next card; no turn's end raises Fright", () => {
    const r = fakeRoom([at(MOTH), at(MOTH), { ...MOTH, fright: 6 }], { inside: [1, 2], s: { bars: 8 }, ctx: ctxOf({}, ["ring_light", "chalk"]) });
    playKind(r, "crowd_wild", null);
    // The Crowd Goes Wild's own Loud 1 lands on the cage too: push 5 + 5 on 8 bars, so the bars go up first.
    r.s.bars = 10;
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect(r.s.hype).toBe(T.ringLight + 2);
    expect([r.fright(3), r.s.panic, r.s.chalk]).toEqual([6 + 1, {}, { ready: T.chalk, pending: 0 }]);
    expect(r.s.inCage).toEqual([]);
    // His next card, a quiet one, lands it, and a thing it brings to its nerve runs in after the card.
    playKind(r, "put_up_bars", null);
    expect([r.fright(3), r.s.chalk, r.s.inCage]).toEqual([6 + 1 + T.chalk, { ready: 0, pending: 0 }, 6 + 1 + T.chalk >= MOTH.nerve ? [3] : []]);
    // A door of one: Ring Light pays, and the chalk stays in his pocket.
    const one = fakeRoom([at(MOTH), BIG], { inside: [1], s: { bars: 8 }, ctx: ctxOf({}, ["ring_light", "chalk"]) });
    endOfTurn(one.s, one.port, "press", one.ctx);
    expect([one.s.hype, one.fright(2), one.s.chalk]).toEqual([T.ringLight, 0, { ready: 0, pending: 0 }]);
  });

  it("the cards that read the cage: Head Count, Mixed Company, Squeeze In, Peer Pressure, Check the Locks, Double Up", () => {
    const r = fakeRoom([at(MOTH), at(GUARD, 1), BIG], { inside: [1, 2], s: { bars: 16 } });
    playKind(r, "head_count", null);
    expect(r.hero.hand).toBe(2);
    playKind(r, "mixed_company", null);
    expect(r.s.bars).toBe(16 + 10);
    playKind(r, "squeeze_in", null);
    expect(r.s.bars).toBe(26 + 10);
    playKind(r, "peer_pressure", 3);
    expect(r.fright(3)).toBe(5);
    playKind(r, "check_locks", null);
    expect(r.hero.hand).toBe(2 + 4);
    playKind(r, "double_up", null);
    expect(r.s.bars).toBe(72);
    expect(r.s.drawn).toBe(6);
  });

  it("Previously On draws one and one more for each card a card has drawn him this turn", () => {
    const r = fakeRoom([BIG]);
    playKind(r, "encore", null);
    // Turn It Up draws a card for every 4 Hype, its own 3 counted (T5 r8, LN250): at 1 Hype before it, one card.
    r.s.hype = 1;
    playKind(r, "turn_it_up", null);
    playKind(r, "previously_on", null);
    expect([r.s.drawn, r.hero.hand]).toEqual([5, 5]);
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect(r.s.drawn).toBe(0);
  });
});

describe("Hype and the statuses (3.2, 8.5, 10)", () => {
  it("promise 16: Megaphone lasts the turn and works only through a card he aims at a thing", () => {
    const r = fakeRoom([BIG], { s: { hype: 5 } });
    playKind(r, "megaphone", null);
    const a = r.fright(1);
    playKind(r, "put_up_bars", null);
    expect(r.fright(1)).toBe(a);
    playKind(r, "surprise", 1);
    expect(r.fright(1)).toBe(a + 5 + 5 + 1);
    turnStartRules(r.s, r.port, r.ctx, 2);
    const b = r.fright(1);
    playKind(r, "surprise", 1);
    expect(r.fright(1)).toBe(b + 5 + 1);
  });

  it("Go Viral doubles Hype, Reaction Shot cashes the panic in the cage and calms it, Crowd Pleaser pays a dare, and Confetti Cannon spends half and The Big Reveal reads what it spent", () => {
    const r = fakeRoom([at(MOTH, 3), at(MOTH, 2), BIG], { inside: [1, 2], s: { hype: 4 }, ctx: ctxOf({}, ["pleaser", "confetti"]) });
    playKind(r, "go_viral", null);
    expect(r.s.hype).toBe(8);
    playKind(r, "reaction_shot", null);
    expect([r.s.hype, r.s.panic]).toEqual([8 + 4 + 3, {}]);
    playKind(r, "last_to_leave", null);
    expect([r.s.dares, r.s.hype]).toEqual([1, 15 + T.pleaser]);
    const h = r.s.hype;
    playKind(r, "big_reveal", null);
    expect(r.s.hype).toBe(h - Math.floor(h / 2));
    expect(r.fright(3)).toBe(1 + 3 * Math.floor(h / 2));
  });

  it("promise 15, the rules' half: an aimed card finds a hider and its Loud alone does not", () => {
    const r = fakeRoom([{ ...MOTH, hides: true }, BIG]);
    playKind(r, "lights_out", null);
    expect(r.s.found).toEqual([]);
    playKind(r, "surprise", 1);
    expect(r.s.found).toEqual([1]);
    expect(r.said("found")).toEqual([{ ev: "found", n: 0, foe: 1 }]);
  });

  it("Never Seen Anything Like It counts Cornered, Spooked, Starstruck and a prize; Double Take doubles one thing's Fright", () => {
    const r = fakeRoom([{ ...BIG, fright: 10 }]);
    r.s.cornered["1"] = 1;
    playKind(r, "creepy_mask", 1);
    playKind(r, "selfie", 1);
    playKind(r, "prize", 1);
    expect([r.thing(1).star, r.thing(1).hesitating, r.s.prized]).toEqual([true, true, [1]]);
    const a = r.fright(1);
    playKind(r, "never_seen", 1);
    expect(r.fright(1)).toBe(a + 4 * 4 + 2);
    const b = r.fright(1);
    playKind(r, "double_take", 1);
    expect(r.fright(1)).toBe(2 * b + 2);
  });

  it("You Won a House! gives every loose thing a prize, and a thing with no move to lose is not marked", () => {
    const r = fakeRoom([BIG, BIG, at(MOTH)], { inside: [3] });
    r.thing(2).hesitating = true;
    playKind(r, "house", null);
    expect(r.s.prized).toEqual([1]);
  });
});

describe("fork left's arms (17, fork 5)", () => {
  it("as decided nothing happens to a half-frightened thing; Cornered once more under the second arm; a bite by its class under the third", () => {
    const specs = [{ ...GUARD, fright: 7 }, { ...MOTH, fright: 3 }];
    const plain = fakeRoom(specs);
    endOfTurn(plain.s, plain.port, "press", plain.ctx);
    expect([plain.s.cornered, plain.thing(1).count]).toEqual([{}, 0]);
    const corner = fakeRoom(specs, { ctx: ctxOf({ left: "cornered" }) });
    endOfTurn(corner.s, corner.port, "press", corner.ctx);
    expect(corner.s.cornered).toEqual({ "1": 1 });
    expect(corner.thing(1).cornered).toBe(corneredStacks(corner.port.things()[0] as ThingView, 1, corner.ctx));
    const bite = fakeRoom(specs, { ctx: ctxOf({ left: "bite" }) });
    endOfTurn(bite.s, bite.port, "press", bite.ctx);
    endOfTurn(bite.s, bite.port, "press", bite.ctx);
    expect([bite.thing(1).count, bite.thing(2).count]).toEqual([2 * T.bite.euclid, 0]);
  });

  it("panic off: Fright past the nerve is kept and pushes nothing", () => {
    const r = fakeRoom([at(MOTH, 5)], { inside: [1], ctx: ctxOf({ panic: "off" }) });
    expect([cagePush(r.s, r.port, r.ctx), r.fright(1)]).toEqual([4, 13]);
  });
});

describe("the state as a fight starts and as a turn starts", () => {
  it("an empty cage: no bars, no one in it, Hype as given, nothing down, the things the fight writes", () => {
    const s: CageState = emptyCage(3, 2);
    expect([s.bars, s.inCage, s.hype, s.written, s.powers, s.marks, s.cells]).toEqual([0, [], 2, 3, { scaffold: false, echo: 0, wild: 0, amp: false }, [], []]);
  });

  it("the turn's start puts the turn's counts back to none and empties the marks, and keeps the bars, Hype, the powers and the Spooked", () => {
    const r = fakeRoom([BIG], { s: { bars: 9, hype: 4, noise: 7, louder: true, megaphone: true, drawn: 3, bigPlayed: 2, marks: [{ kind: "burst", out: 1 }], spooked: [1] } });
    r.s.powers.echo = 25;
    const ctx: RuleCtx = r.ctx;
    turnStartRules(r.s, r.port, ctx, 5);
    expect([r.s.noise, r.s.louder, r.s.megaphone, r.s.drawn, r.s.bigPlayed, r.s.marks]).toEqual([0, false, false, 0, 0, []]);
    expect([r.s.bars, r.s.hype, r.s.powers.echo, r.s.spooked]).toEqual([9, 4, 25, [1]]);
  });
});

// Regressions (T4 r2 verifier, findings 10 and 11): corners of a card's words, and roundings, no earlier test read.
describe("corners the words leave to the rules", () => {
  it("Everybody Back In frightens only what is still loose: a thing already in the cage hears its own Loud and none of the echo", () => {
    const r = fakeRoom([at(MOTH), { ...GUARD, nerve: 16, fright: 15 }, BIG], { inside: [1] });
    r.s.powers.echo = 25;
    applyCardEv(r.s, r.port, "loud", 1, null, r.ctx);
    // The guard runs in on the Loud 1: a quarter of its 16 nerve lands on the wall alone.
    expect(r.s.inCage).toEqual([1, 2]);
    expect([r.fright(1), r.fright(2), r.fright(3)]).toEqual([MOTH.nerve + 1, 16, 1 + 4]);
  });

  it("A Hundred Days picks the hardest pusher with its panic: a moth 3 past its nerve (4 and 3) before a guard at its nerve (5)", () => {
    const r = fakeRoom([at(MOTH, 3), at(GUARD)], { inside: [1, 2] });
    expect(pickLock(r.s, r.port, r.ctx)).toBe(1);
    playKind(r, "hundred_days", null);
    expect(r.caged).toEqual([[1]]);
  });

  it("Peer Pressure frightens by half the push in the cage, a half rounded up as sim.py plays it: a push of 9 frightens 5", () => {
    const r = fakeRoom([at(MOTH), at(GUARD), BIG], { inside: [1, 2] });
    expect(cagePush(r.s, r.port, r.ctx)).toBe(9);
    playKind(r, "peer_pressure", 3);
    expect(r.fright(3)).toBe(5);
  });

  it("Double Take doubles a thing's Fright with its panic: a moth Megaphone took 2 past its nerve goes from 10 to 20, and its Loud 1", () => {
    const r = fakeRoom([MOTH], { s: { hype: 10, megaphone: true } });
    playKind(r, "double_take", 1);
    expect(r.fright(1)).toBe(2 * 10 + 1);
    expect(r.s.inCage).toEqual([1]);
  });

  it("Cornered rounds half again down, as sim.py cuts a hit to a whole: a Cornered 9 hits 13 after one burst and 18 after two", () => {
    const r = fakeRoom([at({ ...MOTH, hit: 9 })], { inside: [1] });
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect(r.hits(1)).toBe(13);
    r.thing(1).left = 0;
    r.s.inCage.push(1);
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect(r.hits(1)).toBe(18);
    expect(corneredStacks({ ...(r.port.things()[0] as ThingView), hit: 3 }, 1, r.ctx)).toBe(1);
  });
});
