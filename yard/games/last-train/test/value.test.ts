// The train's value: its fight state in Daisy's health at a search's leaf (the contract's `value`, X4b; synthesis 6.1),
// sized from the rules and checked by behaviour, never by a win rate (X4-contract, "A module's value at the search's
// leaf"). Its parts on a fake fight (the runs' damage, Heat, Drag, a boarder, Block, the cards and energy the runs
// bring, the boiler's clause, a fire, cows, held Cinders, a Flag, a hit never lowering the leaf, the Company Town's
// models), then through the engine on the probe pack: the next run it prices is the engine's next run; with it the
// reference player lays Coal Shovel ahead of Steam Hammer on section 9's turn 1 and a car behind it to take the Drag on
// turn 2, and highballs through Drag 2 where without it it never does; the share of turns it lays a card sits between
// none and all; `runWorth` prices the hooked cards under fork F6's other arms only; and on the Company Town's turn 2 the
// measuring player plays its attacks at the Town.
//
// Each behaviour is an example written as a function of the game, so a break runs the same example on a planted copy.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, Game, GameState, Mechanic, RngKey } from "../../../packages/core/src/index.ts";
import { SCHEMA, cloneState, contentHash, createLog, encSim, encounterKey, endTurnThroughEnemyTurn, initialRun, legalAction, observe, rngKeys, seed, startEncounter, startPlayerTurn, step } from "../../../packages/core/src/index.ts";
import type { BotSpec } from "../../../packages/sim/src/index.ts";
import { evaluate, makeBot, publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import contractCheck from "../../../packages/lint/src/mechanic/contract.ts";
import type { Ctx, Verdict } from "../../../packages/lint/src/types.ts";
import { game } from "../content/index.ts";
import type { CardKey, FightKey } from "../content/keys.ts";
import { EXAMPLE, STARTER, card, fight } from "../content/keys.ts";
import { plan } from "../bible/plan.ts";
import { FOES } from "../content/foes.ts";
import { parsePayload } from "../mechanics/train/payload.ts";
import { runTrain } from "../mechanics/train/run.ts";
import { ctxOf } from "../mechanics/train/port.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import { copyTrain, freshTrain, nothingNext } from "../mechanics/train/turn.ts";
import type { HandRates, Leaf } from "../mechanics/train/value.ts";
import { FOE_ALIVE, FOE_HP, HORIZON, MOST_MET, blockShare, extraPlays, leafOf, playRuns, runsWorth, trainValue } from "../mechanics/train/value.ts";
import type { TrainCtx, TrainRun, TrainState, TrainTuning, Trouble } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import { hit, move } from "../content/foes/rows.ts";
import type { FakeFight } from "./helpers/fake-port.ts";
import { addCard, fakeCtx, fakeFight, fittingHolds, onFlatcar } from "./helpers/fake-port.ts";
import { fightWith, gameWith } from "./helpers/own-cards.ts";
import { gameOfFoes } from "./helpers/own-foes.ts";

const YARD = new URL("../../../", import.meta.url).pathname;
const DEV = seedsOf("dev", 1)[0]!;

// ---- a fake fight ------------------------------------------------------------------------------------------------

/** No hand at all: the runs alone. */
const NO_HAND: HandRates = { dmg: 0, block: 0, cost: 1, draw: 5, plays: 3, spend: 0, perHeat: 0, blast: 0, blastPer: 0 };
/** The starter's hand: Headbutt 6 and Brace 5, half each, three plays of five. */
const STARTER_HAND: HandRates = { ...NO_HAND, dmg: 3, block: 2.5 };

const leafWith = (o: Partial<Leaf> = {}): Leaf => ({ hand: NO_HAND, kept: 0, energy: 3, drawable: 20, foeBlock: {}, flagged: {}, takesMore: 15000, hits: 0, typicalHits: 0, blows: {}, cinders: 0, pan: 0, hp: 80, ...o });

/** A train on a fake fight: the cards on flatcars from 1, a foe of `hp` at `at`. */
function trainOn(cars: readonly CardKey[], o: { readonly hp?: number; readonly at?: Trouble; readonly heat?: number; readonly drag?: number; readonly flatcars?: number; readonly tuning?: Partial<TrainTuning> } = {}): { readonly f: FakeFight; readonly ctx: TrainCtx } {
  const f = fakeFight([{ key: "foe", hp: o.hp ?? 75, at: o.at ?? "ahead" }]);
  const ctx = fakeCtx(f, { flatcars: o.flatcars ?? Math.max(4, cars.length), ...(o.tuning === undefined ? {} : { tuning: o.tuning }) });
  cars.forEach((k, i) => onFlatcar(ctx, f, i + 1, addCard(f, i + 1, k)));
  ctx.s.heat = o.heat ?? 0;
  ctx.s.drag = o.drag ?? 0;
  return { f, ctx };
}

/** A Company Town's model standing at `hp`. */
const MODEL = FOES.town_model.data;
const model = (hp: number) => ({ key: "town_model", hp, at: MODEL.at, role: "model", inWay: MODEL.inWay === true }) as const;

/**
 * A train on a fake Company Town fight: the cards (Headbutt alone by default, at `tier`) on flatcars from 1, the Town at
 * `town` (75) and its `models` ahead of it, and both foes' train data as the pack gives it, so the Town's move builds. It
 * throws no house at half its health unless the test gives it one (`house`, its health).
 */
function townTrain(models: readonly ReturnType<typeof model>[], o: { readonly town?: number; readonly cars?: readonly CardKey[]; readonly tier?: number; readonly house?: number } = {}): { readonly f: FakeFight; readonly ctx: TrainCtx } {
  const { throws, ...builds } = FOES.company_town.data;
  const town = { ...FOES.company_town, data: { ...builds, ...(o.house === undefined ? {} : { throws: { ...throws!, hp: o.house } }) } };
  const f = fakeFight([{ key: "company_town", hp: o.town ?? 75, at: town.data.at, role: "town" }, ...models]);
  const cars = o.cars ?? ["headbutt"];
  const ctx = fakeCtx(f, { flatcars: Math.max(4, cars.length), foes: { company_town: town.data, town_model: MODEL, company_house: FOES.company_house.data } });
  cars.forEach((k, i) => onFlatcar(ctx, f, i + 1, addCard(f, i + 1, k, o.tier ?? 0)));
  return { f, ctx };
}

/** The leaf's own price of the foe and Daisy beside the train's: what the leaf reads with this much foe health. */
const leafTotal = (cars: readonly CardKey[], hp: number, leaf: Leaf): number => -FOE_HP * hp + runsWorth(trainOn(cars, { hp }).ctx, leaf);

describe("a turn that draws no hand, and a foe that joins", () => {
  const worth = (cars: readonly CardKey[], hp: number): number => runsWorth(trainOn(cars, { hp, flatcars: 8 }).ctx, leafWith({ hand: STARTER_HAND, hits: 10, typicalHits: 10 }));

  it("charges a turn with no hand for the plays it goes without, so Look, No Hooves is worth its place behind a long train and not behind a short one", () => {
    const hooves = (cars: readonly CardKey[]): number => worth([...cars, "look_no_hooves"], 300) - worth([...cars, "brace"], 300);
    expect(hooves(["headbutt"])).toBeLessThan(0);
    expect(hooves(["cowcatcher", "headbutt", "headbutt", "slag_shot"])).toBeGreaterThan(0);
  });

  // Regression (the players' count, 2026-12-24): the player coupled Look, No Hooves behind one or two carriages in 21 fights of
  // 36: a train that wears its foe down without a hand, however slowly, was charged for nothing.
  it("charges it for the hand's share of a foe its passes would fell in the end all the same", () => {
    for (const cars of [["headbutt"], ["headbutt", "headbutt"]] as const) expect(worth([...cars, "look_no_hooves"], 60), cars.join()).toBeLessThan(worth(cars, 60));
  });

  it("has a foe that falls ride the coupled You're Hired's train, with its hits on average for its blow", () => {
    const f = fakeFight([{ key: "a", hp: 2, at: "ahead" }, { key: "b", hp: 400, at: "ahead" }]);
    const ctx = fakeCtx(f, { flatcars: 4 });
    (["headbutt", "youre_hired"] as const).forEach((k, i) => onFlatcar(ctx, f, i + 1, addCard(f, i + 1, k)));
    const [first, second] = ctx.port.foes().map((x) => x.uid);
    const dealt = (blow: number): number => playRuns(ctx, leafWith({ blows: { [first!]: blow, [second!]: 5 } })).dealt;
    expect(dealt(0)).toBe((2 + 6) * HORIZON);
    expect(dealt(9)).toBe((2 + 6 + 9) * HORIZON);
  });
});

describe("the copy of the train it plays ahead on", () => {
  it("is the same train, and shares nothing with it but the rules a card left", () => {
    const s: TrainState = {
      ...freshTrain(4, 2),
      cars: { "1": 7 },
      laid: [{ card: 3, flatcar: 2, paid: 1, free: ["a"], from: 0 }],
      lasting: [{ key: "k", by: 3, rule: { do: "while", what: "holds", n: 1 }, till: "fight" }],
      next: { ...nothingNext(), back: [{ card: 9, flatcar: 1 }] },
      blind: [4],
    };
    s.turn.lineup = [7];
    s.turn.landing = { struck: null, none: 0, took: [], gone: [] };
    s.turn.returned = [7];
    s.turn.copied = { "7": 3 };
    s.fight.blockLeft = { turn: 2, n: 5 };
    const copy = copyTrain(s);
    expect(copy).toEqual(s);
    const shared: string[] = [];
    const walk = (a: unknown, b: unknown, path: string): void => {
      if (typeof a !== "object" || a === null || path.endsWith(".rule")) return;
      if (a === b) shared.push(path);
      for (const k of Object.keys(a)) walk((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], `${path}.${k}`);
    };
    walk(s, copy, "train");
    expect(shared).toEqual([]);
  });
});

describe("the train's value on a fake fight: each part priced by the train's own runs", () => {
  it("the runs' damage at the leaf's price of a foe's health, never more than the foe has; a foe the next run fells sheds its standing price", () => {
    // Coal Shovel then Steam Hammer: 16 a run, five runs to fell 75 (four of 16 and the last 11).
    const { ctx } = trainOn(["coal_shovel", "steam_hammer"]);
    expect(playRuns(ctx, leafWith()).runs.map((r) => r.dmg)).toEqual([16, 16, 16, 16, 11]);
    expect(runsWorth(ctx, leafWith())).toBeCloseTo(FOE_HP * 75, 9);
    // The next run fells a foe of 10.
    expect(runsWorth(trainOn(["coal_shovel", "steam_hammer"], { hp: 10 }).ctx, leafWith())).toBeCloseTo(FOE_HP * 10 + FOE_ALIVE, 9);
    // The hand's damage between runs is the hand's: the train is credited only its own share.
    const shared = playRuns(trainOn(["coal_shovel", "steam_hammer"]).ctx, leafWith({ hand: STARTER_HAND }));
    expect(shared.dealt).toBeLessThan(75);
    expect(shared.runs.every((r) => r.dmg === 16 || r === shared.runs.at(-1))).toBe(true);
  });

  it("Heat at what the spenders on the train make of it: none with no spender, a Steam Hammer's 16 for each 2 banked", () => {
    expect(runsWorth(trainOn(["coal_shovel"]).ctx, leafWith())).toBe(0);
    expect(runsWorth(trainOn(["coal_shovel"], { heat: 10 }).ctx, leafWith())).toBe(0);
    expect(runsWorth(trainOn(["steam_hammer"]).ctx, leafWith())).toBe(0);
    // Four banked: two runs of 16, then nothing.
    expect(playRuns(trainOn(["steam_hammer"], { heat: 4 }).ctx, leafWith()).runs.map((r) => r.dmg).slice(0, 3)).toEqual([16, 16, 0]);
    expect(runsWorth(trainOn(["steam_hammer"], { heat: 4 }).ctx, leafWith())).toBeCloseTo(FOE_HP * 32, 9);
  });

  it("Drag at the carriages it stops: Drag 1 stops the Hammer behind the Shovel; a carriage laid behind takes it; past the next run an empty carriage takes it; a felled foe Ahead takes it with him", () => {
    // A full train keeps its Drag: the Hammer never fires.
    expect(runsWorth(trainOn(["coal_shovel", "steam_hammer"], { drag: 1, flatcars: 2 }).ctx, leafWith())).toBe(0);
    // With a free flatcar the next run pays the Drag, and a car laid there takes it after.
    expect(playRuns(trainOn(["coal_shovel", "steam_hammer"], { drag: 1, flatcars: 3 }).ctx, leafWith()).runs.slice(0, 3).map((r) => r.dmg)).toEqual([0, 16, 16]);
    expect(playRuns(trainOn(["coal_shovel", "steam_hammer"], { drag: 2, flatcars: 3 }).ctx, leafWith()).runs.slice(0, 3).map((r) => r.dmg)).toEqual([0, 0, 0]);
    const behind = playRuns(trainOn(["coal_shovel", "steam_hammer", "brace"], { drag: 1, flatcars: 3 }).ctx, leafWith());
    expect(behind.runs.slice(0, 3).map((r) => [r.dmg, r.block])).toEqual([[16, 0], [16, 0], [16, 0]]);
    // The hand fells the foe Ahead after the first run (no run of the Hammer's): the fight is over, the Drag with it.
    const felled = playRuns(trainOn(["coal_shovel", "steam_hammer"], { drag: 1, hp: 9, flatcars: 2 }).ctx, leafWith({ hand: STARTER_HAND }));
    expect(felled.runs).toHaveLength(1);
    expect(felled.dealt).toBe(0);
  });

  it("a boarder at the carriage it stops: the Hammer he stands on activates only once the hand's hits, which land on him first, fell him", () => {
    const f = fakeFight([
      { key: "gang", hp: 75, at: "ahead" },
      { key: "rustler", hp: 30, at: "aboard" },
    ]);
    const ctx = fakeCtx(f, { flatcars: 4 });
    onFlatcar(ctx, f, 1, addCard(f, 1, "coal_shovel"));
    onFlatcar(ctx, f, 2, addCard(f, 2, "steam_hammer"));
    const free = playRuns(ctx, leafWith({ hand: STARTER_HAND }));
    ctx.s.boarders["2"] = 101;
    const boarded = playRuns(ctx, leafWith({ hand: STARTER_HAND }));
    expect(boarded.runs.slice(0, 5).map((r) => r.dmg)).toEqual([0, 0, 0, 0, 16]);
    expect(boarded.dealt).toBeLessThan(free.dealt);
    expect(runsWorth(ctx, leafWith({ hand: STARTER_HAND }))).toBeLessThan(runsWorth({ ...ctx, s: { ...ctx.s, boarders: {} } }, leafWith({ hand: STARTER_HAND })));
  });

  it("the hand's damage carries past a foe it fells to the next foe the train aims at, the Heat it spends and its own plays alike", () => {
    // No car, the front foe at 3 and the next at `next` (A1 r3 verifier, finding 1).
    const twoFoes = (next: number): TrainCtx => fakeCtx(fakeFight([{ key: "front", hp: 3, at: "ahead" }, { key: "next", hp: next, at: "alongside" }]), { flatcars: 4 });
    // Spending 10 banked Heat at 1 a Heat: 3 fells the front foe and 7 lands on the next.
    const banked = twoFoes(75);
    banked.s.heat = 10;
    expect(playRuns(banked, leafWith({ hand: { ...NO_HAND, spend: 10, perHeat: 1 } })).dealt).toBe(10);
    // A play of 10 a turn fells the front foe and the next one at 7 in the first turn, so the copy plays one run.
    expect(playRuns(twoFoes(7), leafWith({ hand: { ...NO_HAND, plays: 1, dmg: 10 } })).runs).toHaveLength(1);
  });

  it("Block at the share of the foes' hits the train's Block meets, the next turn's and a later one's alike, of the price of what the runs leave of their health", () => {
    // Cowcatcher's 3 a run against a foe of 50 the train deals nothing to: half of 6, the most there is of 3, a quarter of 12.
    const cow = trainOn(["cowcatcher"], { hp: 50 }).ctx;
    expect(runsWorth(cow, leafWith({ hits: 6, typicalHits: 6 }))).toBeCloseTo(0.5 * FOE_HP * 50, 9);
    expect(runsWorth(cow, leafWith({ hits: 3, typicalHits: 3 }))).toBeCloseTo(MOST_MET * FOE_HP * 50, 9);
    expect(runsWorth(cow, leafWith({ hits: 0, typicalHits: 12 }))).toBeCloseTo(0.25 * FOE_HP * 50, 9);
    expect(runsWorth(cow, leafWith({ hits: 6, typicalHits: 12 }))).toBeCloseTo(0.375 * FOE_HP * 50, 9);
    expect(runsWorth(cow, leafWith({ hits: 0, typicalHits: 0 }))).toBe(0);
    // A Brace laid behind Coal Shovel and Steam Hammer takes the Drag in the next run and guards in the later ones: half
    // of its share; ahead of the Hammer it guards in both, and the Hammer sits out the next run only.
    const behind = playRuns(trainOn(["coal_shovel", "steam_hammer", "brace"], { drag: 1, flatcars: 4 }).ctx, leafWith({ hits: 8, typicalHits: 8 }));
    const ahead = playRuns(trainOn(["coal_shovel", "brace", "steam_hammer"], { drag: 1, flatcars: 4 }).ctx, leafWith({ hits: 8, typicalHits: 8 }));
    expect([behind.share, ahead.share]).toEqual([0.125, 0.25]);
    expect([behind.runs[0]!.dmg, ahead.runs[0]!.dmg, ahead.runs[1]!.dmg]).toEqual([16, 0, 16]);
    expect(blockShare(3, 6, 99)).toBe(0.5);
    expect(blockShare(9, 6, 99)).toBe(MOST_MET);
    expect(blockShare(-1, 6, 99)).toBe(0);
  });

  it("the energy and cards the runs bring are plays of the hand's average card, whose damage is the train's", () => {
    // Mail Car draws one a run: three fifths of a play of 6 (3.6) a run, beside the hand's own 18; the foe falls in the fifth turn.
    const hand: HandRates = { ...NO_HAND, dmg: 6 };
    expect(extraPlays(hand, 0, 1)).toBeCloseTo(0.6, 9);
    expect(extraPlays(hand, 1, 0)).toBe(1);
    expect(extraPlays(hand, 9, 0)).toBe(2);
    expect(extraPlays({ ...hand, cost: 0 }, 1, 0)).toBe(0);
    const mail = playRuns(trainOn(["mail_car"], { hp: 100 }).ctx, leafWith({ hand }));
    expect(mail.runs.map((r) => r.draws)).toEqual([1, 1, 1, 1, 1]);
    expect(mail.dealt).toBeCloseTo(5 * 0.6 * 6, 9);
    // A run's draw takes only what the piles hold.
    const short = playRuns(trainOn(["mail_car"], { hp: 100 }).ctx, leafWith({ hand, drawable: 2 })).runs.map((r) => r.draws);
    expect(short.slice(0, 2)).toEqual([1, 1]);
    expect(short.slice(2).every((n) => n === 0)).toBe(true);
  });

  it("the health the runs cost: Runaway Boiler's clause on the Heat it leaves at each turn's end, never more than Daisy has", () => {
    // Shovel then Boiler, nothing to spend it: 6, 18, 42, 90 ... Heat at the turn's end, 1 a 5 of it each turn.
    const boiler = trainOn(["coal_shovel", "runaway_boiler"], { hp: 1000 }).ctx;
    const runs = playRuns(boiler, leafWith()).runs;
    expect(runs.slice(0, 4).map((r) => r.hpLost)).toEqual([1, 3, 8, 18]);
    expect(runs).toHaveLength(HORIZON);
    expect(runsWorth(boiler, leafWith({ hp: 30 }))).toBe(-30);
    expect(runsWorth(boiler, leafWith({ hp: 80 }))).toBe(-80);
    // With a Steam Hammer behind it burning 2 a run, the Heat it leaves grows slower: it costs less.
    expect(runsWorth(trainOn(["coal_shovel", "runaway_boiler", "steam_hammer"], { hp: 1000 }).ctx, leafWith({ hp: 1000 }))).toBeGreaterThan(runsWorth(trainOn(["coal_shovel", "runaway_boiler"], { hp: 1000 }).ctx, leafWith({ hp: 1000 })));
  });

  it("a fire: an alight train fires twice in the pass it has left and deals its burn; its cards come back to the hand, where they are worth the plays they would take the place of, so the train is gone", () => {
    const lit = (hp: number, turns: number, cars: readonly CardKey[] = ["coal_shovel", "steam_hammer"]): TrainCtx => {
      const { ctx } = trainOn(cars, { hp });
      ctx.s.alight = Object.fromEntries(cars.map((_, i) => [String(i + 1), turns]));
      return ctx;
    };
    const dmg = (ctx: TrainCtx): number[] => playRuns(ctx, leafWith()).runs.map((r) => r.dmg).slice(0, 4);
    // The Hammer twice, and 3 for each of the two that burn up.
    expect(dmg(lit(1000, 1))).toEqual([2 * 16 + 2 * 3, 0, 0, 0]);
    // With two turn ends left, two such passes.
    expect(dmg(lit(1000, 2))).toEqual([2 * 16, 2 * 16 + 2 * 3, 0, 0]);
    // A long fight loses by the fire what the train would have done, and the more the longer the train.
    const after = (n: number): number => {
      const cars = Array.from({ length: n }, (): CardKey => "headbutt");
      return runsWorth(lit(1000, 1, cars), leafWith()) - runsWorth(trainOn(cars, { hp: 1000 }).ctx, leafWith());
    };
    expect(after(3)).toBeLessThan(0);
    expect(after(8)).toBeLessThan(after(3));
    // A burned-up train is worth what a fight with no train is.
    expect(runsWorth(trainOn([], { hp: 400 }).ctx, leafWith())).toBe(0);
  });

  it("a Flying Switch lays one of the cards that come back, the best carriage of them", () => {
    const { f, ctx } = trainOn(["headbutt", "buckshot"], { hp: 1000 });
    ctx.s.alight = { "1": 1, "2": 1 };
    f.fittings.add("flying_switch");
    // Buckshot's three hits, not the Headbutt's one.
    expect(playRuns(ctx, leafWith()).runs.map((r) => r.dmg).slice(0, 3)).toEqual([2 * (2 + 3) + 2 * 3, 3, 3]);
  });

  it("a Knuckle Coupler lays every card that comes back, and the hand plays on", () => {
    const { f, ctx } = trainOn(["headbutt", "headbutt", "headbutt", "headbutt", "headbutt"], { hp: 1000 });
    ctx.s.alight = { "1": 1, "2": 1, "3": 1, "4": 1, "5": 1 };
    const third = (): number => playRuns(ctx, leafWith()).runs[2]!.dmg;
    expect(third()).toBe(0);
    f.fittings.add("knuckle_coupler");
    expect(third()).toBe(5 * 2);
  });

  it("the Block the foes leave as a turn starts, for a carriage that asks after it then: what the train and the hand made of it, less their hits", () => {
    const { f, ctx } = trainOn(["brace", "sleeping_car"], { hp: 1000 });
    f.block = 3;
    const draws = (hits: number): number[] => playRuns(ctx, leafWith({ hits, typicalHits: hits })).runs.map((r) => r.draws).slice(0, 3);
    // 3 left now; then 2 of the Brace and 2 of its own against 3 or against 4.
    expect([draws(3), draws(4)]).toEqual([[1, 1, 1], [1, 0, 0]]);
  });

  it("cows at what they add to the carriage they ride, and to the next one once theirs burns up", () => {
    const { ctx } = trainOn(["buckshot", "headbutt"], { hp: 1000 });
    ctx.s.cows = { "1": 2 };
    // Buckshot's three hits of 1, each 2 more; the Headbutt's 2.
    expect(playRuns(ctx, leafWith()).runs[0]!.dmg).toBe(3 * 3 + 2);
    ctx.s.alight = { "1": 1 };
    // The two climb back to the Headbutt.
    expect(playRuns(ctx, leafWith()).runs[1]!.dmg).toBe(2 + 2);
  });

  it("the Cinders of the next hand at the health they burn for, less those a carriage burns first; half with Asbestos Gloves", () => {
    const bare = trainOn([], { hp: 100 });
    expect(runsWorth(bare.ctx, leafWith({ cinders: 2 }))).toBe(-2 * bare.ctx.ash.burn);
    const hopper = playRuns(trainOn(["ash_hopper"], { hp: 100 }).ctx, leafWith({ cinders: 2 })).runs[0]!;
    expect([hopper.dmg, hopper.hpLost]).toEqual([2 * 15, 0]);
    bare.f.fittings.add("asbestos_gloves");
    expect(runsWorth(bare.ctx, leafWith({ cinders: 2 }))).toBe(-2 * fittingHolds("asbestos_gloves", "softCinders"));
  });

  it("the cards and energy kept for the next turn are there as it starts, and only then", () => {
    const { ctx } = trainOn(["headbutt"], { hp: 100 });
    ctx.s.next = { ...nothingNext(), draw: 2, energy: 1 };
    expect(playRuns(ctx, leafWith()).runs.slice(0, 2).map((r) => [r.draws, r.energy])).toEqual([[2, 1], [0, 0]]);
    expect(runsWorth(ctx, leafWith({ hand: STARTER_HAND }))).toBeGreaterThan(runsWorth(trainOn(["headbutt"], { hp: 100 }).ctx, leafWith({ hand: STARTER_HAND })));
  });

  it("a Flagged foe takes half again of each hit, while the Flag lasts", () => {
    const { ctx } = trainOn(["rivet_gun"], { hp: 100 });
    expect(playRuns(ctx, leafWith({ flagged: { 100: 1 } })).runs.slice(0, 2).map((r) => r.dmg)).toEqual([4, 3]);
    expect(playRuns(trainOn(["semaphore", "rivet_gun"], { hp: 100 }).ctx, leafWith()).runs.slice(0, 2).map((r) => r.dmg)).toEqual([4, 4]);
  });

  it("the Play line of a card laid is one more of the hand's plays, while a flatcar is free", () => {
    const dealt = (flatcars: number): number => playRuns(trainOn(["milk_it"], { flatcars }).ctx, leafWith({ hand: STARTER_HAND })).dealt;
    expect([dealt(1), dealt(2), dealt(4)]).toEqual([0, STARTER_HAND.dmg, 3 * STARTER_HAND.dmg]);
  });

  // Regression (2026-12-24): no player ever coupled Moove Over; the turns ahead were read without the carriage it has activate.
  it("the best carriage a train moves in a turn activates once more", () => {
    const dealt = (cars: readonly CardKey[]): number => playRuns(trainOn(cars, { hp: 100 }).ctx, leafWith()).runs[1]!.dmg;
    expect([dealt(["brace", "headbutt"]), dealt(["brace", "headbutt", "moove_over"])]).toEqual([2, 4]);
  });

  it("a card the hand plays is heard by the train: a Kitchen Car's 4 for each", () => {
    expect(playRuns(trainOn(["kitchen_car"], { hp: 100 }).ctx, leafWith()).runs[0]!.dmg).toBe(4 * NO_HAND.plays);
  });

  // A1 r2 (the gate's soft lock on the Company Town, dev seed 1000171): the runs credited a car's hits on the Town's
  // models, though the Town builds another as they fall, so a Headbutt car read as 2 a run on its way to the Town.
  it("while the Company Town stands, the runs' hits on its models are the Town's to mend, and the health it pays for the next is taken; the hand's pass them to the Town, and a model the next run fells sheds its standing price; with no model, the next run hits the Town and its next model takes the rest", () => {
    const { hp: first } = FOES.company_town.data.town!;
    const taken = (models: readonly ReturnType<typeof model>[], cars: readonly CardKey[]): number => playRuns(townTrain(models, { cars, town: 150 }).ctx, leafWith()).dealt;
    // A Brace fells nothing: the Town pays for one more model, two stand, and it pays for none after.
    expect(taken([model(16)], ["brace"])).toBe(first);
    // A Headbutt's 2 a run never fell the model of 16, which the Town mends each turn for 2 of its own; and it pays for one more.
    expect(taken([model(16)], ["headbutt"])).toBe(first + 2 * HORIZON);
    // The hand's 9 a turn is the hand's, while the carriage's 2 a run still meets the model, till the Town falls.
    const byHand = playRuns(townTrain([model(16)], { town: 60 }).ctx, leafWith({ hand: STARTER_HAND }));
    expect(byHand.dealt).toBe(first + 2 * (byHand.runs.length - 1));
    expect(playRuns(townTrain([model(2)]).ctx, leafWith()).felled).toBe(1);
    expect(playRuns(townTrain([]).ctx, leafWith()).runs.map((r) => r.dmg)).toEqual([2, ...Array.from({ length: HORIZON - 1 }, () => 0)]);
  });

  // A1 r2 verifier finding 1: the copy's port sent no foe off, so with the Town felled its models stood on, and the copy
  // played every run to HORIZON and charged each one's health; with a Runaway Boiler aboard, the worth near the Town's
  // fall fell by Daisy's whole health.
  it("the copy ends where the fight does: the Town's fall sends its models off, and under fork F6's arm run the engine's fall sends the Hook Car off", () => {
    const hand = { hand: STARTER_HAND };
    const boiler = (models: readonly ReturnType<typeof model>[]): TrainCtx => townTrain(models, { town: 9, cars: ["headbutt", "coal_shovel", "runaway_boiler"] }).ctx;
    const ends = [[], [model(2)], [model(16)], [model(40)]].map((m) => playRuns(boiler(m), leafWith(hand)).runs.length);
    expect(ends).toEqual([1, 1, 1, 1]);
    // No model: the Headbutt's 2 on the Town. A model of 2: the Headbutt fells it. A bigger model takes the Headbutt.
    const worths = [[], [model(2)], [model(16)], [model(40)]].map((m) => runsWorth(boiler(m), leafWith(hand)));
    expect(worths.map((w) => Number(w.toFixed(9)))).toEqual([FOE_HP * 2, FOE_ALIVE, 0, 0]);
    // The Hangman Express at 2 and his Hook Car holding a card: the Headbutt fells the engine and the hook car leaves.
    const f = fakeFight([{ key: "hangman_express", hp: 2, at: "alongside", role: "hangman" }, { key: "hook_car", hp: 25, at: "alongside", role: "hook" }]);
    const ctx = fakeCtx(f, { flatcars: 4, tuning: { hook: "run" } });
    onFlatcar(ctx, f, 1, addCard(f, 1, "headbutt"));
    ctx.s.hook = [addCard(f, 2, "brace")];
    const hooked = playRuns(ctx, leafWith());
    expect([hooked.runs.length, hooked.felled, hooked.dealt]).toEqual([1, 2, 2]);
  });

  // A1 r2 verifier finding 2: a model the copy felled stood again at once with health that never ran out, so no run
  // reached the Town past it. In the engine a felled model is down, the car's next hit lands on the Town, and the Town
  // builds its next model on its own move, one a turn while fewer than two stand, each bigger than the last (foes.ts `town`).
  it("a model a run fells stays down, so the carriage's next hit lands on the Town, as the engine's run does; the Town's next model comes on its move, one a turn, each bigger", () => {
    const heads: CardKey[] = ["headbutt", "headbutt", "headbutt", "headbutt"];
    const engine = townTrain([model(2)], { cars: heads });
    runTrain(engine.ctx, "run");
    const townLeft = engine.f.foes.find((x) => x.role === "town")!.hp;
    const p = playRuns(townTrain([model(2)], { cars: heads }).ctx, leafWith());
    expect([p.runs[0]!.dmg, p.runs[0]!.felled]).toEqual([75 - townLeft, 1]);
    expect(p.runs[0]!.dmg).toBe(6);
    // Its next model takes the next run's 8, and the one after stands beside it: no hit reaches it again.
    expect(p.runs.slice(1, 3).map((r) => r.dmg)).toEqual([0, 0]);
    // Eight Rivet Gun+ carriages, 5 each: the model of 2, then the Town 35. It pays 35 of its 61 for the next: seven
    // hits fell that, and one is the Town's. It pays nothing for a third, and the run after takes the 21 it has left.
    const guns = playRuns(townTrain([model(2)], { cars: Array.from({ length: 8 }, (): CardKey => "rivet_gun"), tier: 1, town: 96 }).ctx, leafWith());
    expect(guns.runs.slice(0, 3).map((r) => r.dmg)).toEqual([35, 5, 21]);
  });

  it("the house the Town throws is run into as the next turn ends: the runs after that hit the Town again", () => {
    // Eight Rivet Gun+ carriages, 5 each. 200 less 40, and 35 for a model. That is felled with one hit left for the Town, and
    // a second would take it to half: it throws its house, and has 90. The house is up while the next run hits, and gone
    // after it. A house left standing would take 30 of the run after.
    const guns = townTrain([], { cars: Array.from({ length: 8 }, (): CardKey => "rivet_gun"), tier: 1, town: 200, house: 30 }).ctx;
    expect(playRuns(guns, leafWith()).runs.map((r) => r.dmg)).toEqual([40, 5, 40, 40, 10]);
  });

  // A1 r2 verifier finding 3: the Block share's price of the fight left read the models' health too, and no test held it.
  it("the train's Block is priced on the Town's health alone: a model's health, small or large, does not change it", () => {
    const leaf = leafWith({ hits: 6, typicalHits: 6 });
    const worth = (m: number): number => runsWorth(townTrain([model(m)], { town: 50, cars: ["cowcatcher"] }).ctx, leaf);
    // What the Town pays for its next model is off the price already.
    const pays = FOES.company_town.data.town!.hp;
    expect(worth(2)).toBeCloseTo(FOE_HP * pays + 0.5 * FOE_HP * (50 - pays), 9);
    expect(worth(40)).toBeCloseTo(FOE_HP * pays + 0.5 * FOE_HP * (50 - pays), 9);
  });

  it("a hit never lowers the leaf: the leaf's price of the foe and the train's worth fall together as the foe's health falls", () => {
    const trains: readonly (readonly CardKey[])[] = [["coal_shovel", "steam_hammer"], ["cowcatcher"], ["mail_car"], ["dining_car"], ["hot_box", "rivet_gun"], ["coal_shovel", "runaway_boiler", "steam_hammer"], []];
    for (const cars of trains)
      for (const hand of [NO_HAND, STARTER_HAND])
        for (const hits of [0, 6, 14]) {
          const leaf = leafWith({ hand, hits, typicalHits: 8 });
          for (let hp = 1; hp < 120; hp++) expect(leafTotal(cars, hp, leaf), `${cars.join("+")} at ${hp}, hits ${hits}`).toBeGreaterThanOrEqual(leafTotal(cars, hp + 1, leaf) - 1e-9);
        }
  });

  it("it reads the fight and writes nothing: the train's state and the fake fight are as they were", () => {
    const { f, ctx } = trainOn(["coal_shovel", "steam_hammer", "salvage_crew", "dining_car"], { heat: 3, drag: 1 });
    const before = JSON.stringify(ctx.s);
    const fight = JSON.stringify({ ...f, cards: [...f.cards], fittings: [...f.fittings] });
    runsWorth(ctx, leafWith({ hand: STARTER_HAND, hits: 6, cinders: 2 }));
    expect(JSON.stringify(ctx.s)).toBe(before);
    expect(JSON.stringify({ ...f, cards: [...f.cards], fittings: [...f.fittings] })).toBe(fight);
  });
});

// ---- the probe pack, through the engine --------------------------------------------------------------------------

const read = (g: Game, s: GameState): EncSim => encSim({ game: g, state: s, log: createLog(false) });
const trainOf = (g: Game, s: GameState): TrainState => read(g, s).enc.mech![TRAIN] as unknown as TrainState;

/** The game with the train swapped for another module (a planted copy). */
const withTrain = (m: Mechanic, g: Game = game): Game => ({ ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, defining: m } } });
const { value: _priced, ...unpriced } = game.rules.mechanics.defining;
/** The pack with a train that states no value: the leaf reads the chassis and the ash alone. */
const blind = withTrain(unpriced as Mechanic);

/** The pack with some of the train's switches set. */
function withTuning(change: Partial<TrainTuning>, g: Game = game): Game {
  const t = g.content.tuning as unknown as { readonly mech: { readonly train: TrainTuning } };
  return { ...g, content: { ...g.content, tuning: { ...g.content.tuning, mech: { ...t.mech, train: { ...t.mech.train, ...change } } } as never } };
}

/** A fight of the pack: the case by key, the deck, the draw pile's first order stated (top first, by deck index from 0), the train's flatcars. */
function fightOf(key: FightKey, deck: readonly CardKey[], o: { readonly g?: Game; readonly order?: readonly number[]; readonly flatcars?: number; readonly hp?: number } = {}): GameState {
  const g = o.g ?? game;
  const at = fight(key);
  const shuffle: RngKey = rngKeys.shuffle(encounterKey(at, null), 1);
  const forced = o.order === undefined ? {} : { [shuffle]: { forced: "order" as const, uids: o.order.map((i) => (i + 1) as CardUid) } };
  const run = initialRun(g, { seed: seed(DEV), difficulty: "regular", deck: deck.map((k) => ({ card: card(k), upgraded: false, tier: 0 })), hp: o.hp ?? 80, forced });
  const r = run.mech?.[TRAIN] as unknown as TrainRun;
  if (o.flatcars !== undefined) run.mech = { ...run.mech, [TRAIN]: { ...r, flatcars: o.flatcars } };
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(g.content), run, screen: { screen: "board" } };
  startEncounter({ game: g, state, log: createLog(false) }, { caseId: at, soured: false, street: null });
  return state;
}

/** A copy of the state, changed. */
function edit(g: Game, s: GameState, change: (es: EncSim, t: TrainState) => void): GameState {
  const c = cloneState(s);
  const es = read(g, c);
  change(es, es.enc.mech![TRAIN] as unknown as TrainState);
  return c;
}

/** One action by its key, which must be legal. */
function act(g: Game, s: GameState, key: string): GameState {
  const l = legalAction(g, s, key);
  if (l === null) throw new Error(`${key} is not legal`);
  const r = step(g, s, l.action);
  if (!r.ok) throw new Error(`${key} was rejected: ${r.rejected.reason}`);
  return r.state;
}

/** The reference player's turn from `s` (or the player `spec` names), played to its end: each key it took, the last its end of the turn. */
function turnOf(g: Game, s: GameState, spec: BotSpec = { bot: "t2" }): { readonly keys: readonly string[]; readonly state: GameState } {
  const player = makeBot(g, spec);
  player.reset();
  const keys: string[] = [];
  let x = s;
  for (let i = 0; i < 20 && x.screen.screen === "encounter"; i++) {
    const d = player.decide(observe(g, x), publicModel(g, x));
    keys.push(d.key);
    x = act(g, x, d.key);
    if (d.key.startsWith("endTurn")) break;
  }
  return { keys, state: x };
}

/** The turn's end a player chose, as its whistle. */
const whistleOf = (keys: readonly string[]) => {
  const end = keys.find((k) => k.startsWith("endTurn:"));
  return end === undefined ? null : parsePayload(end.slice("endTurn:".length));
};

/** Section 9's deck by uid, as the run makes it in its order: Headbutts 1 to 5, Braces 6 to 10, the Shovel 11, the Hammer 12, the crew 13. */
const [SHOVEL, HAMMER] = [11, 12] as const;
/** Section 9's turn 1: four flatcars, the hand Coal Shovel, Steam Hammer, Headbutt, Brace, Brace; the Rail Gang shows "Lay 1 Drag; hit 6". */
const turn1 = (g: Game): GameState => fightOf(EXAMPLE.fight, EXAMPLE.deck, { g, order: [10, 11, 0, 5, 6, 12, 1, 2, 3, 7, 4, 8, 9], flatcars: EXAMPLE.flatcars, hp: EXAMPLE.hp });

/** Example: on section 9's turn 1 the reference player lays Coal Shovel on a flatcar ahead of Steam Hammer's. */
function laysShovelAhead(g: Game): boolean {
  const w = whistleOf(turnOf(g, turn1(g)).keys);
  const shovel = w?.lays.find((l) => l.card === SHOVEL);
  const hammer = w?.lays.find((l) => l.card === HAMMER);
  return shovel !== undefined && hammer !== undefined && shovel.flatcar < hammer.flatcar;
}

/** Section 9's turn 2: turn 1 played as the document plays it (a Brace, then Coal Shovel on flatcar 1 and Steam Hammer on 2), the Rail Gang's Drag 1 on the Hammer, two flatcars free. */
const turn2 = (g: Game): GameState => act(g, act(g, turn1(g), "play:6"), `endTurn:${SHOVEL}@1,${HAMMER}@2`);

/**
 * Example: on section 9's turn 2 the reference player lays a car behind Steam Hammer to take the Drag, so the Hammer
 * fires in turn 3's run (synthesis 9: "the crew now takes the Drag and the hammer runs"; 3.7: what is laid at the back
 * is what sits out).
 */
function takesTheDrag(g: Game): boolean {
  const after = turnOf(g, turn2(g)).state;
  return after.screen.screen === "encounter" && (trainOf(g, after).run.fired[String(HAMMER)] ?? 0) > 0;
}

/**
 * A train held by Drag 2, with nowhere to lay a car behind: Salvage Crew, Steam Hammer and Coal Shovel coupled on its three
 * flatcars, Heat 1, the Rail Gang at 60 showing its Sledgehammer, and a hand of three Headbutts and two Braces. The Shovel
 * is behind the Hammer, so what its Heat is worth comes with the next pass, and only the train's value sees that far.
 */
function heldByDrag(g: Game): GameState {
  const s = turn1(g);
  return edit(g, s, (es, t) => {
    const p = es.enc.piles;
    const all = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard];
    const coupled = [13, HAMMER, SHOVEL] as CardUid[];
    const hand = [1, 2, 3, 6, 7] as CardUid[];
    p.hand = hand.map((uid) => ({ uid, paired: false }));
    p.exhausted = [...coupled];
    p.unseen = all.filter((u) => !hand.includes(u) && !coupled.includes(u));
    p.window = [];
    p.discard = [];
    t.flatcars = 3;
    t.cars = { "1": 13, "2": HAMMER, "3": SHOVEL };
    t.heat = 1;
    t.drag = 2;
    const gang = es.enc.enemies[0]!;
    gang.hp = 60;
    gang.intent = { action: es.game.content.enemies[gang.enemy]!.pattern.actions[1]!.id, hesitate: false };
  });
}

/** Example: held by Drag 2, the reference player highballs. */
const highballsThroughDrag = (g: Game): boolean => (whistleOf(turnOf(g, heldByDrag(g)).keys)?.lever ?? "end") !== "end";

describe("the train's value through the engine, on the probe pack", () => {
  it("it is a finite number and changes nothing, at every state of the fights the greedy player plays, at runWorth 1 and 3", () => {
    for (const key of ["a2_gang", "a1_hangman", "a1_rustlers"] as const) {
      const player = makeBot(game, { bot: "greedy" });
      player.reset();
      let s = fightOf(key, [...STARTER, "coal_shovel", "steam_hammer", "salvage_crew", "dining_car", "cowcatcher"]);
      for (let i = 0; i < 80 && s.screen.screen === "encounter"; i++) {
        const before = JSON.stringify(s);
        const es = read(game, s);
        for (const rw of [1, 3]) expect(Number.isFinite(trainValue(es, trainOf(game, s), rw))).toBe(true);
        expect(JSON.stringify(s)).toBe(before);
        s = act(game, s, player.decide(observe(game, s), publicModel(game, s)).key);
      }
    }
  });

  it("the next run it prices is the engine's own next run: the health it takes and the Block it gives", () => {
    let s = turn1(game);
    let checked = 0;
    for (const payload of [`${SHOVEL}@1,${HAMMER}@2`, "13@4", "", "", ""]) {
      // The leaf: the turn ended and the foes' turn played, before the next turn starts.
      const leaf = cloneState(s);
      const es = read(game, leaf);
      endTurnThroughEnemyTurn(es, payload);
      if (es.enc.outcome !== null) break;
      const t = trainOf(game, leaf);
      const ctx = ctxOf(es, t);
      const dry = playRuns(ctx, leafOf(es, ctx)).runs[0]!;
      const gang = es.enc.enemies[0]!.hp;
      startPlayerTurn(es);
      expect(gang - (es.enc.enemies[0]?.hp ?? 0), `turn ${es.enc.turn}`).toBe(dry.dmg);
      expect(es.enc.player.block, `turn ${es.enc.turn}`).toBe(dry.block);
      checked++;
      s = act(game, s, `endTurn:${payload}`);
    }
    expect(checked).toBeGreaterThanOrEqual(4);
  });

  // The plain search, which sees the turn and no further, finds these two as well: what the value adds is the highball.
  it("section 9's turn 1: the reference player lays Coal Shovel ahead of Steam Hammer with the train's value", () => {
    expect(laysShovelAhead(game)).toBe(true);
  });

  it("section 9's turn 2: with the train's value the reference player lays a carriage behind Steam Hammer to take the Drag", () => {
    expect(takesTheDrag(game)).toBe(true);
  });

  it("held by Drag 2, the reference player highballs with the train's value and never without it", () => {
    expect(highballsThroughDrag(game)).toBe(true);
    expect(highballsThroughDrag(blind)).toBe(false);
  });

  it("the share of turns the reference player lays a card sits between none and all, over the first fights of a run with the owner's three", () => {
    let turns = 0;
    let lays = 0;
    for (const key of ["a1_gate", "a1_heelers", "a2_gang"] as const) {
      const player = makeBot(game, { bot: "t2" });
      player.reset();
      let s = fightOf(key, EXAMPLE.deck, { flatcars: EXAMPLE.flatcars });
      for (let i = 0; i < 200 && s.screen.screen === "encounter"; i++) {
        const d = player.decide(observe(game, s), publicModel(game, s));
        if (d.key.startsWith("endTurn:")) {
          turns++;
          if ((parsePayload(d.key.slice("endTurn:".length))?.lays.length ?? 0) > 0) lays++;
        }
        s = act(game, s, d.key);
      }
    }
    expect(turns).toBeGreaterThan(6);
    expect(lays).toBeGreaterThan(0);
    expect(lays).toBeLessThan(turns);
  });

  it("runWorth prices the hooked cards under fork F6's arms run and carriage, at the shop's price (a starter at the removal's, as a gain), and nothing under the built arm", () => {
    const hooked = (g: Game, keys: readonly CardKey[]) =>
      edit(g, fightOf("a1_hangman", [...STARTER, ...keys], { g }), (_es, t) => {
        t.hook = keys.map((_k, i) => STARTER.length + i + 1);
      });
    const v = (g: Game, s: GameState, rw: number) => trainValue(read(g, s), trainOf(g, s), rw);
    const bare = (g: Game, s: GameState) => edit(g, s, (_es, t) => void (t.hook = []));
    // A scrip at the leaf's price is half a point of health at the pack's prices (a common card 10).
    const scrip = 0.5;
    for (const [hook, flatcar] of [["run", 0], ["flatcar", trainTuning(game).pickUpAtCap]] as const) {
      const g = withTuning({ hook });
      const s = hooked(g, ["steam_hammer", "salvage_crew"]);
      const gap = (rw: number) => v(g, s, rw) - v(g, bare(g, s), rw);
      expect(gap(1)).toBeCloseTo(-(10 + 15 + 2 * flatcar) * scrip, 9);
      expect(gap(3)).toBeCloseTo(3 * gap(1), 9);
      const starter = hooked(g, ["headbutt"]);
      expect(v(g, starter, 1) - v(g, bare(g, starter), 1)).toBeCloseTo((15 - flatcar) * scrip, 9);
    }
    const s = hooked(game, ["steam_hammer"]);
    expect(v(game, s, 3)).toBeCloseTo(v(game, s, 1), 9);
  });

  // T5 r2: the leaf charged each of the Company Town's models its health as fight still to fight, so the search spent its
  // attacks on models the Town replaces at once, each bigger, and the measuring player felled the Town in none of 50
  // fights (promises 18 and 20: the models leave with the Town, and the answer to them is an attack played at it).
  it("while the Company Town stands, what a model lacks is the Town's to mend: the leaf reads a model hurt as the Town hurt by as much", () => {
    const built = act(game, fightOf("a2_town", STARTER), "endTurn:");
    const town = (es: EncSim) => es.enc.enemies.find((e) => e.enemy === "company_town")!;
    const model = (es: EncSim) => es.enc.enemies.find((e) => e.enemy === "town_model")!;
    expect(model(read(game, built)).hp).toBeGreaterThan(0);
    const leaf = (townHp: number, modelHp: number): number =>
      evaluate(
        read(
          game,
          edit(game, built, (es) => {
            town(es).hp = townHp;
            model(es).hp = modelHp;
          }),
        ),
      );
    expect(leaf(100, 4)).toBeCloseTo(leaf(100, 16) + FOE_HP * 12, 6);
    expect(leaf(84, 16)).toBeGreaterThan(leaf(100, 16) + FOE_HP * 12);
  });
});

// Regression: with every hit met, a foe's health cost the leaf nothing, and it ended every turn with its hand full.
describe("a player behind a train that meets every hit", () => {
  it("still fells the foe: 40 health falls to a hand of Headbutts within 10 turns, by the greedy player and the reference one", () => {
    const g = gameOfFoes({ steady: { name: "Hand", role: "regular", hp: 40, data: { at: "alongside" }, cycle: [move("Swing", "fist", [hit(6)])] } }, ["steady"], gameWith({ steam_hammer: { coupled: [{ do: "block", n: 20 }] } }));
    for (const bot of ["greedy", "t2"] as const) {
      let s = fightWith(g, { hand: ["headbutt", "headbutt", "headbutt", "brace"], cars: ["steam_hammer"], draw: ["headbutt", "headbutt"], foes: "second" }).s;
      let turns = 0;
      for (; turns < 10 && s.screen.screen === "encounter"; turns++) s = turnOf(g, s, { bot }).state;
      expect(`${bot}: ${s.screen.screen}, ${s.run.hp} health`).toBe(`${bot}: reward, 80 health`);
    }
  });
});

describe("the breaks, each caught", () => {
  const stamp = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "", contentHash: "", commit: "", load: 0 };
  const ctx: Ctx = { gameId: "last-train", plan, root: YARD, stamp, workers: 1, plant: null };
  const codes = (v: Verdict) => (v.faults ?? []).map((f) => f.code);

  it("break: a value that writes the state it reads, caught by mechanic.contract's probe", async () => {
    const m = game.rules.mechanics.defining;
    const writes: Mechanic = { ...m, value: (es, s, rw) => ((s as unknown as TrainState).heat += 1, m.value!(es, s, rw)) };
    expect(codes(await contractCheck.run(game, ctx))).not.toContain("mechanic.value");
    expect(codes(await contractCheck.run(withTrain(writes), ctx))).toContain("mechanic.value");
  }, 900_000);

  it("break: a value of 0, caught by the behaviour example: no highball through Drag 2", () => {
    const zero = withTrain({ ...game.rules.mechanics.defining, value: () => 0 });
    expect(highballsThroughDrag(zero)).toBe(false);
  });
});
