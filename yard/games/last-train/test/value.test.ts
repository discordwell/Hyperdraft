// The train's value: its fight state in Daisy's health at a search's leaf (the contract's `value`, X4b; synthesis 6.1),
// sized from the rules and checked by behaviour, never by a win rate (X4-contract, "A module's value at the search's
// leaf"). Its parts on a fake fight (the runs' damage, Heat, Drag, a boarder, Block, the cards and energy the runs
// bring, the boiler's clause, a hit never lowering the leaf), then through the engine on the probe pack: the next run it
// prices is the engine's next run; with it the reference player lays Coal Shovel ahead of Steam Hammer on section 9's
// turn 1 where without it it plays them, and highballs through Drag 2 where without it it never does; the share of
// turns it lays a card sits between none and all; and `runWorth` prices the hooked cards under fork F6's other arms only.
//
// Each behaviour is an example written as a function of the game, so a break runs the same example on a planted copy.

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, Game, GameState, Mechanic, RngKey } from "../../../packages/core/src/index.ts";
import { SCHEMA, cloneState, contentHash, createLog, encSim, encounterKey, endTurnThroughEnemyTurn, initialRun, legalAction, observe, rngKeys, seed, startEncounter, startPlayerTurn, step } from "../../../packages/core/src/index.ts";
import { evaluate, makeBot, publicModel, seedsOf } from "../../../packages/sim/src/index.ts";
import contractCheck from "../../../harness/checks/mechanic/contract.check.ts";
import type { Ctx, Verdict } from "../../../harness/checks/types.ts";
import { game } from "../content/index.ts";
import type { CardKey, FightKey } from "../content/keys.ts";
import { EXAMPLE, STARTER, card, fight } from "../content/keys.ts";
import { plan } from "../bible/plan.ts";
import { parsePayload } from "../mechanics/train/payload.ts";
import { ctxOf } from "../mechanics/train/port.ts";
import { trainTuning } from "../mechanics/train/tuning.ts";
import type { HandRates, Leaf } from "../mechanics/train/value.ts";
import { FOE_ALIVE, FOE_HP, HORIZON, blockShare, extraPlays, leafOf, playRuns, runsWorth, trainValue } from "../mechanics/train/value.ts";
import type { TrainCtx, TrainRun, TrainState, TrainTuning, Trouble } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import type { FakeFight } from "./helpers/fake-port.ts";
import { addCard, fakeCtx, fakeFight, onFlatcar } from "./helpers/fake-port.ts";

const YARD = new URL("../../../", import.meta.url).pathname;
const DEV = seedsOf("dev", 1)[0]!;

// ---- a fake fight ------------------------------------------------------------------------------------------------

/** No hand at all: the runs alone. */
const NO_HAND: HandRates = { dmg: 0, block: 0, cost: 1, draw: 5, plays: 3, spend: 0, perHeat: 0, blast: 0, blastPer: 0 };
/** The starter's hand: Headbutt 6 and Brace 5, half each, three plays of five. */
const STARTER_HAND: HandRates = { ...NO_HAND, dmg: 3, block: 2.5 };

const leafWith = (o: Partial<Leaf> = {}): Leaf => ({ hand: NO_HAND, energy: 3, drawable: 20, foeBlock: {}, hits: 0, typicalHits: 0, cinders: 0, hp: 80, ...o });

/** A train on a fake fight: the cards on flatcars from 1, a foe of `hp` at `at`. */
function trainOn(cars: readonly CardKey[], o: { readonly hp?: number; readonly at?: Trouble; readonly heat?: number; readonly drag?: number; readonly flatcars?: number; readonly tuning?: Partial<TrainTuning> } = {}): { readonly f: FakeFight; readonly ctx: TrainCtx } {
  const f = fakeFight([{ key: "foe", hp: o.hp ?? 75, at: o.at ?? "ahead" }]);
  const ctx = fakeCtx(f, { flatcars: o.flatcars ?? Math.max(4, cars.length), ...(o.tuning === undefined ? {} : { tuning: o.tuning }) });
  cars.forEach((k, i) => onFlatcar(ctx, f, i + 1, addCard(f, i + 1, k)));
  ctx.s.heat = o.heat ?? 0;
  ctx.s.drag = o.drag ?? 0;
  return { f, ctx };
}

/** The leaf's own price of the foe and Daisy beside the train's: what the leaf reads with this much foe health. */
const leafTotal = (cars: readonly CardKey[], hp: number, leaf: Leaf): number => -FOE_HP * hp + runsWorth(trainOn(cars, { hp }).ctx, leaf);

describe("the train's value on a fake fight: each part priced by the train's own runs", () => {
  it("the runs' damage at the leaf's price of a foe's health, never more than the foe has; a foe the next run fells sheds its standing price", () => {
    // Coal Shovel then Steam Hammer: 12 a run, seven runs to fell 75 (six of 12 and the last 3).
    const { ctx } = trainOn(["coal_shovel", "steam_hammer"]);
    expect(playRuns(ctx, leafWith()).runs.map((r) => r.dmg)).toEqual([12, 12, 12, 12, 12, 12, 3]);
    expect(runsWorth(ctx, leafWith())).toBeCloseTo(FOE_HP * 75, 9);
    // The next run fells a foe of 10.
    expect(runsWorth(trainOn(["coal_shovel", "steam_hammer"], { hp: 10 }).ctx, leafWith())).toBeCloseTo(FOE_HP * 10 + FOE_ALIVE, 9);
    // The hand's damage between runs is the hand's: the train is credited only its own share.
    const shared = playRuns(trainOn(["coal_shovel", "steam_hammer"]).ctx, leafWith({ hand: STARTER_HAND }));
    expect(shared.dealt).toBeLessThan(75);
    expect(shared.runs.every((r) => r.dmg === 12 || r === shared.runs.at(-1))).toBe(true);
  });

  it("Heat at what the spenders on the train make of it: none with no spender, a Steam Hammer's 12 for each 2 banked", () => {
    expect(runsWorth(trainOn(["coal_shovel"]).ctx, leafWith())).toBe(0);
    expect(runsWorth(trainOn(["coal_shovel"], { heat: 10 }).ctx, leafWith())).toBe(0);
    expect(runsWorth(trainOn(["steam_hammer"]).ctx, leafWith())).toBe(0);
    // Four banked: two runs of 12, then nothing.
    expect(playRuns(trainOn(["steam_hammer"], { heat: 4 }).ctx, leafWith()).runs.map((r) => r.dmg).slice(0, 3)).toEqual([12, 12, 0]);
    expect(runsWorth(trainOn(["steam_hammer"], { heat: 4 }).ctx, leafWith())).toBeCloseTo(FOE_HP * 24, 9);
  });

  it("Drag at the cars it stops: Drag 1 stops the Hammer behind the Shovel; a car laid behind takes it; past the next run a free flatcar takes it; a felled foe Ahead takes it with him", () => {
    // A full train keeps its Drag: the Hammer never fires.
    expect(runsWorth(trainOn(["coal_shovel", "steam_hammer"], { drag: 1, flatcars: 2 }).ctx, leafWith())).toBe(0);
    // With a free flatcar the next run pays the Drag, and a car laid there takes it after.
    expect(playRuns(trainOn(["coal_shovel", "steam_hammer"], { drag: 1, flatcars: 3 }).ctx, leafWith()).runs.slice(0, 3).map((r) => r.dmg)).toEqual([0, 12, 12]);
    expect(playRuns(trainOn(["coal_shovel", "steam_hammer"], { drag: 2, flatcars: 3 }).ctx, leafWith()).runs.slice(0, 3).map((r) => r.dmg)).toEqual([0, 0, 0]);
    const behind = playRuns(trainOn(["coal_shovel", "steam_hammer", "brace"], { drag: 1, flatcars: 3 }).ctx, leafWith());
    expect(behind.runs.slice(0, 3).map((r) => [r.dmg, r.block])).toEqual([[12, 0], [12, 0], [12, 0]]);
    // The hand fells the foe Ahead after the first run (no run of the Hammer's): the fight is over, the Drag with it.
    const felled = playRuns(trainOn(["coal_shovel", "steam_hammer"], { drag: 1, hp: 9, flatcars: 2 }).ctx, leafWith({ hand: STARTER_HAND }));
    expect(felled.runs).toHaveLength(1);
    expect(felled.dealt).toBe(0);
  });

  it("a boarder at the car it stops: the Hammer he stands on fires only once the hand's hits, which land on him first, fell him", () => {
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
    expect(boarded.runs.slice(0, 5).map((r) => r.dmg)).toEqual([0, 0, 0, 0, 12]);
    expect(boarded.dealt).toBeLessThan(free.dealt);
    expect(runsWorth(ctx, leafWith({ hand: STARTER_HAND }))).toBeLessThan(runsWorth({ ...ctx, s: { ...ctx.s, boarders: {} } }, leafWith({ hand: STARTER_HAND })));
  });

  it("Block at the share of the foes' hits the train's Block meets, the next turn's and a later one's alike, of the price of what the runs leave of their health", () => {
    // Cowcatcher's 3 a run against a foe of 50 the train deals nothing to: half of 6, all of 3, a quarter of 12.
    const cow = trainOn(["cowcatcher"], { hp: 50 }).ctx;
    expect(runsWorth(cow, leafWith({ hits: 6, typicalHits: 6 }))).toBeCloseTo(0.5 * FOE_HP * 50, 9);
    expect(runsWorth(cow, leafWith({ hits: 3, typicalHits: 3 }))).toBeCloseTo(FOE_HP * 50, 9);
    expect(runsWorth(cow, leafWith({ hits: 0, typicalHits: 12 }))).toBeCloseTo(0.25 * FOE_HP * 50, 9);
    expect(runsWorth(cow, leafWith({ hits: 6, typicalHits: 12 }))).toBeCloseTo(0.375 * FOE_HP * 50, 9);
    expect(runsWorth(cow, leafWith({ hits: 0, typicalHits: 0 }))).toBe(0);
    // A Brace laid behind Coal Shovel and Steam Hammer takes the Drag in the next run and guards in the later ones: half
    // of its share; ahead of the Hammer it guards in both, and the Hammer sits out the next run only.
    const behind = playRuns(trainOn(["coal_shovel", "steam_hammer", "brace"], { drag: 1, flatcars: 4 }).ctx, leafWith({ hits: 8, typicalHits: 8 }));
    const ahead = playRuns(trainOn(["coal_shovel", "brace", "steam_hammer"], { drag: 1, flatcars: 4 }).ctx, leafWith({ hits: 8, typicalHits: 8 }));
    expect([behind.share, ahead.share]).toEqual([0.125, 0.25]);
    expect([behind.runs[0]!.dmg, ahead.runs[0]!.dmg, ahead.runs[1]!.dmg]).toEqual([12, 0, 12]);
    expect(blockShare(3, 6, 99)).toBe(0.5);
    expect(blockShare(9, 6, 99)).toBe(1);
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
    // Shovel then Boiler, nothing to spend it: 4, 12, 28, 60 ... Heat at the turn's end, 1 a 5 of it each turn.
    const boiler = trainOn(["coal_shovel", "runaway_boiler"], { hp: 1000 }).ctx;
    const runs = playRuns(boiler, leafWith()).runs;
    expect(runs.slice(0, 4).map((r) => r.hpLost)).toEqual([0, 2, 5, 12]);
    expect(runs).toHaveLength(HORIZON);
    expect(runsWorth(boiler, leafWith({ hp: 30 }))).toBe(-30);
    expect(runsWorth(boiler, leafWith({ hp: 80 }))).toBe(-80);
    // With a Steam Hammer behind it burning 2 a run, the Heat it leaves grows slower: it costs less.
    expect(runsWorth(trainOn(["coal_shovel", "runaway_boiler", "steam_hammer"], { hp: 1000 }).ctx, leafWith({ hp: 1000 }))).toBeGreaterThan(runsWorth(trainOn(["coal_shovel", "runaway_boiler"], { hp: 1000 }).ctx, leafWith({ hp: 1000 })));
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

/** The reference player's turn from `s`, played to its end: each key it took, the last its end of the turn. */
function turnOf(g: Game, s: GameState): { readonly keys: readonly string[]; readonly state: GameState } {
  const player = makeBot(g, { bot: "t2" });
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
  return after.screen.screen === "encounter" && (trainOf(g, after).run.fired["2"] ?? 0) > 0;
}

/**
 * A train held by Drag 2 (synthesis 9's turn 3, the Drag reached), with nowhere to lay a car behind: Coal Shovel, Steam
 * Hammer and Salvage Crew coupled on its three flatcars, Heat 2, the Rail Gang at 60 showing its Sledgehammer, and a
 * hand of three Headbutts and two Braces.
 */
function heldByDrag(g: Game): GameState {
  const s = turn1(g);
  return edit(g, s, (es, t) => {
    const p = es.enc.piles;
    const all = [...p.hand.map((h) => h.uid), ...p.window, ...p.unseen, ...p.discard];
    const coupled = [SHOVEL, HAMMER, 13] as CardUid[];
    const hand = [1, 2, 3, 6, 7] as CardUid[];
    p.hand = hand.map((uid) => ({ uid, paired: false }));
    p.exhausted = [...coupled];
    p.unseen = all.filter((u) => !hand.includes(u) && !coupled.includes(u));
    p.window = [];
    p.discard = [];
    t.flatcars = 3;
    t.cars = { "1": SHOVEL, "2": HAMMER, "3": 13 };
    t.heat = 2;
    t.drag = 2;
    const gang = es.enc.enemies[0]!;
    gang.hp = 60;
    gang.intent = { action: es.game.content.enemies[gang.enemy]!.pattern.actions[1]!.id, hesitate: false };
  });
}

/** Example: held by Drag 2, the reference player highballs. */
const highballsThroughDrag = (g: Game): boolean => whistleOf(turnOf(g, heldByDrag(g)).keys)?.highball === true;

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
      const dry = playRuns(ctx, leafOf(es, ctx.port, ctx.data)).runs[0]!;
      const gang = es.enc.enemies[0]!.hp;
      startPlayerTurn(es);
      expect(gang - (es.enc.enemies[0]?.hp ?? 0), `turn ${es.enc.turn}`).toBe(dry.dmg);
      expect(es.enc.player.block, `turn ${es.enc.turn}`).toBe(dry.block);
      checked++;
      s = act(game, s, `endTurn:${payload}`);
    }
    expect(checked).toBeGreaterThanOrEqual(4);
  });

  // The brief asked for "where it plays them without": the plain search lays them too on turn 1, a Brace played and the
  // pair laid (both lines tie at its leaf, 12 damage for 2 energy, and its growth reaches the pair first). What the value
  // adds is the turn after: a car laid behind the Hammer to take the Drag, which the plain search never lays.
  it("section 9's turn 1: the reference player lays Coal Shovel ahead of Steam Hammer with the train's value", () => {
    expect(laysShovelAhead(game)).toBe(true);
  });

  it("section 9's turn 2: with the train's value the reference player lays a car behind Steam Hammer to take the Drag, and without it the Hammer sits out", () => {
    expect(takesTheDrag(game)).toBe(true);
    expect(takesTheDrag(blind)).toBe(false);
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

  it("runWorth prices the hooked cards under fork F6's arms run and flatcar, at the shop's price (a starter at the removal's, as a gain), and nothing under the built arm", () => {
    const hooked = (g: Game, keys: readonly CardKey[]) =>
      edit(g, fightOf("a1_hangman", [...STARTER, ...keys], { g }), (_es, t) => {
        t.hook = keys.map((_k, i) => STARTER.length + i + 1);
      });
    const v = (g: Game, s: GameState, rw: number) => trainValue(read(g, s), trainOf(g, s), rw);
    const bare = (g: Game, s: GameState) => edit(g, s, (_es, t) => void (t.hook = []));
    // A scrip at the leaf's price is a tenth of a point of health at the pack's prices (a common card 50).
    const scrip = 0.1;
    for (const [hook, flatcar] of [["run", 0], ["flatcar", trainTuning(game).pickUpAtCap]] as const) {
      const g = withTuning({ hook });
      const s = hooked(g, ["steam_hammer", "salvage_crew"]);
      const gap = (rw: number) => v(g, s, rw) - v(g, bare(g, s), rw);
      expect(gap(1)).toBeCloseTo(-(50 + 75 + 2 * flatcar) * scrip, 9);
      expect(gap(3)).toBeCloseTo(3 * gap(1), 9);
      const starter = hooked(g, ["headbutt"]);
      expect(v(g, starter, 1) - v(g, bare(g, starter), 1)).toBeCloseTo((75 - flatcar) * scrip, 9);
    }
    const s = hooked(game, ["steam_hammer"]);
    expect(v(game, s, 3)).toBeCloseTo(v(game, s, 1), 9);
  });

  // T5 r2: the leaf charged each of the Company Town's models its health as fight still to fight, so the search spent its
  // attacks on models the Town replaces at once, each bigger, and the measuring player felled the Town in none of 50
  // fights (promises 18 and 20: the models leave with the Town, and the answer to them is an attack played at it).
  it("while the Company Town stands, a model's health is not the fight's: the leaf reads the same with a model hurt or whole, and more with the Town hurt", () => {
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
    expect(leaf(100, 4)).toBeCloseTo(leaf(100, 16), 6);
    expect(leaf(84, 16)).toBeGreaterThan(leaf(100, 16) + FOE_HP * 12);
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
  }, 120_000);

  it("break: a value of 0, caught by the behaviour examples: no car laid to take the Drag on section 9's turn 2, no highball through Drag 2", () => {
    const zero = withTrain({ ...game.rules.mechanics.defining, value: () => 0 });
    expect(takesTheDrag(zero)).toBe(false);
    expect(highballsThroughDrag(zero)).toBe(false);
  });
});
