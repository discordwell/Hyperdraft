// The foes on the train (unit foes; synthesis 3.7, 3.9, 10; LN219, LN220, LN284), on the fake port. Each promise's
// example is a function of the rule it shows, so a deliberate break runs the same example on a planted copy and fails.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { block, hit, move, word } from "../content/foes/rows.ts";
import type { Act, FoeData, TrainCtx, TrainPort, TrainTuning } from "../mechanics/types.ts";
import { boardsAt, foesCar } from "../mechanics/train/foe-words/cars.ts";
import { playAhead, turnAhead } from "../mechanics/train/forecast.ts";
import { foeTraitsSay, foeWordRow } from "../mechanics/train/foe-words/table.ts";
import { endsTheFight, enemyOpApply, enemyOpText, settleFoes, smoked } from "../mechanics/train/foes.ts";
import { carHit, hitLanded, hitWords } from "../mechanics/train/hits.ts";
import { aimOf, setAim } from "../mechanics/train/aim.ts";
import { ctxOf } from "../mechanics/train/port.ts";
import { coupledFlatcars, freshTurn, runTrain } from "../mechanics/train/run.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { trainObserve } from "../mechanics/train/view.ts";
import { endsAsSaid } from "./helpers/ahead.ts";
import type { FakeFight } from "./helpers/fake-port.ts";
import { addCard, fakeCtx, fakeFight, onFlatcar } from "./helpers/fake-port.ts";
import { fightWith, gameWith, seen } from "./helpers/own-cards.ts";
import { gameOfFoes } from "./helpers/own-foes.ts";
import { edit, endTurn, play, read, trainIn } from "./helpers/train-fixture.ts";

/** The train data of the foes these tests field. The Town's model starts at 16 and grows 6 a model built (sim.mjs's model, 10 + 6 a model). */
const FOE_DATA: Readonly<Record<string, FoeData>> = {
  drover: { at: "alongside", smoke: true },
  company_town: { at: "alongside", role: "town", town: { model: "town_model", hp: 16, step: 6, shell: 8 } },
  town_model: { at: "alongside", role: "model" },
  hangman: { at: "alongside", role: "hangman" },
  hook_car: { at: "alongside", role: "hook" },
  devil: { at: "alongside", role: "devil" },
  rail_gang: { at: "ahead" },
  rustler: { at: "aboard" },
  heeler: { at: "alongside" },
};

type Step = typeof carHit;

/** A foe's hit on Daisy on the fake fight, as core's `dealHit` lands it: the train's step before Block, then Block, then health, then what a hit that landed sets off. Returns the health she lost. */
function land(ctx: TrainCtx, f: FakeFight, hit: { readonly amount: number; readonly flags: readonly string[]; readonly source: number | null }, step: Step = carHit): number {
  const answer = step(ctx, hit, f.block);
  const absorbed = answer.block ? Math.min(f.block, answer.pass) : 0;
  f.block -= absorbed;
  const lost = Math.min(f.hp, answer.pass - absorbed);
  f.hp -= lost;
  hitLanded(ctx, hit.source);
  return lost;
}

/** A train context on a fake fight that reads the foes' data and lands a foe's hit on Daisy through `step`. */
function ctxOn(f: FakeFight, opts: { readonly flatcars?: number; readonly tuning?: Partial<TrainTuning> } = {}, step: Step = carHit): TrainCtx {
  const base = fakeCtx(f, { ...opts, foes: FOE_DATA });
  const port: TrainPort = { ...base.port, foeHit: (foe, n, flags) => land(ctx, f, { amount: n, flags, source: foe }, step) };
  const ctx: TrainCtx = { ...base, port };
  return ctx;
}

/** Couples a Brace on each flatcar given, the card's uid its flatcar's number. */
function couple(ctx: TrainCtx, f: FakeFight, flatcars: readonly number[]): void {
  for (const n of flatcars) onFlatcar(ctx, f, n, addCard(f, n, "brace"));
}

const standing = (f: FakeFight, key: string): number => f.foes.filter((x) => x.key === key && x.hp > 0).length;
const strengthOf = (f: FakeFight, uid: number): number => f.foes.find((x) => x.uid === uid)!.strength;

// ---- promise 12: a hit on a car ------------------------------------------------------------------------------------

/**
 * Promise 12 on a step before Block: a hit of 8 on the rear car at Block 8 leaves the car; at Block 7 the car is knocked
 * loose and its card goes to the discard pile, and Daisy takes none of either; a hit past Block and the car's Hold
 * reaches her (T5 r1 finding 3). Under `carHit: "hold"` the car holds its Hold first, and she takes what it cannot.
 */
function promise12(step: Step): void {
  const f = fakeFight([{ key: "heeler", hp: 18, at: "alongside" }]);
  const ctx = ctxOn(f, { flatcars: 3 }, step);
  const hold = ctx.t.hold;
  couple(ctx, f, [1, 2, 3]);
  f.block = 8;
  expect(land(ctx, f, { amount: 8, flags: ["car:rear"], source: 100 }, step)).toBe(0);
  expect(ctx.s.cars["3"]).toBe(3);
  expect(f.block).toBe(0);
  f.block = 7;
  expect(land(ctx, f, { amount: 8, flags: ["car:rear"], source: 100 }, step)).toBe(0);
  expect(ctx.s.cars["3"]).toBeUndefined();
  expect(f.discard).toEqual([3]);
  expect(f.hp).toBe(80);
  f.block = 4;
  expect(land(ctx, f, { amount: 4 + hold + 6, flags: ["car:rear"], source: 100 }, step)).toBe(6);
  expect(ctx.s.cars["2"]).toBeUndefined();
  expect(f.hp).toBe(74);

  const g = fakeFight([{ key: "heeler", hp: 18, at: "alongside" }]);
  const held = ctxOn(g, { flatcars: 3, tuning: { carHit: "hold" } }, step);
  couple(held, g, [1, 2]);
  g.block = 7;
  expect(land(held, g, { amount: 7 + hold - 1, flags: ["car:rear"], source: 100 }, step)).toBe(0);
  expect(held.s.cars["2"]).toBe(2);
  expect(held.s.holds["2"]).toBe(1);
  expect(land(held, g, { amount: 1, flags: ["car:rear"], source: 100 }, step)).toBe(0);
  expect(held.s.cars["2"]).toBeUndefined();
  expect(g.discard).toEqual([2]);
  expect(g.hp).toBe(80);
  expect(land(held, g, { amount: hold + 5, flags: ["car:rear"], source: 100 }, step)).toBe(5);
  expect(held.s.cars["1"]).toBeUndefined();
}

describe("promise 12: a hit on a carriage meets Block, the carriage takes up to its Hold of what passes, and Daisy the rest", () => {
  it("promise 12: a hit of 8 on the back carriage at Block 8, and at Block 7; past the Hold Daisy takes the rest; under carHit hold the carriage holds its Hold", () => promise12(carHit));

  it("break: Daisy taking a carriage hit's overflow, caught by promise 12", () => {
    const overflow: Step = (ctx, hit, block) => ({ ...carHit(ctx, hit, block), pass: hit.amount });
    expect(() => promise12(overflow)).toThrow(/expected/);
  });

  it("break: a carriage taking a hit of any size whole (the rule before T5 r1 finding 3), caught by promise 12", () => {
    const whole: Step = (ctx, hit, block) => {
      const answer = carHit(ctx, hit, block);
      return answer.pass === hit.amount ? answer : { ...answer, pass: Math.min(hit.amount, block) };
    };
    expect(() => promise12(whole)).toThrow(/expected/);
  });

  it("a hit with no carriage word, or on the carriage its source stands on when it stands on none, lands on Daisy as any hit", () => {
    const f = fakeFight([{ key: "rustler", hp: 28, at: "aboard" }]);
    const ctx = ctxOn(f);
    couple(ctx, f, [1]);
    expect(carHit(ctx, { amount: 9, flags: [], source: 100 }, 4)).toEqual({ pass: 9, block: true });
    expect(carHit(ctx, { amount: 9, flags: ["car:mine"], source: 100 }, 4)).toEqual({ pass: 9, block: true });
  });

  it("a hit on the carriage its source stands on lands on that carriage", () => {
    const f = fakeFight([{ key: "rustler", hp: 28, at: "aboard" }]);
    const ctx = ctxOn(f);
    couple(ctx, f, [1, 2, 3]);
    ctx.s.boarders = { "2": 100 };
    expect(land(ctx, f, { amount: 9, flags: ["car:mine"], source: 100 })).toBe(0);
    expect(ctx.s.cars["2"]).toBeUndefined();
    expect(f.discard).toEqual([2]);
  });
});

describe("the carriages a foe's word names", () => {
  it("names the third carriage from the locomotive, not carriage 3; with fewer than three it is the back one, for a hit and a boarder alike, and on an empty train a hit lands on Daisy", () => {
    const f = fakeFight();
    const ctx = ctxOn(f, { flatcars: 6 });
    couple(ctx, f, [1, 2, 4, 5]);
    expect((["third", "front", "rear"] as const).map((car) => foesCar(ctx, car, null))).toEqual([4, 1, 5]);
    const g = fakeFight();
    const two = ctxOn(g);
    couple(two, g, [1, 2]);
    expect([foesCar(two, "third", null), boardsAt(two, "third", 100)]).toEqual([2, 2]);
    expect(carHit(two, { amount: 9, flags: ["car:third"], source: 100 }, 0)).toEqual({ pass: 0, block: true });
    expect(coupledFlatcars(two)).toEqual([1]);
    const none = fakeCtx(fakeFight());
    expect([foesCar(none, "third", null), foesCar(none, "rear", null)]).toEqual([null, null]);
    expect(carHit(none, { amount: 9, flags: ["car:third"], source: 100 }, 0)).toEqual({ pass: 9, block: true });
  });

  it("each carriage word has its words on an attack, and a word the train does not read has none", () => {
    expect(hitWords("car:rear")).toBe("on your back carriage");
    expect(hitWords("car:front")).toBe("on your front carriage");
    expect(hitWords("car:third")).toBe("on your third carriage");
    expect(hitWords("car:mine")).toBe("on the carriage it stands on");
    expect(hitWords("batter")).toBeNull();
  });
});

// ---- boarding, Drag, the Devil's reach -----------------------------------------------------------------------------

describe("the foes' words on the train", () => {
  it("a boarder stands on the named carriage, one a carriage; with that carriage taken, on the nearest free carriage; with none, he waits aboard", () => {
    const f = fakeFight([
      { key: "rustler", hp: 28, at: "aboard" },
      { key: "rustler", hp: 28, at: "aboard" },
      { key: "rustler", hp: 28, at: "aboard" },
    ]);
    const ctx = ctxOn(f, { flatcars: 4 });
    couple(ctx, f, [1, 2, 3]);
    enemyOpApply(ctx, "board:rear", 0, 100);
    enemyOpApply(ctx, "board:rear", 0, 101);
    expect(ctx.s.boarders).toEqual({ "3": 100, "2": 101 });
    enemyOpApply(ctx, "board:front", 0, 100);
    expect(ctx.s.boarders).toEqual({ "1": 100, "2": 101 });
    const g = fakeFight([{ key: "rustler", hp: 28, at: "aboard" }]);
    const bare = ctxOn(g);
    enemyOpApply(bare, "board:third", 0, 100);
    expect(bare.s.boarders).toEqual({});
  });

  it("Drag adds up, and the last foe Ahead takes it with him when he falls", () => {
    const f = fakeFight([
      { key: "rail_gang", hp: 75, at: "ahead" },
      { key: "rustler", hp: 28, at: "aboard" },
    ]);
    const ctx = ctxOn(f);
    enemyOpApply(ctx, "drag", 1, 100);
    enemyOpApply(ctx, "drag", 2, 100);
    expect(ctx.s.drag).toBe(3);
    f.foes[0]!.hp = 0;
    settleFoes(ctx);
    expect(ctx.s.drag).toBe(0);
  });

  it("Drag laid from Alongside (the Devil's hand on the brake) stays until a highball or his fall", () => {
    const f = fakeFight([{ key: "devil", hp: 170, at: "alongside", role: "devil" }]);
    const ctx = ctxOn(f);
    enemyOpApply(ctx, "drag", 2, 100);
    settleFoes(ctx);
    expect(ctx.s.drag).toBe(2);
    f.foes[0]!.hp = 0;
    settleFoes(ctx);
    expect(ctx.s.drag).toBe(0);
  });

  it("the Devil's reach pulls off the carriage that dealt the most last run, the front one of those tied, its card to the discard pile", () => {
    const f = fakeFight([{ key: "devil", hp: 170, at: "alongside", role: "devil" }]);
    const ctx = ctxOn(f);
    couple(ctx, f, [1, 2, 3]);
    ctx.s.lastRun = { "1": 6, "2": 12, "3": 12 };
    enemyOpApply(ctx, "pull", 0, 100);
    expect(ctx.s.cars["2"]).toBeUndefined();
    expect(f.discard).toEqual([2]);
    ctx.s.lastRun = {};
    enemyOpApply(ctx, "pull", 0, 100);
    expect(ctx.s.cars["1"]).toBeUndefined();
  });

  // The integrator's finding 5: the lines for drag, board, pull, drop, build and sendOff were written (words.ts
  // TRAIN_TELLS) and nothing emitted them, so the text game told a foe's move by its intent words alone.
  it("tells each foe's word to the train as it lands: Drag laid, a carriage boarded or pulled off, a model built, the Hook Car's drop, the Town's fall", () => {
    const told = (f: FakeFight) => f.log.flatMap((e) => (e.e === "mech" ? [[e.ev, e.n, e.about?.flatcar ?? null]] : []));
    const f = fakeFight([
      { key: "rail_gang", hp: 75, at: "ahead" },
      { key: "rustler", hp: 28, at: "aboard" },
      { key: "devil", hp: 170, at: "alongside", role: "devil" },
    ]);
    const ctx = ctxOn(f, { flatcars: 3 });
    couple(ctx, f, [1, 2]);
    ctx.s.lastRun = { "1": 9 };
    f.log = [];
    enemyOpApply(ctx, "drag", 2, 100);
    enemyOpApply(ctx, "board:rear", 0, 101);
    enemyOpApply(ctx, "pull", 0, 102);
    expect(told(f)).toEqual([["drag", 2, null], ["board", 0, 2], ["pull", 0, 1]]);

    const town = fakeFight([{ key: "company_town", hp: 120, at: "alongside", role: "town" }]);
    const tctx = ctxOn(town);
    town.log = [];
    enemyOpApply(tctx, "town", 8, 100);
    expect(told(town)).toEqual([["build", 1, null]]);
    town.foes[0]!.hp = 0;
    town.log = [];
    settleFoes(tctx);
    expect(told(town)).toEqual([["sendOff", 1, null]]);

    const hang = fakeFight([
      { key: "hangman", hp: 90, at: "alongside", role: "hangman" },
      { key: "hook_car", hp: 30, at: "alongside", role: "hook" },
    ]);
    const hctx = ctxOn(hang, { flatcars: 3 });
    couple(hctx, hang, [1, 2]);
    enemyOpApply(hctx, "hook:rear", 0, 101);
    hang.foes[1]!.hp = 0;
    hang.log = [];
    settleFoes(hctx);
    expect(told(hang).filter(([ev]) => ev === "drop")).toEqual([["drop", 1, null]]);
  });

  it("sets a carriage alight for one turn's end: the front one, or the one that hit hardest last pass; one alight already keeps its count", () => {
    const f = fakeFight([{ key: "heeler", hp: 18, at: "alongside" }]);
    const ctx = ctxOn(f);
    couple(ctx, f, [1, 2, 3]);
    ctx.s.lastRun = { "2": 4, "3": 9 };
    enemyOpApply(ctx, "light:front", 0, 100);
    enemyOpApply(ctx, "light:hardest", 0, 100);
    expect(ctx.s.alight).toEqual({ "1": 1, "3": 1 });
    ctx.s.alight = { "1": 2 };
    ctx.s.lastRun = {};
    enemyOpApply(ctx, "light:hardest", 0, 100);
    expect(ctx.s.alight).toEqual({ "1": 2 });
    expect(enemyOpText("light:front", 0)).toBe("sets your front carriage alight");
    expect(enemyOpText("light:hardest", 0)).toBe("sets the carriage that hit hardest in your last pass alight");
  });

  it("the carriage that gained the most Block in the last pass: the back one of those tied, and the back one where none did or no pass is known", () => {
    const f = fakeFight([{ key: "heeler", hp: 18, at: "alongside" }]);
    const ctx = ctxOn(f, { flatcars: 5 });
    couple(ctx, f, [1, 2, 3, 4]);
    const reads = (lastBlock: Record<string, number> | undefined): number | null => (lastBlock === undefined ? delete ctx.s.lastBlock : (ctx.s.lastBlock = lastBlock), foesCar(ctx, "blocker", null));
    expect(reads({ "1": 4, "2": 9, "3": 2 })).toBe(2);
    expect(reads({ "1": 9, "2": 9, "3": 2 })).toBe(2);
    expect(reads({})).toBe(4);
    // A fight saved before the Block was kept, or its first turn.
    expect(reads(undefined)).toBe(4);
    // One that is gone, and one about to burn up, are not there to be named.
    expect(reads({ "3": 6, "9": 40 })).toBe(3);
    ctx.s.alight = { "3": 1 };
    expect(reads({ "3": 6, "1": 2 })).toBe(1);
    // In the foes' turn it is the one it was as the turn began, wherever it stands by then.
    ctx.s.alight = {};
    ctx.s.turn.lineup = [1, 2, 3, 4];
    ctx.s.cars = { "1": 4, "2": 3, "3": 2, "4": 1 };
    expect(reads({ "2": 9 })).toBe(3);
  });

  it("the hook takes the carriage its word names: the back one, or the one that gained the most Block", () => {
    const after = (word: string, lastBlock: Record<string, number>): readonly [readonly number[], readonly number[]] => {
      const f = fakeFight([{ key: "hangman", hp: 90, at: "alongside", role: "hangman" }, { key: "hook_car", hp: 30, at: "alongside", role: "hook" }]);
      const ctx = ctxOn(f, { flatcars: 4 });
      couple(ctx, f, [1, 2, 3]);
      ctx.s.lastBlock = lastBlock;
      enemyOpApply(ctx, word, 0, 101);
      return [coupledFlatcars(ctx), ctx.s.hook];
    };
    expect(after("hook:rear", { "1": 9 })).toEqual([[1, 2], [3]]);
    expect(after("hook:blocker", { "1": 9 })).toEqual([[2, 3], [1]]);
    expect(after("hook:blocker", {})).toEqual([[1, 2], [3]]);
    // Which carriage is the move's to say, so a move that says none is refused.
    expect(() => enemyOpApply(ctxOn(fakeFight()), "hook", 0, 100)).toThrow();
  });

  it("a word that names a carriage follows it in the foes' turn: the front one as the turn began, wherever it stands", () => {
    const f = fakeFight([{ key: "heeler", hp: 18, at: "alongside" }]);
    const ctx = ctxOn(f);
    couple(ctx, f, [1, 2, 3]);
    ctx.s.turn.lineup = coupledFlatcars(ctx).map((n) => ctx.s.cars[String(n)]!);
    ctx.s.cars = { "1": 3, "2": 2, "3": 1 };
    enemyOpApply(ctx, "light:front", 0, 100);
    expect(ctx.s.alight).toEqual({ "1": 1 });
    expect([foesCar(ctx, "rear", null), foeWordRow("hook").names!(ctx, { n: 0, by: null, car: "rear" }, [])]).toEqual([1, 1]);
  });

  // Regression: the second of two Rustlers climbed onto a carriage that wore no brackets, for the first had just knocked off
  // the one coupled last, and "the carriage you coupled last" was read again without it.
  it("a foe climbs onto the carriage bracketed for it, though the foe before it has just knocked off the one coupled last", () => {
    const f = fakeFight([{ key: "rustler", hp: 30, at: "aboard" }, { key: "rustler", hp: 30, at: "aboard" }]);
    const ctx = ctxOn(f, { flatcars: 4 });
    couple(ctx, f, [1, 2, 3, 4]);
    ctx.s.order = [2, 3, 1, 4];
    ctx.s.boarders = { "4": 100 };
    const bracketed = boardsAt(ctx, "newest", 101);
    ctx.s.turn.lineup = [1, 2, 3, 4];
    ctx.s.turn.newest = 4;
    land(ctx, f, { amount: 9, flags: ["car:mine"], source: 100 });
    enemyOpApply(ctx, "board:newest", 0, 101);
    expect([bracketed, coupledFlatcars(ctx), ctx.s.boarders]).toEqual([3, [1, 2, 3], { "3": 101 }]);
  });

  // Regression: the carriages about to burn up still counted in your turn, so a Cow Tipper's brackets were on one of them and
  // it climbed onto another, and a Notice Man's bill said more than it took.
  it("a foe's brackets and its bill leave out the carriages that burn up as the turn ends", () => {
    const f = fakeFight([{ key: "rustler", hp: 30, at: "aboard" }]);
    const ctx = ctxOn(f, { flatcars: 4 });
    couple(ctx, f, [1, 2, 3, 4]);
    const reads = () => [foesCar(ctx, "rear", null), boardsAt(ctx, "middle", 100), foeWordRow("bill").hit!(ctx, { n: 2, by: 100, car: null })?.n];
    ctx.s.alight = { "3": 2, "4": 2 };
    expect(reads()).toEqual([4, 2, 8]);
    ctx.s.alight = { "3": 1, "4": 1 };
    expect(reads()).toEqual([2, 1, 4]);
  });

  it("a word the train does not know is refused", () => {
    const ctx = ctxOn(fakeFight());
    expect(() => enemyOpApply(ctx, "toString", 1, 100)).toThrow(/no enemy word/);
    expect(() => enemyOpText("board:caboose", 0)).toThrow(/no words/);
  });

  // Regression (ask T7-cold-words; T7 r1's cold read, words.cold-read-list): "lays 2 Drag", "boards your rear car" and
  // "hooks your rear car" did not read cold. Each intent clause says what it does to the train in plain words.
  it("the foes' words to the train say plainly what each does to it", () => {
    expect(enemyOpText("drag", 2)).toBe("adds 2 Drag to your train");
    expect(enemyOpText("board:rear", 0)).toBe("climbs aboard your back carriage, or the carriage nearest it");
    expect(enemyOpText("board:third", 0)).toBe("climbs aboard your third carriage, or the carriage nearest it");
    // Regression (2026-12-23): "the foe it works for gains 1 Strength" was said of a Vulture's too, and it works for nobody.
    expect(enemyOpText("hook:rear", 0)).toBe(`takes your back carriage off the train and holds it until it falls, and each carriage it holds gives ${TRAIN_TUNING.hangmanStep} Strength`);
    expect(enemyOpText("hook:blocker", 0)).toBe(`takes the carriage that gained the most Block in your last pass, or your back one if none did, off the train and holds it until it falls, and each carriage it holds gives ${TRAIN_TUNING.hangmanStep} Strength`);
    for (const ev of ["drag", "board:rear", "board:front", "board:third", "hook:rear", "hook:blocker", "pull", "town", "light:front", "light:hardest"]) expect([ev, enemyOpText(ev, 2)]).toEqual([ev, expect.not.stringMatching(/^(lays|boards|hooks)\b|on the hook/)]);
  });
});

// ---- promise 15: the Town's words ----------------------------------------------------------------------------------

describe("promise 15: no rule activates on an announced turn, and no count on the screen counts down", () => {
  it("promise 15: the Company Town's words say all it does, and no word of a foe's counts down", () => {
    const town = enemyOpText("town", 8);
    expect(town).toContain("builds a model");
    expect(town).toContain("if fewer than two stand, and hits you and your back carriage for 8");
    const words = [
      ...["drag", "board:rear", "board:front", "board:third", "hook:rear", "hook:blocker", "pull", "town", "light:front", "light:hardest"].map((ev) => enemyOpText(ev, 3)),
      ...["car:rear", "car:front", "car:third", "car:mine"].map((flag) => hitWords(flag)!),
    ];
    for (const w of words) expect(w).not.toMatch(/\bturns?\b|\bcount(?:s|ing)? ?down\b|\bin \d+\b|\bnext\b/i);
  });
});

// ---- promise 19: the smoke -----------------------------------------------------------------------------------------

/** Promise 19 on an intent rule: the Drovers' intent is hidden until something hits them this turn, hidden again the turn after, and always seen with what sees through it (a rider: `noSmoke`). */
function promise19(hidden: typeof smoked): void {
  const f = fakeFight([
    { key: "drover", hp: 100, at: "alongside" },
    { key: "heeler", hp: 18, at: "alongside" },
  ]);
  const ctx = ctxOn(f);
  expect(hidden(ctx, 100)).toBe(true);
  expect(hidden(ctx, 101)).toBe(false);
  ctx.s.turn.hitFoes.push(100);
  expect(hidden(ctx, 100)).toBe(false);
  ctx.s.turn = freshTurn();
  expect(hidden(ctx, 100)).toBe(true);
  ctx.s.lasting.push({ rule: { do: "while", what: "noSmoke" }, key: "lamplighter", till: "fight" } as never);
  expect(hidden(ctx, 100)).toBe(false);
}

describe("promise 19: a hidden intent shows once its foe is hit this turn", () => {
  it("promise 19: the Drovers in the smoke, before and after a hit; a light shows them", () => promise19(smoked));

  it("break: the smoke kept after a hit, caught by promise 19", () => {
    const kept: typeof smoked = (ctx, foe) => smoked({ ...ctx, s: { ...ctx.s, turn: freshTurn() } }, foe);
    expect(() => promise19(kept)).toThrow(/expected/);
  });
});

// ---- promise 20: the Company Town ----------------------------------------------------------------------------------

/** Promise 20 on a settle: the Town builds two models, is felled while both stand, and the settle sends them off, which ends the fight. */
function promise20(settle: typeof settleFoes): void {
  const f = fakeFight([{ key: "company_town", hp: 120, at: "alongside", role: "town" }]);
  const ctx = ctxOn(f);
  enemyOpApply(ctx, "town", 8, 100);
  enemyOpApply(ctx, "town", 8, 100);
  expect(standing(f, "town_model")).toBe(2);
  ctx.port.hit(100, 120, 1, true);
  settle(ctx);
  expect(standing(f, "town_model")).toBe(0);
  expect(ctx.port.over()).toBe(true);
}

describe("promise 20: felling the Company Town ends the fight once no house of its is left, and its models leave with it (its house: foes/house.test.ts)", () => {
  it("promise 20: the Town felled while two models stand; the settle sends them off", () => promise20(settleFoes));

  it("break: models left when the Town falls, caught by promise 20", () => {
    const stays: typeof settleFoes = (ctx) => settleFoes({ ...ctx, port: { ...ctx.port, sendOff: () => undefined } });
    expect(() => promise20(stays)).toThrow(/expected/);
  });

  // Regression: its models cost it nothing and stand in the way, so a train that felled one a turn met the next for ever,
  // and a fight with the Town ran thirty turns and more.
  it("the Town pays for each model out of its own health, so felling them fells it; with too little left for the next, it builds none", () => {
    const f = fakeFight([{ key: "company_town", hp: 60, at: "alongside", role: "town" }]);
    const ctx = ctxOn(f);
    couple(ctx, f, [1, 2]);
    const town = () => f.foes[0]!.hp;
    const fellAll = () => f.foes.filter((x) => x.key === "town_model").forEach((x) => void (x.hp = 0));
    enemyOpApply(ctx, "town", 8, 100);
    expect([town(), standing(f, "town_model")]).toEqual([44, 1]);
    fellAll();
    enemyOpApply(ctx, "town", 8, 100);
    expect([town(), standing(f, "town_model")]).toEqual([22, 1]);
    fellAll();
    // The third would be 28 and it has 22.
    enemyOpApply(ctx, "town", 8, 100);
    expect([town(), standing(f, "town_model")]).toEqual([22, 0]);
  });

  it("the Town builds while fewer than two models stand, each bigger by the number built, and shells Daisy and the back carriage whether it builds or not", () => {
    const f = fakeFight([{ key: "company_town", hp: 120, at: "alongside", role: "town" }]);
    const ctx = ctxOn(f);
    couple(ctx, f, [1, 2]);
    enemyOpApply(ctx, "town", 8, 100);
    enemyOpApply(ctx, "town", 8, 100);
    expect(f.foes.filter((x) => x.key === "town_model").map((x) => x.hp)).toEqual([16, 22]);
    // The first shell took the back carriage, and the second the one that was then the last.
    expect([ctx.s.built, f.hp, f.discard]).toEqual([2, 80 - 16, [2, 1]]);
    enemyOpApply(ctx, "town", 8, 100);
    expect([ctx.s.built, f.hp]).toEqual([2, 80 - 16 - 16]);
    f.foes.find((x) => x.key === "town_model")!.hp = 0;
    enemyOpApply(ctx, "town", 8, 100);
    expect(f.foes.filter((x) => x.key === "town_model").map((x) => x.maxHp)).toEqual([16, 22, 28]);
  });

  it("the Town that mends brings every model still standing back to full health out of its own as it moves, but not on a turn nobody works for it", () => {
    const mends = (idle: number): number[] => {
      const f = fakeFight([{ key: "company_town", hp: 120, at: "alongside", role: "town" }]);
      const base = ctxOn(f);
      const ctx: TrainCtx = { ...base, foe: (key) => (key === "company_town" ? { ...FOE_DATA["company_town"]!, mends: true } : base.foe(key)) };
      enemyOpApply(ctx, "town", 8, 100);
      ctx.port.hit(101, 10, 1, true);
      if (idle > 0) ctx.s.fight.notes["idle"] = idle;
      enemyOpApply(ctx, "town", 8, 100);
      return f.foes.map((x) => x.hp);
    };
    expect([mends(0), mends(9)]).toEqual([[120 - 16 - 10 - 22, 16, 22], [120 - 16, 6]]);
    expect(foeTraitsSay({ at: "alongside", mends: true }, () => "")).toEqual(["As it moves, it mends each model still standing, out of its own health."]);
  });
});

// ---- promise 18: each state a foe drives the train into has its answer ---------------------------------------------

/** Promise 18's hook on a settle: the hook car holds a card and its engine 3 Strength for it; the hook car falls, the card drops into the discard pile and the engine's Strength goes. */
function promise18Hook(settle: typeof settleFoes): void {
  const f = fakeFight([
    { key: "hangman", hp: 75, at: "alongside", role: "hangman" },
    { key: "hook_car", hp: 25, at: "alongside", role: "hook" },
  ]);
  const ctx = ctxOn(f);
  addCard(f, 7, "brace");
  f.coupled.push(7);
  ctx.s.hook = [7];
  ctx.port.strength(100, ctx.t.hangmanStep);
  ctx.port.hit(101, 25, 1, true);
  settle(ctx);
  expect(ctx.s.hook).toEqual([]);
  expect(f.discard).toEqual([7]);
  expect(strengthOf(f, 100)).toBe(0);
}

describe("promise 18: every state a foe drives the train into has an answer the player always holds", () => {
  it("promise 18: a hooked card dropped into the discard pile when the Hook Car falls, and the engine's Strength for it gone", () => promise18Hook(settleFoes));

  it("break: the hook's Strength kept after its carriage falls, caught by promise 18", () => {
    const kept: typeof settleFoes = (ctx) => settleFoes({ ...ctx, port: { ...ctx.port, strength: () => undefined } });
    expect(() => promise18Hook(kept)).toThrow(/expected/);
  });

  it("promise 18: a boarder in the sight takes the train's hits, and his fall frees his carriage", () => {
    const f = fakeFight([
      { key: "heeler", hp: 18, at: "alongside" },
      { key: "rustler", hp: 28, at: "aboard" },
    ]);
    const ctx = ctxOn(f);
    couple(ctx, f, [1, 2, 3]);
    enemyOpApply(ctx, "board:rear", 0, 101);
    expect(ctx.s.boarders).toEqual({ "3": 101 });
    setAim(ctx, 101);
    expect(aimOf(ctx)).toBe(101);
    ctx.port.hit(101, 28, 1, true);
    settleFoes(ctx);
    expect(ctx.s.boarders).toEqual({});
    expect(aimOf(ctx)).toBe(100);
  });

  it("promise 18: the hook takes the back carriage and the engine hits harder for each card held; the Hook Car's fall gives them back", () => {
    const f = fakeFight([
      { key: "hangman", hp: 75, at: "alongside", role: "hangman" },
      { key: "hook_car", hp: 25, at: "alongside", role: "hook" },
    ]);
    const ctx = ctxOn(f);
    couple(ctx, f, [1, 2]);
    enemyOpApply(ctx, "hook:rear", 0, 101);
    enemyOpApply(ctx, "hook:rear", 0, 101);
    expect(ctx.s.hook).toEqual([2, 1]);
    expect(Object.keys(ctx.s.cars).filter((k) => ctx.s.cars[k] !== undefined)).toEqual([]);
    expect(strengthOf(f, 100)).toBe(2 * ctx.t.hangmanStep);
    ctx.port.hit(101, 25, 1, true);
    settleFoes(ctx);
    expect(f.discard.sort()).toEqual([1, 2]);
    expect(strengthOf(f, 100)).toBe(0);
  });

  it("promise 18: Drag at the back, and a highball runs every carriage and clears it", () => {
    const f = fakeFight([{ key: "rail_gang", hp: 75, at: "ahead" }]);
    const ctx = ctxOn(f);
    couple(ctx, f, [1, 2, 3]);
    enemyOpApply(ctx, "drag", 2, 100);
    expect(ctx.s.drag).toBe(2);
    runTrain(ctx, "highball");
    expect(ctx.s.drag).toBe(0);
  });

  it("the Hook Car leaves with the Hangman, dropping what it holds first, and that ends the fight", () => {
    const f = fakeFight([
      { key: "hangman", hp: 75, at: "alongside", role: "hangman" },
      { key: "hook_car", hp: 25, at: "alongside", role: "hook" },
    ]);
    const ctx = ctxOn(f);
    couple(ctx, f, [1, 2]);
    enemyOpApply(ctx, "hook:rear", 0, 101);
    f.foes[0]!.hp = 0;
    f.log = [];
    settleFoes(ctx);
    expect([f.discard, ctx.s.hook, ctx.port.over()]).toEqual([[2], [], true]);
    expect(f.log.flatMap((e) => (e.e === "mech" ? [[e.ev, e.n, e.about?.foe]] : []))).toEqual([
      ["drop", 1, undefined],
      ["sendOff", 1, 100],
    ]);
  });

  it("under the hook fork's carriage arm the carriage goes with the card and comes back when the Hook Car falls", () => {
    const f = fakeFight([
      { key: "hangman", hp: 75, at: "alongside", role: "hangman" },
      { key: "hook_car", hp: 25, at: "alongside", role: "hook" },
    ]);
    const ctx = ctxOn(f, { flatcars: 4, tuning: { hook: "flatcar" } });
    couple(ctx, f, [1, 2]);
    enemyOpApply(ctx, "hook:rear", 0, 101);
    expect(ctx.s.flatcars).toBe(3);
    ctx.port.hit(101, 25, 1, true);
    settleFoes(ctx);
    expect(ctx.s.flatcars).toBe(4);
  });

  it("under the hook fork's run arm the engine's fall sends the Hook Car off with what it holds", () => {
    const f = fakeFight([
      { key: "hangman", hp: 75, at: "alongside", role: "hangman" },
      { key: "hook_car", hp: 25, at: "alongside", role: "hook" },
    ]);
    const ctx = ctxOn(f, { tuning: { hook: "run" } });
    addCard(f, 7, "brace");
    ctx.s.hook = [7];
    ctx.port.hit(100, 75, 1, true);
    settleFoes(ctx);
    expect(ctx.port.over()).toBe(true);
    expect(ctx.s.hook).toEqual([7]);
    expect(f.discard).toEqual([]);
  });
});

// ---- the bosses whose fall ends the fight --------------------------------------------------------------------------

describe("the bosses whose fall ends the fight", () => {
  const named = (foes: Parameters<typeof fakeFight>[0]): string[] => endsTheFight(fakeCtx(fakeFight(foes))).map((f) => f.key);
  it("names the Town over its models, the Hangman over its Hook Car, and the Devil alone; none while another foe stands", () => {
    expect(named([{ key: "company_town", hp: 90, at: "alongside", role: "town" }, { key: "town_model", hp: 16, at: "alongside", role: "model" }])).toEqual(["company_town"]);
    expect(named([{ key: "hangman", hp: 75, at: "alongside", role: "hangman" }, { key: "hook_car", hp: 25, at: "alongside", role: "hook" }])).toEqual(["hangman"]);
    expect(named([{ key: "devil", hp: 170, at: "alongside", role: "devil" }])).toEqual(["devil"]);
    expect(named([{ key: "devil", hp: 170, at: "alongside", role: "devil" }, { key: "heeler", hp: 18, at: "alongside" }])).toEqual([]);
    expect(named([{ key: "heeler", hp: 18, at: "alongside" }])).toEqual([]);
  });
});

// ---- a foe that becomes another ------------------------------------------------------------------------------------

describe("a foe that becomes another as it falls (the Devil, aboard)", () => {
  const strike: Act = { do: "hit", n: 40 };
  const game = gameWith(
    { headbutt: { cost: 0, played: [strike] } },
    {},
    gameOfFoes(
      {
        first_half: { name: "First Half", role: "boss", hp: 40, data: { at: "alongside", role: "devil", then: { foe: "second_half", hp: 30, strength: 6 } }, cycle: [move("Hit", "fist", [hit(5)])] },
        second_half: { name: "Second Half", role: "boss", hp: 1, data: { at: "aboard" }, cycle: [move("Hit", "fist", [hit(5)])] },
      },
      ["first_half"],
    ),
  );

  it("the fight goes on against the other, at its own health and Strength, and is won as that one falls", () => {
    const { s, hand } = fightWith(game, { foes: "second", hand: ["headbutt", "headbutt"] });
    expect(seen(game, s).ifCleared?.text).toContain("Second Half");
    const on = play(s, hand[0]!, 1, game).state;
    const [foe, ...others] = seen(game, on).enemies;
    expect([foe!.name, foe!.hp, foe!.statuses["grit"], others.length]).toEqual(["Second Half", 30, 6, 0]);
    const won = play(on, hand[1]!, foe!.uid as number, game).state;
    expect(won.screen.screen).not.toBe("encounter");
  });

  // Regression (a look at the Devil on Hard, 2026-12-23): the turn that felled him on his horse said nothing of what comes
  // after, and he came to stand on the only carriage the train had.
  it("the turn that fells it says who comes, with how much health and on which carriage; so does a card held over it", () => {
    const held = fightWith(game, { foes: "second", hand: ["headbutt"], cars: ["brace", "brace"] });
    const front = seen(game, held.s).enemies[0]!.uid as number;
    expect(playAhead(game, held.s, `play:${held.hand[0]!}:e${front}`, "")!.arrives).toMatchObject([{ key: "second_half", came: 30, on: 2 }]);
    const guns = gameWith({ rivet_gun: { coupled: [strike] } }, {}, game);
    const { s } = fightWith(guns, { foes: "second", hand: [], cars: ["brace", "rivet_gun"] });
    const { said, state } = endsAsSaid(guns, s, ":hb");
    expect(said.arrives).toMatchObject([{ key: "second_half", came: 30, on: 2 }]);
    expect(Object.keys(trainIn(state, guns).boarders)).toEqual(["2"]);
  });

  it("so its fall is not said to win the fight, and its badge says what comes", () => {
    const { s } = fightWith(game, { foes: "second", hand: [] });
    expect(endsTheFight(ctxOf(read(s, game), trainIn(s, game)))).toEqual([]);
    expect(foeTraitsSay({ at: "alongside", then: { foe: "second_half", hp: 30, strength: 6 } }, () => "the Second Half")).toEqual(["When it falls, the fight isn't over: it climbs aboard your back carriage with 30 health."]);
  });
});

// ---- a hook of a foe's own -------------------------------------------------------------------------------------------

describe("a foe whose hook keeps carriages for another (Her Hook)", () => {
  const [take, wait] = [move("Take", null, [word("hook:rear")]), move("Wait", null, [block(1)])];
  const game = gameWith(
    { headbutt: { cost: 0, played: [{ do: "hit", n: 40 }] } },
    {},
    gameOfFoes(
      {
        widow: { name: "Widow", role: "elite", hp: 30, data: { at: "alongside" }, cycle: [move("Hit", "fist", [hit(5)])] },
        first_hook: { name: "First Hook", role: "regular", hp: 30, data: { at: "alongside", keeps: "widow" }, cycle: [take, wait] },
        second_hook: { name: "Second Hook", role: "regular", hp: 30, data: { at: "alongside", keeps: "widow" }, cycle: [wait, take] },
      },
    ),
  );
  /** Each hook has taken a carriage, a turn apart and the back one first, and the hand holds two hits of 40. */
  const { s, cars } = fightWith(game, { foes: "second", hand: [], cars: ["steam_hammer", "coal_shovel", "rivet_gun"], draw: ["brace", "brace", "brace", "brace", "brace", "headbutt", "headbutt"] });
  const taken = endTurn(endTurn(s, "", game).state, "", game).state;
  const [widow, one, two] = seen(game, taken).enemies.map((e) => e.uid as number);
  const [butt, again] = seen(game, taken).hand.filter((h) => h.name === "Headbutt").map((h) => h.uid as number);
  const stands = (at: GameState) => ({
    held: trainIn(at, game).hook.map(Number),
    strength: (seen(game, at).enemies.find((e) => (e.uid as number) === widow)?.statuses["grit"] as number | undefined) ?? 0,
    dropped: read(at, game).enc.piles.discard.map(Number).filter((u) => cars.map(Number).includes(u)),
  });

  it("holds what it took until it falls itself, and the other has the Strength of what is held then", () => {
    const [, middle, back] = cars.map(Number);
    expect(stands(taken)).toEqual({ held: [back, middle], strength: 2, dropped: [] });
    const first = play(taken, butt!, one!, game).state;
    expect(stands(first)).toEqual({ held: [middle], strength: 1, dropped: [back] });
    expect(stands(play(first, again!, two!, game).state)).toEqual({ held: [], strength: 0, dropped: [back, middle] });
  });

  // Regression (a player's run on Hard, 2026-12-23): one hook took her Brace, and both wore it on the page.
  it("is told apart from the other: each card held has its own holder", () => {
    const view = trainObserve(game, trainIn(taken, game), {}) as { readonly holders: readonly (number | null)[] };
    expect(view.holders).toEqual([one, two]);
    expect((trainObserve(game, trainIn(play(taken, butt!, one!, game).state, game), {}) as typeof view).holders).toEqual([two]);
  });

  it("goes on holding it, and the fight goes on, when the one it works for falls first", () => {
    const alone = play(taken, butt!, widow!, game).state;
    expect([seen(game, alone).enemies.map((e) => e.name), stands(alone).held.length]).toEqual([["First Hook", "Second Hook"], 2]);
    expect(stands(play(alone, again!, one!, game).state).dropped).toHaveLength(1);
  });

  it("says so on its badge, by the other's name", () => {
    expect(foeTraitsSay({ at: "alongside", keeps: "widow" }, () => "the Widow")).toEqual([`It holds each carriage it takes until it falls, and the Widow has ${TRAIN_TUNING.hangmanStep} more Strength for each one held.`]);
    // Regression (the Vultures' own hook, 2026-12-23): "the foe it works for" was said of a bird that works for itself.
    expect(foeTraitsSay({ at: "alongside", keeps: "vulture" }, () => "a Vulture")[0]).toContain("every Vulture has");
  });
});

// ---- a foe that moves twice -----------------------------------------------------------------------------------------

describe("a foe that makes two moves each turn (the Devil)", () => {
  const cycle = [move("Ride", "club", [hit(5)], 2), move("Reach", "reach", [hit(9)]), move("Rest", null, [block(3)])] as const;
  const rows = {
    rider: { name: "Rider", role: "boss", hp: 90, data: { at: "alongside", twice: true }, cycle: [...cycle] },
    walker: { name: "Walker", role: "boss", hp: 90, data: { at: "alongside" }, cycle: [move("Kick", "club", [hit(1)])] },
  } as const;
  const fielding = (room: readonly (keyof typeof rows)[]) => gameWith({ headbutt: { cost: 0, coupled: [{ do: "hit", n: 1 }] } }, {}, gameOfFoes(rows, room));
  const [game, pair] = [fielding(["rider"]), fielding(["rider", "walker"])];
  const start = (g = game) => fightWith(g, { foes: "second", hand: ["headbutt", "brace"], cars: ["headbutt", "headbutt"], draw: ["brace", "brace", "brace", "brace", "brace"] }).s;
  const shows = (s: GameState): string | undefined => seen(game, s).enemies[0]!.intent?.name;

  it("makes the move it shows and the next of its order, with the Strength of the first, and shows the one after, whatever the lever does", () => {
    const s = start();
    expect(shows(s)).toBe("Ride");
    const after = ["", ":hb", ":wo"].map((p) => endTurn(s, p, game).state);
    expect(after.map((x) => [s.run.hp - x.run.hp, shows(x)])).toEqual(Array(3).fill([5 + 9 + 2, "Rest"]));
    // Rest, and Ride again at 7.
    const then = endTurn(after[0]!, "", game).state;
    expect([after[0]!.run.hp - then.run.hp, shows(then)]).toEqual([5 + 2, "Reach"]);
  });

  it("is told before the turn is ended: both moves with their numbers, before the next foe's", () => {
    const s = start(pair);
    const [rider, walker] = seen(pair, s).enemies.map((e) => e.uid as number);
    for (const p of ["", ":hb", ":wo"]) {
      const a = turnAhead(pair, s, p)!;
      expect(a.acts.map((x) => [x.foe, x.move?.name ?? null, x.hits.map((h) => h.amount)])).toEqual([[rider, null, [5]], [rider, "Reach", [11]], [walker, null, [1]]]);
      expect(a.acts[1]!.move!.parts).toEqual([expect.objectContaining({ part: "hit", perHit: 11 })]);
      expect(a.daisy.n).toBe(endTurn(s, p, pair).state.run.hp);
    }
  });

  it("says so on its badge", () => {
    expect(foeTraitsSay({ at: "alongside", twice: true }, () => "")).toEqual(["It makes two moves each turn."]);
  });
});

// ---- a hit Block stops ---------------------------------------------------------------------------------------------

describe("a hit your Block stops completely is heard (Cowcatcher)", () => {
  const fight = (): { readonly f: FakeFight; readonly ctx: TrainCtx } => {
    const f = fakeFight([{ key: "heeler", hp: 18, at: "alongside" }]);
    const ctx = ctxOn(f);
    onFlatcar(ctx, f, 1, addCard(f, 1, "cowcatcher"));
    onFlatcar(ctx, f, 2, addCard(f, 2, "brace"));
    return { f, ctx };
  };

  it("on Daisy or on a carriage, once for each hit, and a cow climbs aboard", () => {
    const { f, ctx } = fight();
    f.block = 12;
    land(ctx, f, { amount: 5, flags: [], source: 100 });
    land(ctx, f, { amount: 7, flags: ["car:rear"], source: 100 });
    expect([ctx.s.cows, f.block, f.hp, ctx.s.cars]).toEqual([{ "1": 2 }, 0, 80, { "1": 1, "2": 2 }]);
  });

  it("not one that any of got past Block, on Daisy, on a carriage, or split between them", () => {
    const { f, ctx } = fight();
    f.block = 4;
    land(ctx, f, { amount: 5, flags: [], source: 100 });
    f.block = 4;
    land(ctx, f, { amount: 5, flags: ["car:rear"], source: 100 });
    f.block = 4;
    land(ctx, f, { amount: 4 + ctx.t.hold + 3, flags: ["car:front"], source: 100 });
    expect([ctx.s.cows, ctx.s.cab, ctx.s.turn.stops]).toEqual([{}, 0, false]);
  });
});
