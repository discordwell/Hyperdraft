// The cage's rules on a fake room (docs/yard/beast/mechanic/synthesis.md 2, 4, 5, 9 and 20.1 item 2; the T4 architect's
// unit "rules", round 2): promises 3, 4, 5, 6, 7, 8 and 17, the noise half of promise 2, the Hype half of promise 16,
// the rules' half of promises 9, 15 and 18, and promise 24's fixture as the owner met it (section 9). Each example is a
// function of the part it tests, so each deliberate break of 20.3 runs the same example on a planted copy (the real
// function with one defect wrapped round it) and is caught. LN249's four rules are built here and named.

import { describe, expect, it } from "vitest";
import { applyCardEv, breakBars, canHold, cagePush, corneredStacks, emptyCage, endOfTurn, holdPrice, loose, pickLock, pickRunners, short, turnStartRules } from "../mechanics/cage/rules.ts";
import type { CagePort, CageState, RuleCtx, ScalesCount, ThingView } from "../mechanics/types.ts";
import { ctxOf, fakeRoom, playFace, playKind, tuning } from "./helpers/fake-room.ts";
import type { TestFace } from "./helpers/fake-room.ts";
import { CAGE_POOL } from "../mechanics/cage/tuning.ts";
import { cageOpText } from "../mechanics/cage/words.ts";
import { KINDS, KIND_KEYS, cardDefOf } from "../mechanics/cage/cards.ts";
import { cageScales } from "../mechanics/cage/scales.ts";
import { game as pack } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { PROMISES } from "../bible/plan.ts";
import type { ApplyFn, Room, ThingSpec } from "./helpers/fake-room.ts";

const T = tuning();
const MOTH: ThingSpec = { enemy: "moth", nerve: 8, push: 4, cls: "safe", hit: 4 };
const GUARD: ThingSpec = { enemy: "guard", nerve: 14, push: 5, cls: "euclid", hit: 6 };
const COUNTING: ThingSpec = { enemy: "counting", nerve: 68, push: 23, cls: "keter", hit: 6, counts: 1 };
/** A thing too brave to run in during a test that reads Fright. */
const BIG: ThingSpec = { enemy: "wall", nerve: 500, push: 1, cls: "keter", hit: 5 };

/**
 * The probe's faces the rules tests play (A3 r1): the words of the cards they were written on, kept here as test data so
 * a rule's test holds while the pool's parts rewrite the pack's cards (each card is its part's to test).
 */
const F = {
  surprise: { aimed: true, ops: [["scare", 5]], loud: 1 },
  putUpBars: { ops: [["bars", 6]], loud: 0 },
  hello: { ops: [["scareLoose", 2]], loud: 2 },
  foundYou: { aimed: true, ops: [["scare", 9]], loud: 2 },
  jumpScare: { aimed: true, ops: [["scare", 12]], loud: 3 },
  lightsOut: { loud: 5 },
  hundredDays: { usedUp: true, ops: [["lockOne", 0]], loud: 0 },
  slam: { ops: [["shutNow", 0]], loud: 3 },
  // 2026-12-22: quiet, so what runs in keeps no panic; its better face runs in two.
  lastOne: { ops: [["runNow", 0]], loud: 0 },
  lastTwo: { ops: [["runNow", 2]], loud: 0 },
  prize: { aimed: true, usedUp: true, ops: [["prize", 0]], loud: 1 },
  wallOfSound: { ops: [["bars", 6], ["barsByNoise", 3]], loud: 0 },
  encore: { ops: [["draw", 1]], loud: 3 },
  turnItUp: { ops: [["hype", 3], ["drawByHype", 4]], loud: 1 },
  previouslyOn: { aimed: true, ops: [["scare", 4], ["scareByDrawn", 3]], loud: 0 },
  creepyMask: { aimed: true, ops: [["scare", 4], ["spook", 0]], loud: 1 },
  selfie: { aimed: true, ops: [["scare", 4], ["star", 0]], loud: 0 },
  neverSeen: { aimed: true, ops: [["scareByStatuses", 4]], loud: 1 },
  doubleTake: { aimed: true, ops: [["doubleFright", 0]], loud: 1 },
  rattle: { ops: [["bars", 4], ["loudByBarsPast", 1]], loud: 0 },
  behind: { aimed: true, ops: [["scare", 4], ["scareByBars", 10]], loud: 0 },
  bigReveal: { ops: [["reveal", 3]], loud: 0 },
  coolDown: { ops: [["cooldown", 3]], loud: 0 },
  unboxing: { aimed: true, ops: [["scare", 6], ["scareByHype", 3]], loud: 1 },
  crowdBarrier: { ops: [["bars", 6], ["barsByHype", 2]], loud: 1 },
  airHorn: { ops: [["scareLoose", 3], ["scareByNoise", 4]], loud: 0 },
} as const satisfies Readonly<Record<string, TestFace>>;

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
  playFace(r, F.foundYou, 1, apply);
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
  playFace(r, F.surprise, 2, apply);
  expect(r.s.inCage).toEqual([1]);
  expect(r.said("ran")).toEqual([{ ev: "ran", n: 1, foe: 1 }]);
  expect(loose(r.s, r.port).map((th) => th.uid)).toEqual([2]);
  // A Surprise! aimed at it does not reach it: only the card's noise lands, as panic.
  const before = r.fright(1);
  playFace(r, F.surprise, 1, apply);
  expect(r.fright(1)).toBe(before + 1);
}

/** Promise 4: panic is push in the cage; Duck halves it, and a calm he finds takes it all. A moth of nerve 8 and push 4. */
function promise4(apply: ApplyFn): void {
  const r = fakeRoom([at(MOTH)], { inside: [1], s: { bars: 4 } });
  // At Fright 8 it is held by 4 bars.
  expect(short(r.s, r.port, r.ctx)).toBe(0);
  // Noise reaches it in the cage: a Loud 3 card takes it to 11, 3 short on 4 bars.
  apply(r.s, r.port, "loud", 3, null, r.ctx);
  expect(r.fright(1)).toBe(11);
  expect(cagePush(r.s, r.port, r.ctx)).toBe(7);
  expect(short(r.s, r.port, r.ctx)).toBe(3);
  // Duck: Block 5, and half of 3 stays, rounded down: one short.
  playKind(r, "duck", null, apply);
  expect(r.fright(1)).toBe(9);
  expect(short(r.s, r.port, r.ctx)).toBe(1);
  expect(r.hero.block).toBe(5);
  // A found calm takes the rest: held by 4 again.
  apply(r.s, r.port, "calm", 0, null, r.ctx);
  expect(r.fright(1)).toBe(8);
  expect(r.s.panic).toEqual({});
  expect(short(r.s, r.port, r.ctx)).toBe(0);
}

/** Promise 5: the bars cover the push, so the door shuts on everything in the cage as one cell that takes every bar; an empty cage keeps its bars. */
function promise5(end: EndFn): void {
  const r = fakeRoom([at(MOTH), at(GUARD), MOTH], { inside: [1, 2], s: { bars: 20 }, row: 4 });
  const res = end(r.s, r.port, "press", r.ctx);
  expect(res.shut).toEqual([1, 2]);
  expect(res.mark).toMatchObject({ kind: "door", heads: 2, held: false, mid: false, spare: 11 });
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
  expect(res.mark).toMatchObject({ kind: "door", heads: 1, held: true, mid: false });
  expect(r.caged).toEqual([[1]]);
  // At the price's health the burst alone is on the menu, and `hold` bursts.
  const p = fakeRoom([at(MOTH, 3)], { inside: [1], s: { bars: 6 }, block: 10, health: T.doorPrice });
  expect(hold(p.s, p.port, p.ctx)).toBe(false);
  const pr = end(p.s, p.port, "hold", p.ctx);
  expect(pr.out).toEqual([1]);
  expect(p.hero.health).toBe(T.doorPrice);
}

/**
 * Promise 7: a burst lets everything out at half its nerve with no panic, Cornered once more; nothing it lets out runs back
 * in unfrightened. A4 r3 (LN704, LN717): the bars stay up for what got out to break with its hits, a bar a point.
 */
function promise7(end: EndFn, apply: ApplyFn): void {
  const r = fakeRoom([at(MOTH, 5), at(GUARD, 2)], { inside: [1, 2], s: { bars: 3 } });
  const res = end(r.s, r.port, "press", r.ctx);
  expect(res.mark).toEqual({ kind: "burst", out: 2 });
  expect(res.out).toEqual([1, 2]);
  expect([r.s.bars, r.s.breaking]).toEqual([3, [1, 2]]);
  // The moth's hit of 4 breaks the 3 bars and 1 of it gets through; the guard's 6 meets none and passes whole.
  expect([breakBars(r.s, r.port, 1, 4), breakBars(r.s, r.port, 2, 6), r.s.bars]).toEqual([1, 6, 0]);
  expect(r.said("breaks")).toEqual([{ ev: "breaks", n: 3, foe: 1 }]);
  delete r.s.breaking;
  expect(r.s.inCage).toEqual([]);
  expect([r.fright(1), r.fright(2)]).toEqual([4, 7]);
  expect(r.s.panic).toEqual({});
  expect(r.s.cornered).toEqual({ "1": 1, "2": 1 });
  expect([r.thing(1).cornered, r.thing(2).cornered]).toEqual([2, 3]);
  expect(r.said("burst")).toEqual([{ ev: "burst", n: 2 }]);
  // An end of turn with no card played changes nothing in the cage, and a quiet card sends no one back in.
  expect(end(r.s, r.port, "press", r.ctx)).toEqual({ mark: null, shut: [], out: [], paid: 0 });
  playFace(r, F.putUpBars, null, apply);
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
 * Promise 17 (A3 r1, the fixer's F2: "A converter spends what it reads, and a route's reader has a floor"): the probe's
 * converters spend what they read; then every route card of the pack by its role (types.ts `RouteRole`). Each reader,
 * played at no count, does something past its Loud: its floor, in its own coin. Each converter, played at a count it
 * reads, spends it. A converter of a family's own count (Starstruck, Creeped Out) is read by its part's test.
 */
function promise17(apply: ApplyFn): void {
  // Rattle the Bars and Behind the Bars read the bars and spend none (2026-12-22): Rattle's price is its noise in the cage.
  const rattle = fakeRoom([BIG, BIG, at(MOTH)], { inside: [3], s: { bars: 20 } });
  playFace(rattle, F.rattle, null, apply);
  expect([rattle.fright(1), rattle.fright(2), rattle.s.bars, rattle.s.panic]).toEqual([14, 14, 24, { 3: 14 }]);
  const behind = fakeRoom([BIG], { s: { bars: 20 } });
  playFace(behind, F.behind, 1, apply);
  expect([behind.fright(1), behind.s.bars]).toEqual([14, 20]);
  const reveal = fakeRoom([BIG], { s: { hype: 6 } });
  playFace(reveal, F.bigReveal, null, apply);
  expect([reveal.s.hype, reveal.fright(1)]).toEqual([0, 18]);
  const cool = fakeRoom([BIG], { s: { hype: 6 } });
  playFace(cool, F.coolDown, null, apply);
  expect([cool.s.hype, cool.hero.block]).toEqual([0, 18]);
  // At Hype 0 The Unboxing frightens 6 (and its Loud 1), and Crowd Barrier puts up 6 bars.
  const unbox = fakeRoom([BIG, BIG]);
  playFace(unbox, F.unboxing, 1, apply);
  expect([unbox.fright(1), unbox.fright(2)]).toEqual([6 + 1, 1]);
  const barrier = fakeRoom([BIG]);
  playFace(barrier, F.crowdBarrier, null, apply);
  expect(barrier.s.bars).toBe(6);
  // Air Horn after four Surprise! and the kept Hello, Everybody! reads no big noise: its act is 3 on every loose thing
  // (T5 r9, looker-rules finding 2: the kept card is under the big line). After Lights Out, 23.
  const horn = fakeRoom([BIG, BIG]);
  for (let i = 0; i < 4; i++) playFace(horn, F.surprise, 1, apply);
  playFace(horn, F.hello, null, apply);
  expect(horn.s.noise).toBe(0);
  const a = horn.fright(2);
  playFace(horn, F.airHorn, null, apply);
  expect(horn.fright(2) - a).toBe(3);
  turnStartRules(horn.s, horn.port, horn.ctx, 2);
  playFace(horn, F.lightsOut, null, apply);
  expect(horn.s.noise).toBe(5);
  const b = horn.fright(2);
  playFace(horn, F.airHorn, null, apply);
  expect(horn.fright(2) - b).toBe(23);

  // Every route card of the pack, by its role.
  const roleOf = (k: KindKey): string | undefined => (KINDS[k] as { readonly role?: string }).role;
  const tried = (k: KindKey, f: () => number | boolean): number | boolean | string => {
    try {
      return f();
    } catch (e) {
      return e instanceof Error ? e.message : String(e);
    }
  };
  // A reader at no count: two loose things far from their nerve, an empty cage, no bars, Hype, Block or noise. What it did
  // past its Loud: Fright, bars, Block, Hype, cards drawn, or a mark a family keeps.
  const floor = (k: KindKey): number => {
    const r = fakeRoom([BIG, BIG]);
    const fam = JSON.stringify(r.s.fam ?? {});
    const before = r.fright(1) + r.fright(2);
    playKind(r, k, 1, apply);
    const loud = (KINDS[k] as { readonly base: { readonly loud: number } }).base.loud;
    const marks = r.s.spooked.length + r.thing(1).stars + r.thing(2).stars + (JSON.stringify(r.s.fam ?? {}) === fam ? 0 : 1);
    return r.fright(1) + r.fright(2) - before - 2 * loud + r.s.bars + r.hero.block + r.s.hype + r.hero.hand + marks;
  };
  const readers = KIND_KEYS.filter((k) => roleOf(k) === "reader");
  expect(readers.flatMap((k) => {
    const did = tried(k, () => floor(k));
    return typeof did === "number" && did > 0 ? [] : [`${k}: ${String(did)}`];
  })).toEqual([]);
  // A converter at a count it reads (20 bars, Hype 6, Block 10, a thing in the cage 3 past its nerve): that count falls.
  const counts: Partial<Readonly<Record<ScalesCount, (r: Room) => number>>> = {
    "your bars": (r) => r.s.bars,
    "your Hype": (r) => r.s.hype,
    "panic in the cage": (r) => Object.values(r.s.panic).reduce((x, y) => x + y, 0),
    "your Block": (r) => r.hero.block,
  };
  const spends = (k: KindKey): boolean => {
    const read = cageScales(pack, cardDefOf(k)).map((c) => counts[c]).find((f) => f !== undefined);
    if (read === undefined) return true;
    const r = fakeRoom([BIG, BIG, at(MOTH, 3)], { inside: [3], s: { bars: 20, hype: 6 }, block: 10 });
    const before = read(r);
    playKind(r, k, 1, apply);
    if ((KINDS[k] as { readonly power?: true }).power === true) turnStartRules(r.s, r.port, r.ctx, 2);
    return read(r) < before;
  };
  const converters = KIND_KEYS.filter((k) => roleOf(k) === "converter");
  expect(converters.flatMap((k) => {
    const did = tried(k, () => spends(k));
    return did === true ? [] : [`${k}: ${String(did)}`];
  })).toEqual([]);
  expect(PROMISES[16]).toMatch(/^A converter spends what it reads, and a route's reader has a floor/);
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
  // After the burst the moth stands at 4 of 8. A4 r3 (LN704): the 4 bars stay up until its hit of 4 breaks them all, and
  // none of it reaches him; so the bars stand at none, as the owner met it.
  expect([r.fright(1), r.s.bars]).toEqual([4, 4]);
  expect([breakBars(r.s, r.port, 1, 4), r.s.bars]).toEqual([0, 0]);
  // The next turn's Put Up Bars and one Surprise! cage it.
  start(r.s, r.port, r.ctx, 2);
  playFace(r, F.putUpBars, null, apply);
  playFace(r, F.surprise, 1, apply);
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
    playFace(r, F.putUpBars, null, apply);
    playFace(r, F.surprise, r.board[0]?.uid ?? null, apply);
    playFace(r, F.hello, null, apply);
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
  playFace(r, F.prize, 1, apply);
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
  it("promise 4: panic is push in the cage, Duck halves it, and a found calm takes it all", () => promise4(applyCardEv));
  it("promise 5: covered bars shut the door on one cell that takes every bar; an empty cage keeps them", () => promise5(endOfTurn));
  it("promise 6: a held door costs health past Block, and is not offered when it would end the run", () => promise6(canHold, endOfTurn));
  it("promise 7: a burst lets everything out at half its nerve, Cornered, with nothing back in, and leaves the bars for what got out to break", () => promise7(endOfTurn, applyCardEv));
  it("promise 8: Cornered stacks half again of the shown hit for each time it got out, sized from each new intent", () => promise8(endOfTurn, turnStartRules));
  it("promise 17: a converter spends what it reads, and a route's reader has a floor", () => promise17(applyCardEv));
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
/** The Big Reveal that keeps the Hype it spent. */
const revealKeeps: ApplyFn = (s, port, ev, n, target, ctx) => {
  const hype = s.hype;
  applyCardEv(s, port, ev, n, target, ctx);
  if (ev === "reveal") s.hype = hype;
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
  it("break: The Big Reveal that keeps the Hype, caught by promise 17", () => caught(() => promise17(revealKeeps)));
  it("break: a boss whose count waits while he holds a prize, caught by promise 9", () => caught(() => promise9count(countWaits, applyCardEv)));
});

// ---- LN249: the four rules the document did not say ----------------------------------------------------------------

describe("LN249's rules", () => {
  it("promise 18: A Hundred Days shuts the hardest pusher in a cell of its own whatever the bars, and leaves the bars standing", () => {
    const keter: ThingSpec = { enemy: "monitor", nerve: 34, push: 13, cls: "keter", hit: 11 };
    for (const bars of [0, 10]) {
      const r = fakeRoom([at(MOTH, 2), at(keter)], { inside: [1, 2], s: { bars }, row: 3 });
      expect(pickLock(r.s, r.port, r.ctx)).toBe(2);
      playFace(r, F.hundredDays, null);
      expect(r.caged).toEqual([[2]]);
      expect(r.s.cells).toEqual([{ heads: 1, kinds: ["monitor"], classes: ["keter"], row: 3, hundred: true }]);
      expect(r.s.inCage).toEqual([1]);
      expect(r.s.bars).toBe(bars);
      expect(r.s.marks).toMatchObject([{ kind: "door", heads: 1, held: false, mid: true }]);
      expect(r.said("locked")).toEqual([{ ev: "locked", n: 100, foe: 2 }]);
    }
    // The first in wins a tie; with the cage empty it does nothing.
    const tie = fakeRoom([at(MOTH), at(MOTH)], { inside: [2, 1] });
    expect(pickLock(tie.s, tie.port, tie.ctx)).toBe(2);
    const empty = fakeRoom([MOTH]);
    expect(pickLock(empty.s, empty.port, empty.ctx)).toBe(null);
    playFace(empty, F.hundredDays, null);
    expect([empty.caged, empty.s.marks, empty.s.cells]).toEqual([[], [], []]);
  });

  it("Slam the Door shuts in the middle of the turn when the bars hold; on an empty cage or short bars it shuts nothing, marks nothing, and only its noise lands", () => {
    const r = fakeRoom([at(MOTH), at(MOTH), BIG], { inside: [1, 2], s: { bars: 8 } });
    playFace(r, F.slam, null);
    expect(r.caged).toEqual([[1, 2]]);
    expect(r.s.marks).toMatchObject([{ kind: "door", heads: 2, held: false, mid: true, spare: 0 }]);
    expect([r.s.bars, r.s.inCage]).toEqual([0, []]);
    // Its noise lands after the door, on what is left.
    expect(r.fright(3)).toBe(3);
    for (const room of [fakeRoom([BIG], { s: { bars: 8 } }), fakeRoom([at(MOTH, 1), BIG], { inside: [1], s: { bars: 4 } })]) {
      const bars = room.s.bars;
      const big = room.board.length;
      playFace(room, F.slam, null);
      expect([room.caged, room.s.marks, room.s.cells, room.s.bars]).toEqual([[], [], [], bars]);
      expect(room.fright(big)).toBe(3);
    }
  });

  it("promise 18: Last One In is the module's pick, the loose thing of most nerve at half its nerve or more, and names no thing", () => {
    // A moth at half its nerve and the boss under half: the moth runs in.
    const r = fakeRoom([{ ...COUNTING, fright: 20 }, { ...MOTH, fright: 4 }]);
    expect(pickRunners(r.s, r.port)).toEqual([2]);
    playFace(r, F.lastOne, null);
    expect(r.s.inCage).toEqual([2]);
    expect(r.fright(2)).toBe(8);
    // Of two at half or more, the one with the most nerve; the first on the board on a tie.
    const two = fakeRoom([{ ...MOTH, fright: 4 }, { ...GUARD, fright: 7 }, { ...GUARD, fright: 9 }]);
    expect(pickRunners(two.s, two.port)).toEqual([2]);
    // The better face takes the two of most nerve, each to exactly its nerve; the third stays.
    expect(pickRunners(two.s, two.port, 2)).toEqual([2, 3]);
    playFace(two, F.lastTwo, null);
    expect([two.s.inCage, two.fright(2), two.fright(3), two.fright(1), two.s.panic]).toEqual([[2, 3], GUARD.nerve, GUARD.nerve, 4, {}]);
    // None fits: no one runs.
    const none = fakeRoom([{ ...MOTH, fright: 3 }]);
    expect(pickRunners(none.s, none.port)).toEqual([]);
    playFace(none, F.lastOne, null);
    expect([none.s.inCage, none.fright(1)]).toEqual([[], 3]);
  });

  it("the cage writes the Counting Man's count at the turn's start, for a move made or lost", () => promise9count(turnStartRules, applyCardEv));
});

describe("LN248: a door is marked before the chassis cages anyone", () => {
  // The cage's state as the chassis's `cage` is called is what the dare's `run.close` reads if that call closes the fight.
  it("Slam the Door that takes the room's last things, A Hundred Days, and the turn's own door each mark first", () => {
    const slam = fakeRoom([at(MOTH), at(MOTH)], { inside: [1, 2], s: { bars: 8 } });
    playFace(slam, F.slam, null);
    expect([slam.caged, slam.atCage]).toEqual([[[1, 2]], [{ marks: 1, cells: 1, inCage: [] }]]);
    const lock = fakeRoom([at(MOTH), at(GUARD)], { inside: [1, 2] });
    playFace(lock, F.hundredDays, null);
    expect([lock.caged, lock.atCage]).toEqual([[[2]], [{ marks: 1, cells: 1, inCage: [1] }]]);
    // Two doors in one turn, in order: the slam's, then the turn's own on what ran in after it.
    const two = fakeRoom([at(MOTH), at(MOTH), { ...MOTH, fright: 7 }], { inside: [1, 2], s: { bars: 8 } });
    playFace(two, F.slam, null);
    expect(two.s.inCage).toEqual([3]);
    two.s.bars = 10;
    endOfTurn(two.s, two.port, "press", two.ctx);
    expect([two.caged, two.atCage.map((x) => x.marks)]).toEqual([[[1, 2], [3]], [1, 2]]);
    expect(two.s.marks).toMatchObject([{ kind: "door", heads: 2, held: false, mid: true, spare: 0 }, { kind: "door", heads: 1, held: false, mid: false, spare: 4 }]);
  });
});

// ---- the rest of the rules, word by word ---------------------------------------------------------------------------

describe("the noise (2.3, 3.1, 8.2)", () => {
  it("a Spooked thing hears every Loud number once more for each Spooked on it (B7), in the cage too", () => {
    const r = fakeRoom([BIG, at(MOTH)], { inside: [2] });
    const MASK = { aimed: true, ops: [["scare", 4], ["spook", 0]], loud: 1 } as const;
    playFace(r, MASK, 1);
    expect(r.s.spooked).toEqual([1]);
    expect(r.fright(1)).toBe(4 + 2);
    r.s.spooked.push(2);
    applyCardEv(r.s, r.port, "loud", 3, null, r.ctx);
    expect([r.fright(1), r.fright(2)]).toEqual([6 + 6, 8 + 1 + 6]);
    // A second Spooked on the first: a Loud 3 lands three times on it.
    playFace(r, MASK, 1);
    const before = r.fright(1);
    applyCardEv(r.s, r.port, "loud", 3, null, r.ctx);
    expect([r.s.spooked.filter((u) => u === 1).length, r.fright(1) - before]).toEqual([2, 9]);
  });

  it("Louder! counts every Loud number once more the rest of the turn, its own among them, each copy once more again (B3), and the turn's start ends it", () => {
    const r = fakeRoom([BIG]);
    applyCardEv(r.s, r.port, "louder", 1, null, r.ctx);
    applyCardEv(r.s, r.port, "loud", 1, null, r.ctx);
    expect(r.fright(1)).toBe(2);
    applyCardEv(r.s, r.port, "loud", 5, null, r.ctx);
    expect(r.fright(1)).toBe(2 + 10);
    applyCardEv(r.s, r.port, "louder", 1, null, r.ctx);
    applyCardEv(r.s, r.port, "loud", 5, null, r.ctx);
    expect([r.s.louder, r.fright(1)]).toEqual([2, 12 + 15]);
    turnStartRules(r.s, r.port, r.ctx, 2);
    applyCardEv(r.s, r.port, "loud", 5, null, r.ctx);
    expect([r.s.louder, r.fright(1)]).toEqual([0, 27 + 5]);
  });

  // TT-0.1 (A3 r1, a built defect): "this turn, every Loud number counts twice" read as though it doubled what landed
  // before it. Its words now say "for the rest of this turn", and a card before it keeps what it landed: an Encore (Loud
  // 3) then Louder! leaves the big noise at 3.
  it("TT-0.1: Louder! after a big card leaves its noise as it landed, as its words say", () => {
    const r = fakeRoom([BIG]);
    playFace(r, { loud: 3 });
    applyCardEv(r.s, r.port, "louder", 1, null, r.ctx);
    expect(r.s.noise).toBe(3);
    expect(cageOpText("louder", 1, () => "")).toBe("for the rest of this turn, every Loud number counts once more");
  });

  it("the big noise adds the Loud of cards of 3 or more as it landed; Make Some Noise! adds a landing to only those for each copy (B2); the turn's start empties it", () => {
    const r = fakeRoom([BIG]);
    applyCardEv(r.s, r.port, "amp", 0, null, r.ctx);
    expect(r.s.powers.amp).toBe(1);
    playFace(r, { aimed: true, ops: [["scare", 5]], loud: 1 }, 1);
    playFace(r, { aimed: true, ops: [["scare", 12]], loud: 3 }, 1);
    expect(r.s.noise).toBe(6);
    expect(r.fright(1)).toBe(5 + 1 + (12 + 6));
    // B2: a second copy, and a Loud 3 lands three times.
    applyCardEv(r.s, r.port, "amp", 0, null, r.ctx);
    const before = r.fright(1);
    playFace(r, { loud: 3 });
    expect([r.fright(1) - before, r.s.noise]).toEqual([9, 15]);
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect(r.s.noise).toBe(0);
    expect(r.s.powers.amp).toBe(2);
  });

  it("Wall of Sound reads the big noise: 6 and 3 for each point", () => {
    const r = fakeRoom([BIG]);
    playFace(r, F.lightsOut, null);
    playFace(r, F.wallOfSound, null);
    expect(r.s.bars).toBe(6 + 3 * 5);
  });

  it("The Bullhorn lifts every card of Loud 3 or more as printed and a card aimed after one (B14); Indoor Voice makes a card of Loud 1 quiet; Earplugs keep it out of the cage; Party Popper draws on every card of Loud 3 or more (B8)", () => {
    const SURPRISE = { aimed: true, ops: [["scare", 5]], loud: 1 } as const;
    const BIG_CARD = { aimed: true, ops: [["scare", 12]], loud: 3 } as const;
    // The starter's Surprise! before a big card is never lifted; every big card is; a Surprise! after one is Loud 1 more.
    const horn = fakeRoom([BIG], { ctx: ctxOf({}, ["bullhorn"]) });
    playFace(horn, { loud: 0, ops: [["bars", 6]] });
    playFace(horn, SURPRISE, 1);
    expect(horn.fright(1)).toBe(5 + 1);
    playFace(horn, BIG_CARD, 1);
    playFace(horn, BIG_CARD, 1);
    // The second big card is aimed after the first, so it takes both lifts, as the trophy's two sentences say.
    const bigs = 2 * (12 + 3 + T.bullhorn) + CAGE_POOL.bullhornAimed;
    expect(horn.fright(1)).toBe(6 + bigs);
    playFace(horn, SURPRISE, 1);
    expect(horn.fright(1)).toBe(6 + bigs + 5 + 1 + CAGE_POOL.bullhornAimed);
    // A quiet card he does not aim is not lifted after a big card.
    const quiet = horn.fright(1);
    playFace(horn, { loud: 0, ops: [["bars", 6]] });
    expect(horn.fright(1)).toBe(quiet);
    // The next turn starts with no big card played: the Surprise! is Loud 1 again.
    turnStartRules(horn.s, horn.port, horn.ctx, 2);
    const next = horn.fright(1);
    playFace(horn, SURPRISE, 1);
    expect(horn.fright(1) - next).toBe(5 + 1);
    // Indoor Voice: a card that is Loud 1 as it lands makes no noise; under The Bullhorn, a Surprise! after a big card is
    // Loud 2, so it lands.
    const indoor = fakeRoom([BIG], { ctx: ctxOf({}, ["indoor", "bullhorn"]) });
    playFace(indoor, SURPRISE, 1);
    expect([indoor.fright(1), indoor.s.bigPlayed]).toEqual([5, 0]);
    playFace(indoor, BIG_CARD, 1);
    playFace(indoor, SURPRISE, 1);
    expect(indoor.fright(1)).toBe(5 + 12 + 3 + T.bullhorn + 5 + 1 + CAGE_POOL.bullhornAimed);
    const plugs = fakeRoom([BIG, at(MOTH)], { inside: [2], ctx: ctxOf({}, ["earplugs"]) });
    playFace(plugs, { ops: [["scareLoose", 2]], loud: 2 });
    expect([plugs.fright(1), plugs.fright(2)]).toEqual([2 + 2, 8]);
    // T5 r8 (LN139, LN297): the starter's own Surprise! draws nothing. B8: every card of Loud 3 or more draws, not only
    // the first of the turn.
    const popper = fakeRoom([BIG], { ctx: ctxOf({}, ["popper"]) });
    playFace(popper, SURPRISE, 1);
    playFace(popper, SURPRISE, 1);
    playFace(popper, { ops: [["scareLoose", 2]], loud: 2 });
    expect(popper.hero.hand).toBe(0);
    playFace(popper, BIG_CARD, 1);
    playFace(popper, BIG_CARD, 1);
    playFace(popper, { loud: 5 });
    // What a trophy draws counts too: Previously On reads every card drawn after his five (the cards round, 2026-12-22).
    expect([popper.hero.hand, popper.s.drawn]).toEqual([3, 3]);
  });
});

describe("the run-in (2.4)", () => {
  it("Everybody Back In: each thing that runs in frightens every loose thing a share of its own nerve, until no one else runs", () => {
    const r = fakeRoom([{ ...GUARD, nerve: 16, fright: 15 }, { ...MOTH, fright: 4 }, { ...MOTH, fright: 0 }]);
    applyCardEv(r.s, r.port, "echo", 25, null, r.ctx);
    applyCardEv(r.s, r.port, "loud", 1, null, r.ctx);
    // The guard runs in (15 + 1): 4 on each moth. The first moth reaches 8+1 and runs: 2 more on the last.
    expect(r.s.powers.echo).toBe(25);
    expect(r.s.inCage).toEqual([1, 2]);
    expect(r.fright(3)).toBe(1 + 4 + 2);
  });

  // B12 (A3 r1): Everybody Back In's echo of 33 is a third, said and computed as one: a runner of nerve 30 frightens 10,
  // where 33 in a hundred would be 9.
  it("B12: an echo of 33 is exactly a third of the runner's nerve, as its words say", () => {
    const r = fakeRoom([{ ...GUARD, nerve: 30, fright: 29 }, BIG]);
    applyCardEv(r.s, r.port, "echo", 33, null, r.ctx);
    applyCardEv(r.s, r.port, "loud", 1, null, r.ctx);
    expect([r.s.inCage, r.fright(2)]).toEqual([[1], 1 + 10]);
    expect(cageOpText("echo", 33, () => "33")).toBe("this fight, what runs in frightens every loose thing by a third of its own nerve");
  });

  it("Fright past the nerve is panic, kept by the cage while the chassis's nerve stops at 0", () => {
    const r = fakeRoom([MOTH]);
    playFace(r, F.jumpScare, 1);
    expect([r.thing(1).left, r.s.panic["1"], r.fright(1)]).toEqual([0, 7, 15]);
    expect(r.said("panicked")).toEqual([{ ev: "panicked", n: 4, foe: 1 }, { ev: "panicked", n: 3, foe: 1 }]);
  });
});

describe("doors, bars and trophies (2.5, 2.6, 8.4)", () => {
  it("Scaffolding and the cell-bars fork's second arm take only the bars a cell needs; each Scaffolding past the first puts up its bars at such a door (B5); The Old Padlock leaves half the surplus at every door", () => {
    const scaffold = fakeRoom([at(MOTH)], { inside: [1], s: { bars: 10 } });
    applyCardEv(scaffold.s, scaffold.port, "scaffold", 0, null, scaffold.ctx);
    endOfTurn(scaffold.s, scaffold.port, "press", scaffold.ctx);
    expect(scaffold.s.bars).toBe(6);
    const two = fakeRoom([at(MOTH)], { inside: [1], s: { bars: 10 } });
    applyCardEv(two.s, two.port, "scaffold", 0, null, two.ctx);
    applyCardEv(two.s, two.port, "scaffold", 0, null, two.ctx);
    endOfTurn(two.s, two.port, "press", two.ctx);
    expect([two.s.powers.scaffold, two.s.bars]).toEqual([2, 6 + CAGE_POOL.scaffoldBars]);
    const needed = fakeRoom([at(MOTH)], { inside: [1], s: { bars: 10 }, ctx: ctxOf({ cellBars: "needed" }) });
    endOfTurn(needed.s, needed.port, "press", needed.ctx);
    expect(needed.s.bars).toBe(6);
    // The Old Padlock: 10 bars on a push of 4 leave half of the 6 spare; the next door, on 3 against a push of 4 with no
    // spare, takes them all.
    const pad = fakeRoom([at(MOTH), MOTH], { inside: [1], s: { bars: 10 }, ctx: ctxOf({}, ["padlock"]) });
    endOfTurn(pad.s, pad.port, "press", pad.ctx);
    expect(pad.s.bars).toBe(3);
    pad.thing(2).left = 0;
    pad.s.inCage.push(2);
    pad.s.bars = 9;
    endOfTurn(pad.s, pad.port, "press", pad.ctx);
    expect(pad.s.bars).toBe(2);
  });

  it("Spare Key's door costs its price a bar; the door-price fork's third arm offers no held door", () => {
    const key = fakeRoom([at(MOTH, 3)], { inside: [1], s: { bars: 4 }, ctx: ctxOf({}, ["spare_key"]) });
    expect(holdPrice(key.s, key.port, key.ctx)).toBe(3 * T.spareKey);
    const none = fakeRoom([at(MOTH, 3)], { inside: [1], s: { bars: 4 }, ctx: ctxOf({ door: "none" }) });
    expect(canHold(none.s, none.port, none.ctx)).toBe(false);
    expect(endOfTurn(none.s, none.port, "hold", none.ctx).out).toEqual([1]);
  });

  it("The Padded Cage lets every burst out at three quarters of the nerve, Cornered once more each time (the fixer's F10)", () => {
    const r = fakeRoom([at(MOTH, 2)], { inside: [1], ctx: ctxOf({}, ["padded"]) });
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect([r.fright(1), r.s.cornered]).toEqual([Math.floor((MOTH.nerve * CAGE_POOL.paddedBps) / 10000), { "1": 1 }]);
    r.thing(1).left = 0;
    r.s.inCage.push(1);
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect([r.fright(1), r.s.cornered]).toEqual([6, { "1": 2 }]);
  });

  // T5 r6: the Chalk landed at the door, so a door at the turn's end raised Fright by the turn, which Fright's sentence
  // does not say (content.counts-explained), and a loose thing it took past its nerve stayed loose through the things' turn.
  it("Ring Light and The Crowd Goes Wild pay Hype at a door; a door of two or more readies The Stick of Chalk for each head past the first (the fixer's F1), whose Fright lands with the next card; no turn's end raises Fright", () => {
    const r = fakeRoom([at(MOTH), at(MOTH), at(MOTH), { ...MOTH, fright: 3 }], { inside: [1, 2, 3], s: { bars: 12 }, ctx: ctxOf({}, ["ring_light", "chalk"]) });
    applyCardEv(r.s, r.port, "wild", 1, null, r.ctx);
    endOfTurn(r.s, r.port, "press", r.ctx);
    expect(r.s.hype).toBe(T.ringLight + 3);
    // Three heads: two past the first.
    expect([r.fright(4), r.s.panic, r.s.chalk]).toEqual([3, {}, { ready: 2 * T.chalk, pending: 0 }]);
    expect(r.s.inCage).toEqual([]);
    // His next card, a quiet one, lands it, and a thing it brings to its nerve runs in after the card.
    playFace(r, { ops: [["bars", 6]], loud: 0 });
    expect([r.fright(4), r.s.chalk, r.s.inCage]).toEqual([3 + 2 * T.chalk, { ready: 0, pending: 0 }, 3 + 2 * T.chalk >= MOTH.nerve ? [4] : []]);
    // A door of one: Ring Light pays, and the chalk stays in his pocket.
    const one = fakeRoom([at(MOTH), BIG], { inside: [1], s: { bars: 8 }, ctx: ctxOf({}, ["ring_light", "chalk"]) });
    endOfTurn(one.s, one.port, "press", one.ctx);
    expect([one.s.hype, one.fright(2), one.s.chalk]).toEqual([T.ringLight, 0, { ready: 0, pending: 0 }]);
  });

  it("the words that read the cage: heads, classes, the push, the bars", () => {
    const r = fakeRoom([at(MOTH), at(GUARD, 1), BIG], { inside: [1, 2], s: { bars: 16 } });
    applyCardEv(r.s, r.port, "drawByHeads", 1, null, r.ctx);
    expect(r.hero.hand).toBe(2);
    applyCardEv(r.s, r.port, "barsByClasses", 5, null, r.ctx);
    expect(r.s.bars).toBe(16 + 10);
    applyCardEv(r.s, r.port, "barsByPush", 100, null, r.ctx);
    expect(r.s.bars).toBe(26 + 10);
    applyCardEv(r.s, r.port, "scareByPush", 50, 3, r.ctx);
    expect(r.fright(3)).toBe(5);
    applyCardEv(r.s, r.port, "double", 0, null, r.ctx);
    expect(r.s.bars).toBe(72);
    expect(r.s.drawn).toBe(2);
  });

  it("Previously On frightens 3 more for each card drawn after the five this turn", () => {
    const r = fakeRoom([BIG]);
    playFace(r, F.encore, null);
    // Turn It Up draws a card for every 4 Hype, its own 3 counted (T5 r8, LN250): at 1 Hype before it, one card.
    r.s.hype = 1;
    playFace(r, F.turnItUp, null);
    const was = r.fright(1);
    playFace(r, F.previouslyOn, 1);
    expect([r.s.drawn, r.fright(1) - was]).toEqual([2, 4 + 3 * 2]);
    turnStartRules(r.s, r.port, r.ctx, 2);
    expect(r.s.drawn).toBe(0);
  });
});

describe("Hype and the statuses (3.2, 8.5, 10)", () => {
  it("promise 16: Megaphone lasts the turn and works only through a card he aims at a thing; each copy adds his Hype again (B4)", () => {
    const r = fakeRoom([BIG], { s: { hype: 5 } });
    applyCardEv(r.s, r.port, "megaphone", 0, null, r.ctx);
    const SURPRISE = { aimed: true, ops: [["scare", 5]], loud: 1 } as const;
    const a = r.fright(1);
    playFace(r, { ops: [["bars", 6]], loud: 0 });
    expect(r.fright(1)).toBe(a);
    playFace(r, SURPRISE, 1);
    expect(r.fright(1)).toBe(a + 5 + 5 + 1);
    applyCardEv(r.s, r.port, "megaphone", 0, null, r.ctx);
    const two = r.fright(1);
    playFace(r, SURPRISE, 1);
    expect(r.fright(1)).toBe(two + 2 * 5 + 5 + 1);
    turnStartRules(r.s, r.port, r.ctx, 2);
    const b = r.fright(1);
    playFace(r, SURPRISE, 1);
    expect(r.fright(1)).toBe(b + 5 + 1);
  });

  it("Go Viral doubles Hype, Reaction Shot cashes the panic in the cage and calms it, Crowd Pleaser pays a dare, and Confetti Cannon spends half and The Big Reveal reads what it spent", () => {
    const r = fakeRoom([at(MOTH, 3), at(MOTH, 2), BIG], { inside: [1, 2], s: { hype: 4 }, ctx: ctxOf({}, ["pleaser", "confetti"]) });
    applyCardEv(r.s, r.port, "doubleHype", 0, null, r.ctx);
    expect(r.s.hype).toBe(8);
    applyCardEv(r.s, r.port, "hypeByPanic", 100, null, r.ctx);
    expect([r.s.hype, r.s.panic]).toEqual([8 + 3 + 2, {}]);
    applyCardEv(r.s, r.port, "dared", 0, null, r.ctx);
    expect([r.s.dares, r.s.hype]).toEqual([1, 13 + T.pleaser]);
    const h = r.s.hype;
    applyCardEv(r.s, r.port, "reveal", 3, null, r.ctx);
    expect(r.s.hype).toBe(h - Math.floor(h / 2));
    expect(r.fright(3)).toBe(3 * Math.floor(h / 2));
  });

  it("promise 15, the rules' half: an aimed card finds a hider and its Loud alone does not", () => {
    const r = fakeRoom([{ ...MOTH, hides: true }, BIG]);
    playFace(r, F.lightsOut, null);
    expect(r.s.found).toEqual([]);
    playFace(r, F.surprise, 1);
    expect(r.s.found).toEqual([1]);
    expect(r.said("found")).toEqual([{ ev: "found", n: 0, foe: 1 }]);
  });

  it("Never Seen Anything Like It counts Cornered, Spooked, Starstruck and a prize; Double Take doubles one thing's Fright", () => {
    const r = fakeRoom([{ ...BIG, fright: 10 }]);
    r.s.cornered["1"] = 1;
    playFace(r, F.creepyMask, 1);
    playFace(r, F.selfie, 1);
    playFace(r, F.prize, 1);
    expect([r.thing(1).star, r.thing(1).hesitating, r.s.prized]).toEqual([true, true, [1]]);
    const a = r.fright(1);
    playFace(r, F.neverSeen, 1);
    expect(r.fright(1)).toBe(a + 4 * 4 + 2);
    const b = r.fright(1);
    playFace(r, F.doubleTake, 1);
    expect(r.fright(1)).toBe(2 * b + 2);
  });

  it("You Won a House! gives every loose thing a prize, and a thing with no move to lose is not marked", () => {
    const r = fakeRoom([BIG, BIG, at(MOTH)], { inside: [3] });
    r.thing(2).hesitating = true;
    playFace(r, { usedUp: true, ops: [["prizeAll", 0]], loud: 4 });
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
    expect([s.bars, s.inCage, s.hype, s.written, s.powers, s.marks, s.cells]).toEqual([0, [], 2, 3, { scaffold: 0, echo: 0, wild: 0, amp: 0 }, [], []]);
  });

  it("the turn's start puts the turn's counts back to none and empties the marks, and keeps the bars, Hype, the powers and the Spooked", () => {
    const r = fakeRoom([BIG], { s: { bars: 9, hype: 4, noise: 7, louder: 1, megaphone: 1, drawn: 3, bigPlayed: 2, marks: [{ kind: "burst", out: 1 }], spooked: [1] } });
    r.s.powers.echo = 25;
    const ctx: RuleCtx = r.ctx;
    turnStartRules(r.s, r.port, ctx, 5);
    expect([r.s.noise, r.s.louder, r.s.megaphone, r.s.drawn, r.s.bigPlayed, r.s.marks]).toEqual([0, 0, 0, 0, 0, []]);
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
    playFace(r, F.hundredDays, null);
    expect(r.caged).toEqual([[1]]);
  });

  it("frightening by half the push in the cage rounds a half up, as sim.py plays Peer Pressure: a push of 9 frightens 5", () => {
    const r = fakeRoom([at(MOTH), at(GUARD), BIG], { inside: [1, 2] });
    expect(cagePush(r.s, r.port, r.ctx)).toBe(9);
    applyCardEv(r.s, r.port, "scareByPush", 50, 3, r.ctx);
    expect(r.fright(3)).toBe(5);
  });

  it("Double Take doubles a thing's Fright with its panic: a moth Megaphone took 2 past its nerve goes from 10 to 20, and its Loud 1", () => {
    const r = fakeRoom([MOTH], { s: { hype: 10, megaphone: 1 } });
    playFace(r, F.doubleTake, 1);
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
