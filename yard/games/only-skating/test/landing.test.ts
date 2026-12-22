// The landing (T4 unit line-bar; synthesis 2.3, 2.10, 3, 7.2): what it deals item by item and dealing it, carried on
// through each foe's Block and stopped at Velvet. Promises 1, 5, 11, 12, 17, 30 and 52, each a function of the game it
// reads so a break runs the same example on a planted copy. The examples play cards into planted fights
// (test/helpers/fixture.ts `plantFight`) and land with `landing.ts` `deal`, so they run whatever state the turn's hooks
// are in; the last block plays the same through the engine's steps, which reach `deal` through the turn's end.

import { describe, expect, it } from "vitest";
import type { EncSim, EnemyUid, Game, GameState } from "../../../packages/core/src/index.ts";
import { dealHit, enemyByUid } from "../../../packages/core/src/index.ts";
import { STARTER } from "../content/keys.ts";
import { applyDecay, decayOf } from "../mechanics/line/bar.ts";
import { LINE_SOURCE, carryOrder, deal, landingOf, landingShares } from "../mechanics/line/landing.ts";
import type { Bar, BlessingId, DebtRun, Kind, Landing, LineState } from "../mechanics/types.ts";
import { KINDS, barOf, emptyBar } from "../mechanics/types.ts";
import type { FightOpts } from "./helpers/fight.ts";
import { endTurn, fightOf, lineIn, play, read } from "./helpers/fight.ts";
import { FX, NO_ADDS, failsAsExample, fixture as packFixture, foesOn, handUid, lineState, plantFight, plantHand, playIn, withTuning } from "./helpers/fixture.ts";

// The page's examples read with the line's additions off (helpers/fixture.ts `NO_ADDS`; T5 r7, LN665).
const fixture = withTuning(NO_ADDS, packFixture);

function handed(key: string, cards: readonly string[], opts: FightOpts = {}, game: Game = fixture): GameState {
  return plantHand(game, plantFight(key, [...STARTER, ...cards], opts, game), cards);
}

function playAll(game: Game, s: GameState, cards: readonly string[]): void {
  for (const k of cards) playIn(game, s, handUid(game, s, k));
}

/** A planted fight whose line holds these points and symbols. */
function lineOf(key: string, change: Partial<LineState>, opts: FightOpts = {}, game: Game = fixture): { readonly st: GameState; readonly es: EncSim; readonly s: LineState } {
  const st = plantFight(key, STARTER, opts, game);
  const s = lineState(game, st);
  Object.assign(s, change);
  return { st, es: read(game, st), s };
}

const hp = (es: EncSim, uid: number): number => enemyByUid(es, uid as EnemyUid)?.hp ?? 0;

const holding =
  (ids: readonly BlessingId[], awake = true): NonNullable<FightOpts["debt"]> =>
  (r: DebtRun) => ({ ...r, blessings: ids.map((id, i) => ({ id, god: "spin" as Kind, act: 1, debt: i + 1, awake })) });

// ---- the examples -----------------------------------------------------------------------------------------------------

/** Promise 1: a card played deals nothing and joins the line; the landing deals the line. */
function promise1(game: Game): void {
  const st = handed(FX.rail, ["kickflip", "ollie"], {}, game);
  const foe = foesOn(game, st)[0]!;
  playAll(game, st, ["kickflip", "ollie"]);
  const es = read(game, st);
  const s = lineState(game, st);
  expect(hp(es, foe), "nothing is dealt as a card is played").toBe(40);
  expect(s.cards.map((c) => c.key)).toEqual(["kickflip", "ollie"]);
  expect([s.trickPoints, s.plainPoints]).toEqual([9, 6]);
  deal(es, s, foe);
  expect(hp(es, foe), "the landing deals the line: 9 and 6").toBe(40 - 15);
}

/** Promise 5: what fells a foe carries on to its right, then round from the left, through each foe's Block. */
function promise5(game: Game, dealt: (es: EncSim, s: LineState, foe: number) => void = deal): void {
  const right = lineOf(FX.carry, { trickPoints: 60 }, {}, game);
  const [plain, guard] = foesOn(game, right.st) as [number, number];
  enemyByUid(right.es, guard as EnemyUid)!.block = 8;
  expect(landingOf(right.es, right.s, plain).fells).toEqual([plain]);
  dealt(right.es, right.s, plain);
  expect([hp(right.es, plain), hp(right.es, guard)], "40 fells the trooper; 20 goes on, 8 into the shield's Block").toEqual([0, 30 - 12]);

  const round = lineOf(FX.carry, { trickPoints: 50 }, {}, game);
  enemyByUid(round.es, guard as EnemyUid)!.block = 8;
  expect(carryOrder(round.es, guard as EnemyUid)).toEqual([guard, plain]);
  dealt(round.es, round.s, guard);
  expect([hp(round.es, plain), hp(round.es, guard)], "38 fells the shield through its Block; 12 goes round to the trooper").toEqual([40 - 12, 0]);
}

/** Promise 11, the owner's numbers: 24 trick points and four spins land 96; 6 plain points beside them, 102 and not 120. */
function promise11(game: Game): void {
  expect(landingOf(...at(game, { trickPoints: 24, bar: barOf({ spin: 4 }) })).deals).toBe(96);
  expect(landingOf(...at(game, { trickPoints: 24, plainPoints: 6, bar: barOf({ spin: 4 }) })).deals).toBe(102);
  // Played: a 540 and a Frontside 180 (10 trick points, four spins) and an Ollie (6 plain): "10 × 4 + 6 = 46" (7.1).
  const st = handed(FX.rail, ["five_forty", "frontside_180", "ollie"], {}, game);
  playAll(game, st, ["five_forty", "frontside_180", "ollie"]);
  const l = landingOf(read(game, st), lineState(game, st), foesOn(game, st)[0]!);
  expect(l.deals).toBe(46);
  expect(l.items.map((x) => x.words)).toEqual(["10", "× 4", "a 720", "+ 6"]);
}

/** A planted line on the rail's foe, as `landingOf`'s arguments. */
function at(game: Game, change: Partial<LineState>, key: string = FX.rail, opts: FightOpts = {}): [EncSim, LineState, number] {
  const p = lineOf(key, change, opts, game);
  return [p.es, p.s, foesOn(game, p.st)[0]!];
}

/** Promise 30: Velvet's health stops at 1, and the hit that takes her down carries nothing through her. */
function promise30(game: Game, dealt: (es: EncSim, s: LineState, foe: number) => void = deal): void {
  const p = lineOf(FX.park, { trickPoints: 500 }, {}, game);
  const [left, velvet, right] = foesOn(game, p.st) as [number, number, number];
  expect(landingOf(p.es, p.s, left).fells, "the rails' Bailiff falls; Velvet does not").toEqual([left]);
  dealt(p.es, p.s, left);
  expect([hp(p.es, left), hp(p.es, velvet), hp(p.es, right)], "20 fells the left rail; Velvet stops at 1; nothing reaches the right rail").toEqual([0, 1, 20]);
  const again = lineOf(FX.park, { trickPoints: 500 }, {}, game);
  enemyByUid(again.es, velvet as EnemyUid)!.hp = 1;
  dealt(again.es, again.s, velvet);
  expect([hp(again.es, velvet), hp(again.es, right)], "hit at 1 she stays at 1, and nothing carries past her").toEqual([1, 20]);
  expect(again.s.landedOn, "the landing reached her: the Receiver's cue").toContain(velvet);
}

/** A landing that carries on as a plain line would, with no floor for Velvet: the break promise 30 catches. */
function naiveDeal(es: EncSim, s: LineState, foe: number): void {
  let left = landingOf(es, s, foe).deals;
  for (const uid of carryOrder(es, foe as EnemyUid)) {
    const e = enemyByUid(es, uid);
    if (e === null || left <= 0) continue;
    const need = e.hp + e.block;
    dealHit(es, LINE_SOURCE, { unit: "player" }, { unit: "enemy", uid }, Math.min(left, need), true);
    left = Math.max(0, left - need);
  }
}

// ---- the tests ----------------------------------------------------------------------------------------------------------

describe("the landing", () => {
  it("promise 1: a card deals nothing when it is played; it joins the line, and only a landing deals the line's damage", () => {
    promise1(fixture);
  });

  it("promise 5: a landing that fells its foe carries on to the next on its right, then round from the left, through its Block", () => {
    promise5(fixture);
  });

  it("break: a landing that stops at its foe, caught by promise 5", () => {
    failsAsExample(() => promise5(fixture, (es, s, foe) => void dealHit(es, LINE_SOURCE, { unit: "player" }, { unit: "enemy", uid: foe as EnemyUid }, landingOf(es, s, foe).deals, true)));
  });

  it("promise 11: the multiplier works on trick points only; a plain card's points add after (the owner's 96 and 102, not 120)", () => {
    promise11(fixture);
  });

  it("promise 12: four spins when she lands is a 720: the session arm's jump to four times, the codex arm's to two", () => {
    expect(landingOf(...at(fixture, { trickPoints: 20, bar: barOf({ spin: 3 }) }))).toMatchObject({ deals: 35, times: 1.75, seven20: false });
    expect(landingOf(...at(fixture, { trickPoints: 20, bar: barOf({ spin: 4 }) }))).toMatchObject({ deals: 80, times: 4, seven20: true });
    const codex = withTuning({ bargain: "codex" }, fixture);
    expect(landingOf(...at(codex, { trickPoints: 20, bar: barOf({ spin: 4 }) })).times).toBe(2);
  });

  it("promise 17: a card added to the line never makes the landing smaller: every symbol and every point, on any bar", () => {
    // Four of a kind once paid a share that a third symbol of another kind switched off: Casper on 411 landed 379.
    const f = lineOf(FX.stair, {}, {}, packFixture);
    const foe = foesOn(packFixture, f.st)[0]!;
    const deals = (bar: Bar, trickPoints: number) => landingOf(f.es, { ...f.s, bar, trickPoints }, foe).deals;
    for (let n = 0; n < 512; n++) {
      const bar = barOf({ spin: n % 8, grind: Math.floor(n / 8) % 4, hands: Math.floor(n / 32) % 4, flip: Math.floor(n / 128) });
      for (const k of KINDS) expect(deals({ ...bar, [k]: bar[k] + 1 }, 20), `${JSON.stringify(bar)} and a ${k}`).toBeGreaterThan(deals(bar, 20));
    }
  });

  it("7.2 on the fixture (the session arm): a 540 and a Kick Turn at a bowl land 60; after a ride, a Wind Up and a 360 make seven spins and 21, which land 140", () => {
    const st = handed(FX.boss, ["five_forty", "kick_turn", "wind_up", "three_sixty"]);
    const boss = foesOn(fixture, st)[0]!;
    playAll(fixture, st, ["five_forty", "kick_turn"]);
    const es = read(fixture, st);
    const s = lineState(fixture, st);
    expect([s.trickPoints, s.bar.spin]).toEqual([13, 4]);
    expect(landingOf(es, s, boss).deals, "13 × 4.67 at a spin spot").toBe(60);
    // The ride, as the turn's end and her next turn's start leave the line: one spin decays and the turn's counts reset.
    applyDecay(s, decayOf(es, s));
    Object.assign(s, { printed: emptyBar(), tricksThisTurn: 0, closing: 1 });
    playAll(fixture, st, ["wind_up", "three_sixty"]);
    expect([s.trickPoints, s.bar.spin]).toEqual([21, 7]);
    expect(landingOf(es, s, boss).deals, "21 × 6.67").toBe(140);
  });

  it("promise 30: Velvet's health stops at 1, and the hit that takes her down carries nothing through her", () => {
    promise30(fixture);
  });

  it("break: a landing that carries past Velvet, caught by promise 30", () => {
    failsAsExample(() => promise30(fixture, naiveDeal));
  });

  it("promise 52: in the codex arm the longest kind adds 4 times its length a symbol, 6 more beside a second kind, 28 more a turn ridden; spin's figure is half the owner's", () => {
    const codex = withTuning({ bargain: "codex" }, fixture);
    // 7.2 in the codex arm: 13, plus 17 for four spins at its spot, plus 4 × 16 for the run of four.
    const first = landingOf(...at(codex, { trickPoints: 13, bar: barOf({ spin: 4 }) }, FX.boss));
    expect(first.deals).toBe(94);
    expect(first.items.find((x) => x.what === "codex")?.n).toBe(64);
    // After one ride: 21, plus 49, plus 7 × (28 + 28).
    expect(landingOf(...at(codex, { trickPoints: 21, bar: barOf({ spin: 7 }), closing: 1 }, FX.boss)).deals).toBe(462);
    expect(landingOf(...at(codex, { trickPoints: 10, bar: barOf({ spin: 2, grind: 1 }) })).items.find((x) => x.what === "codex")?.n, "two kinds: 2 × (8 + 6)").toBe(28);
  });

  it("what Dead Hang holds lands with a foe still standing, and not with a landing that ends the fight", () => {
    expect(landingOf(...at(fixture, { trickPoints: 10, held: 6 })).heldLands).toBe(6);
    expect(landingOf(...at(fixture, { trickPoints: 40, held: 6 })).heldLands).toBe(0);
  });

  it("the marks come off last: the Bought's fifth, then the lord's sand", () => {
    expect(landingOf(...at(fixture, { trickPoints: 20, sand: 4 })).deals).toBe(16);
    expect(landingOf(...at(fixture, { trickPoints: 20, marked: true })).deals).toBe(16);
    expect(landingOf(...at(fixture, { trickPoints: 20, marked: true, sand: 30 })).deals).toBe(0);
  });

  it("the blessings and parts a landing reads: Edge counts one more spin, Blood In a third more and costs 1 health, the Wheels a quarter a blessing awake, Trench Wheels 20 a paid ride", () => {
    expect(landingOf(...at(fixture, { trickPoints: 20, bar: barOf({ spin: 3 }) }, FX.rail, { debt: holding(["edge"]) })).deals, "three spins and Edge is a 720").toBe(80);
    // On the bowl's foe of 260, whom it does not fell: once a fight is won core takes no more health.
    const blood = lineOf(FX.boss, { trickPoints: 30 }, { debt: holding(["bloodIn"]) });
    const foe = foesOn(fixture, blood.st)[0]!;
    expect(landingOf(blood.es, blood.s, foe).deals).toBe(40);
    const before = blood.es.run.hp;
    deal(blood.es, blood.s, foe);
    expect(blood.es.run.hp).toBe(before - 1);
    expect(landingOf(...at(fixture, { trickPoints: 30 }, FX.rail, { parts: ["gods_wheels"], debt: holding(["callus", "more"]) })).deals, "two awake: half as much again").toBe(45);
    expect(landingOf(...at(fixture, { trickPoints: 30 }, FX.rail, { parts: ["gods_wheels"], debt: holding(["callus", "more"], false) })).deals, "asleep, none").toBe(30);
    expect(landingOf(...at(fixture, { trickPoints: 10, bar: barOf({ spin: 1 }), ridden: 2 }, FX.rail, { parts: ["trench_wheels"] })).deals, "12.5 and 40, rounded once").toBe(52);
  });

  it("the cards behind a landing, by share: each its points, and spin's part to the spin tricks by their spins", () => {
    const st = handed(FX.rail, ["five_forty", "ollie"]);
    playAll(fixture, st, ["five_forty", "ollie"]);
    const shares = landingShares(read(fixture, st), lineState(fixture, st)).map((x) => x.share);
    expect(shares).toEqual([6 + 6 * 0.75, 6]);
  });

  it("deal records each foe it reached and the most health taken off each", () => {
    const p = lineOf(FX.carry, { trickPoints: 45 });
    const [plain, guard] = foesOn(fixture, p.st) as [number, number];
    deal(p.es, p.s, plain);
    expect(p.s.landedOn).toEqual([plain, guard]);
    expect(p.s.mostTaken).toEqual([40, 5]);
  });
});

// ---- through the engine: the same, by the steps a player takes (the turn's end is unit line-ride's) ---------------------------

describe("the landing through the engine", () => {
  it("promise 1: a card played through a step deals nothing; the turn's end on `land` deals the line", () => {
    let s = fightOf(fixture, FX.rail, [...STARTER, "kickflip"]);
    s = plantHand(fixture, s, ["kickflip", "ollie"]);
    const foe = foesOn(fixture, s)[0]!;
    s = play(fixture, s, handUid(fixture, s, "kickflip")).state;
    s = play(fixture, s, handUid(fixture, s, "ollie")).state;
    expect(hp(read(fixture, s), foe)).toBe(40);
    expect(lineIn(fixture, s).cards.length).toBe(2);
    s = endTurn(fixture, s, `land:${foe}`).state;
    expect(hp(read(fixture, s), foe)).toBe(40 - 15);
  });

  it("promise 30: a landing through the turn's end stops Velvet at 1 and carries nothing past her", () => {
    let s = fightOf(fixture, FX.park, [...STARTER, "nine_hundred", "double_flip"]);
    s = plantHand(fixture, s, ["nine_hundred", "double_flip"]);
    const [left, velvet, right] = foesOn(fixture, s) as [number, number, number];
    s = play(fixture, s, handUid(fixture, s, "nine_hundred")).state;
    s = play(fixture, s, handUid(fixture, s, "double_flip")).state;
    s = endTurn(fixture, s, `land:${left}`).state;
    const es = read(fixture, s);
    expect([hp(es, velvet), hp(es, right)]).toEqual([1, 20]);
  });
});

// What the screen writes beside the multiplier, and what a landing is played back by: both the landing's own reckoning.
describe("the sum in its parts", () => {
  const hand = ["three_sixty", "fifty_fifty", "kickflip", "ollie"] as const;
  const played = (): Landing => {
    const st = handed(FX.rail, hand, {}, packFixture);
    playAll(packFixture, st, hand);
    return landingOf(read(packFixture, st), lineState(packFixture, st), foesOn(packFixture, st)[0]!);
  };

  it("is 1 and what each trick, the spins and the kinds add, and makes the multiplier", () => {
    const l = played();
    expect(l.parts).toEqual([
      { what: "tricks", n: 4, adds: 1 },
      { what: "spin", n: 2, adds: 0.5 },
      { what: "kinds", n: 3, adds: 1 },
    ]);
    expect(l.times).toBe(3.5);
  });

  it("builds up a card at a time to the landing itself, and no card of it ever takes any away", () => {
    const l = played();
    expect(l.tally.map((x) => x.key)).toEqual(hand);
    expect(l.tally.map((x) => x.times)).toEqual([2, 2.75, 3.5, 3.5]);
    expect(l.tally.at(-1)).toMatchObject({ points: l.trickPoints, times: l.times, plain: l.plainPoints });
    l.tally.reduce((a, b) => {
      expect(b.points * b.times + b.plain).toBeGreaterThanOrEqual(a.points * a.times + a.plain);
      return b;
    });
  });

  it("starts from what a landing or a blessing left on the bar, and leaves out what decay took", () => {
    const st = handed(FX.rail, hand, {}, packFixture);
    playAll(packFixture, st, hand);
    const s = lineState(packFixture, st);
    s.bar.spin -= 1;
    s.bar.hands += 1;
    const l = landingOf(read(packFixture, st), s, foesOn(packFixture, st)[0]!);
    // One Hands is there before the first card; the 360 has one of its two spins left.
    expect(l.tally[0]!.times).toBe(1 + 0.25 * 2 + 0.25 + 0.5);
    expect(l.tally.at(-1)!.times).toBe(l.times);
  });
});
