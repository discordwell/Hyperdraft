// The acts on the fake port (unit `fire`; mechanics/train/acts.ts): promise 14's acts, each of the owner's eight doing
// what his words say when coupled, and every act kind of types.ts `Act` on both faces.

import { describe, expect, it } from "vitest";
import type { CardKey } from "../content/keys.ts";
import { OWNER_KEYS } from "../content/keys.ts";
import { OWNER_WORDS } from "../mechanics/train/cards.ts";
import { doActs, playCard } from "../mechanics/train/acts.ts";
import { happens } from "../mechanics/train/hear.ts";
import { leave, newChain, runTrain } from "../mechanics/train/run.ts";
import { whistle } from "../mechanics/train/whistle.ts";
import { faceWords } from "../mechanics/train/face.ts";
import type { CardData, TrainCtx, TrainTuning, Trouble } from "../mechanics/types.ts";
import { countOf } from "../mechanics/types.ts";
import type { FakeFight } from "./helpers/fake-port.ts";
import { DATA, addCard, fakeCtx, fakeFight, onFlatcar, repeats } from "./helpers/fake-port.ts";

type Foe = { readonly key: string; readonly hp: number; readonly at: Trouble };
const GANG: readonly Foe[] = [{ key: "rail_gang", hp: 75, at: "ahead" }];

function fight(foes: readonly Foe[] = GANG, tuning: Partial<TrainTuning> = {}): { f: FakeFight; ctx: TrainCtx } {
  const f = fakeFight(foes);
  return { f, ctx: fakeCtx(f, { flatcars: 4, tuning }) };
}
const car = (ctx: TrainCtx, f: FakeFight, flatcar: number, uid: number, key: CardKey | "cinder", tier = 0): number => {
  addCard(f, uid, key, tier);
  onFlatcar(ctx, f, flatcar, uid);
  return uid;
};
const held = (f: FakeFight, uid: number, key: CardKey | "cinder", tier = 0): number => {
  addCard(f, uid, key, tier);
  f.hand.push(uid);
  return uid;
};
const hp = (f: FakeFight, foe = 100): number => f.foes.find((x) => x.uid === foe)!.hp;
const hitsBy = (f: FakeFight, card: number): number[] => f.log.flatMap((e) => (e.e === "hit" && e.by === card ? [e.n] : []));
const drew = (f: FakeFight): number => f.log.reduce((n, e) => n + (e.e === "draw" ? e.drew : 0), 0);
/** The kind's train data with its Coupled face replaced at both tiers. */
const withCoupled = (key: CardKey, coupled: CardData["coupled"][0]): CardData => ({ ...DATA.get(key)!, coupled: [coupled, coupled] });

// ---- promise 14: the owner's eight, coupled -------------------------------------------------------------------------

/** Each of the owner's eight on the fake port, doing what `OWNER_WORDS` says. */
const OWNER_ACTS: Readonly<Record<(typeof OWNER_KEYS)[number], () => void>> = {
  // "Generate 3 Heat."
  coal_shovel: () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coal_shovel");
    runTrain(ctx, "run");
    expect(ctx.s.heat).toBe(3);
  },
  // "Spend 2 Heat to deal 16 damage." With 1 Heat it spends none and deals none.
  steam_hammer: () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "steam_hammer");
    ctx.s.heat = 3;
    runTrain(ctx, "run");
    expect([ctx.s.heat, hp(f)]).toEqual([1, 59]);
    runTrain(ctx, "run");
    expect([ctx.s.heat, hp(f)]).toEqual([1, 59]);
  },
  // "Whenever a carriage deals damage, draw a card." A car that deals none draws nothing.
  salvage_crew: () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "headbutt");
    car(ctx, f, 2, 2, "brace");
    car(ctx, f, 3, 3, "salvage_crew");
    f.draws = [addCard(f, 50, "brace"), addCard(f, 51, "brace")];
    runTrain(ctx, "run");
    expect(f.hand).toEqual([50]);
  },
  // "Activate the preceding carriage again."
  double_shift: () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coal_shovel");
    car(ctx, f, 2, 2, "double_shift");
    runTrain(ctx, "run");
    expect([ctx.s.heat, repeats(ctx)]).toEqual([6, 1]);
  },
  // "When this carriage is destroyed, activate every other carriage."
  dead_mans_switch: () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coal_shovel");
    car(ctx, f, 2, 2, "headbutt");
    car(ctx, f, 3, 3, "dead_mans_switch");
    leave(ctx, 3, "discard");
    // Neither had activated this turn, so neither is a repeat.
    expect([ctx.s.heat, hp(f), repeats(ctx)]).toEqual([3, 73, 0]);
  },
  // "Double your Heat. Take 1 damage for every 5 Heat remaining at end of turn."
  runaway_boiler: () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "runaway_boiler");
    ctx.s.heat = 6;
    runTrain(ctx, "run");
    expect(ctx.s.heat).toBe(12);
    whistle(ctx, { lays: [], lever: "end" });
    expect(f.hp).toBe(80 - 2);
  },
  // "Whenever you draw your third card this turn, gain 1 energy." Once a turn.
  dining_car: () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "dining_car");
    car(ctx, f, 2, 2, "mail_car");
    f.draws = [addCard(f, 50, "brace"), addCard(f, 51, "brace")];
    ctx.s.turn.count.drawn = 2;
    runTrain(ctx, "run");
    expect([countOf(ctx.s.turn, "drawn"), f.energy]).toEqual([3, 4]);
    runTrain(ctx, "run");
    expect([countOf(ctx.s.turn, "drawn"), f.energy]).toEqual([4, 4]);
  },
  // "Swap two carriages. Activate both." (the cars either side of it)
  coupling_rod: () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "headbutt");
    car(ctx, f, 2, 2, "coupling_rod");
    car(ctx, f, 3, 3, "coal_shovel");
    runTrain(ctx, "run");
    expect(ctx.s.cars).toEqual({ 1: 3, 2: 2, 3: 1 });
    // Headbutt fired in its turn and again from the rod, a repeat; the shovel fired from the rod, its first, and had no
    // turn of its own after.
    expect([hp(f), ctx.s.heat, repeats(ctx)]).toEqual([71, 3, 1]);
  },
};

describe("promise 14: each of the owner's eight does what his words say when coupled", () => {
  it("covers every card of OWNER_WORDS", () => {
    expect(Object.keys(OWNER_ACTS).sort()).toEqual(Object.keys(OWNER_WORDS).sort());
    expect(Object.keys(OWNER_ACTS).sort()).toEqual([...OWNER_KEYS].sort());
  });
  for (const [key, act] of Object.entries(OWNER_ACTS)) it(`promise 14: ${key} does "${OWNER_WORDS[key as CardKey]}"`, act);
});

// Regression (ask T7-early-rod-ends; the early slice's verifier laid Coupling Rod on flatcar 1 beside Brace and saw no
// swap): at an end of the train a Coupling Rod swapped nothing and activated one car, so the owner's "Swap two carriages.
// Activate both." failed there. At an end it swaps the two cars nearest it and activates both, wherever two other cars
// stand; with one other car it swaps nothing and activates that one.
describe("promise 14: Coupling Rod at an end of the train swaps the two carriages nearest it and activates both", () => {
  it("promise 14: on the front carriage, beside Brace and Headbutt, it swaps them and activates both, and each still has its turn", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coupling_rod");
    car(ctx, f, 2, 2, "brace");
    car(ctx, f, 3, 3, "headbutt");
    runTrain(ctx, "run");
    expect(ctx.s.cars).toEqual({ 1: 1, 2: 3, 3: 2 });
    // Headbutt fires from the rod and again in its turn on flatcar 2; Brace likewise on flatcar 3.
    expect([hp(f), hitsBy(f, 3), repeats(ctx)]).toEqual([71, [2, 2], 2]);
  });

  it("promise 14: on the back carriage it swaps the two carriages ahead of it, after their turns, and activates both", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "brace");
    car(ctx, f, 2, 2, "headbutt");
    car(ctx, f, 4, 3, "coupling_rod");
    runTrain(ctx, "run");
    expect(ctx.s.cars).toEqual({ 1: 2, 2: 1, 4: 3 });
    expect([hp(f), repeats(ctx)]).toEqual([71, 2]);
  });

  // Regression (found with the rule above): a rod fired the two flatcars it swapped by number, after the first one's
  // fire; when that fire was a second rod's, which swapped again, the first rod's next fire landed on whatever stood on
  // the flatcar then, here the first rod itself. "Activate both" fires the two cars it swapped, where they stand.
  it("two rods side by side: the second, activated onto the front carriage, swaps the two nearest it, and the first still activates the two carriages it swapped", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coal_shovel");
    car(ctx, f, 2, 2, "coupling_rod");
    car(ctx, f, 3, 3, "coupling_rod");
    car(ctx, f, 4, 4, "headbutt");
    runTrain(ctx, "run");
    const fires = f.log.flatMap((e) => (e.e === "mech" && e.ev === "fire" ? [e.about?.card ?? 0] : []));
    // The shovel in its turn; the second rod (fired by the first) moves it to flatcar 2 and fires it; the first rod fires
    // it again, being the other car it swapped, and never fires itself; then Headbutt in its turn.
    expect(fires).toEqual([1, 1, 3, 1, 2, 4]);
    expect([ctx.s.cars, ctx.s.heat]).toEqual([{ 1: 3, 2: 1, 3: 2, 4: 4 }, 9]);
  });

  it("with one other carriage it swaps nothing and activates that one", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coupling_rod");
    car(ctx, f, 2, 2, "headbutt");
    runTrain(ctx, "run");
    expect(ctx.s.cars).toEqual({ 1: 1, 2: 2 });
    expect([hp(f), repeats(ctx)]).toEqual([71, 1]);
    expect(f.log.some((e) => e.e === "mech" && e.ev === "swap")).toBe(false);
  });

  // Regression (A1 r1 examples-train finding 2): a swap was never told, so the narration said nothing of two cars changing
  // places and the page's fold kept each car on its old flatcar. Each swap is a `swap` event, about the nearer flatcar,
  // n the other, before the fires it sets off.
  it("tells each swap, the nearer carriage and the other, before the carriages it activates do", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "brace");
    car(ctx, f, 2, 2, "coupling_rod");
    car(ctx, f, 3, 3, "headbutt");
    runTrain(ctx, "run");
    const told = f.log.flatMap((e) => (e.e === "mech" && (e.ev === "swap" || e.ev === "fire") ? [`${e.ev}:${e.n}@${e.about?.flatcar}`] : []));
    expect(told.slice(0, 2)).toEqual(["fire:0@1", "swap:3@1"]);
    expect(ctx.s.cars).toEqual({ 1: 3, 2: 2, 3: 1 });
  });
});

// ---- the act kinds --------------------------------------------------------------------------------------------------

describe("the acts of a Played face", () => {
  it("hits its target, times over, and goes where the train aims once the target falls", () => {
    const { f, ctx } = fight([
      { key: "heeler", hp: 5, at: "alongside" },
      { key: "rail_gang", hp: 75, at: "ahead" },
    ]);
    playCard(ctx, held(f, 1, "buckshot"), 100);
    expect(f.log.filter((e) => e.e === "hit").map((e) => (e.e === "hit" ? [e.foe, e.took] : []))).toEqual([
      [100, 2],
      [100, 2],
      [100, 1],
      [101, 2],
      [101, 2],
    ]);
  });

  it("stops every act once the fight is over", () => {
    const { f, ctx } = fight([{ key: "heeler", hp: 5, at: "alongside" }]);
    playCard(ctx, held(f, 1, "buckshot"), 100);
    expect(hitsBy(f, 1)).toEqual([2, 2, 2]);
  });

  it("spends Heat it has, and does the else without", () => {
    const { f, ctx } = fight([
      { key: "heeler", hp: 30, at: "alongside" },
      { key: "rail_gang", hp: 75, at: "ahead" },
    ]);
    playCard(ctx, held(f, 1, "scalding_jet"), null);
    ctx.s.heat = 2;
    playCard(ctx, held(f, 2, "scalding_jet"), null);
    expect([hp(f, 100), hp(f, 101), ctx.s.heat]).toEqual([30 - 4 - 15, 75 - 4 - 15, 0]);
  });

  it("blasts all the Heat, and a carriage half of it rounded down", () => {
    const { f, ctx } = fight();
    ctx.s.heat = 5;
    playCard(ctx, held(f, 1, "firebox_blast"), 100);
    expect([ctx.s.heat, hp(f)]).toEqual([0, 50]);
    car(ctx, f, 1, 2, "firebox_blast");
    ctx.s.heat = 5;
    runTrain(ctx, "run");
    expect([ctx.s.heat, hp(f)]).toEqual([3, 40]);
  });

  it("rams with all its Block and loses it, a carriage with half of it, rounded down", () => {
    const { f, ctx } = fight();
    f.block = 10;
    playCard(ctx, held(f, 1, "ram"), 100);
    expect([f.block, hp(f)]).toEqual([0, 55]);
    car(ctx, f, 1, 2, "ram");
    runTrain(ctx, "run");
    expect([f.block, hp(f)]).toEqual([0, 55]);
    f.block = 7;
    runTrain(ctx, "run");
    expect([f.block, hp(f)]).toEqual([4, 55 - 9]);
  });

  it("rams with its Block and keeps it (Cow Tipping)", () => {
    const { f, ctx } = fight();
    f.block = 10;
    playCard(ctx, held(f, 1, "cow_tipping"), 100);
    expect([f.block, hp(f)]).toEqual([10, 65]);
    car(ctx, f, 1, 2, "cow_tipping");
    f.block = 7;
    runTrain(ctx, "run");
    expect([f.block, hp(f)]).toEqual([7, 65 - 3]);
  });

  it("spends up to 5 Heat and hits for 5 more, with none to spend too (Steam Hammer)", () => {
    for (const [heat, left, took] of [
      [0, 0, 5],
      [3, 0, 17],
      [7, 2, 25],
    ] as const) {
      const { f, ctx } = fight();
      ctx.s.heat = heat;
      playCard(ctx, held(f, 1, "steam_hammer"), 100);
      expect([ctx.s.heat, 75 - hp(f)], `${heat} Heat`).toEqual([left, took]);
    }
  });

  it("pays for the foe it fells, once, and nothing for one that stands (Well Done)", () => {
    for (const [health, energy, drawn] of [
      [17, 5, 1],
      [18, 3, 0],
    ] as const) {
      const { f, ctx } = fight([
        { key: "heeler", hp: health, at: "alongside" },
        { key: "rail_gang", hp: 75, at: "ahead" },
      ]);
      f.draws = [addCard(f, 50, "brace")];
      playCard(ctx, held(f, 1, "well_done"), 100);
      expect([f.energy, drew(f)], `${health} health`).toEqual([energy, drawn]);
    }
  });

  it("reads its tallies: repeats this turn, cards drawn past the hand, carriages named, Cinders in hand", () => {
    const { f, ctx } = fight();
    ctx.s.turn.count.repeat = 2;
    playCard(ctx, held(f, 1, "flywheel"), 100);
    expect(hp(f)).toBe(75 - 4 - 8);
    ctx.s.turn.count.drawnPast = 3;
    playCard(ctx, held(f, 2, "whistle_stop", 1), 100);
    expect(hp(f)).toBe(63 - 39);
    // Two foes that go for one carriage and one for another: two carriages.
    f.foes[0]!.names = [1, 3];
    f.foes.push({ ...f.foes[0]!, uid: 101, names: [3] });
    car(ctx, f, 1, 3, "armour_plate");
    runTrain(ctx, "run");
    expect(f.block).toBe(8);
    held(f, 4, "cinder");
    held(f, 5, "cinder");
    playCard(ctx, held(f, 6, "spark_shower"), null);
    expect([hp(f), f.burned]).toEqual([24 - 16, [4, 5]]);
  });

  it("burns one Cinder or every one, and does the else with none", () => {
    const { f, ctx } = fight();
    const start = hp(f);
    playCard(ctx, held(f, 1, "clinkers_rake"), 100);
    expect(start - hp(f)).toBe(3);
    held(f, 2, "cinder");
    held(f, 3, "cinder");
    playCard(ctx, held(f, 4, "clinkers_rake"), 100);
    expect([start - hp(f), f.burned]).toEqual([3 + 9, [2]]);
    const before = hp(f);
    playCard(ctx, held(f, 5, "ash_hopper"), 100);
    expect([before - hp(f), f.burned]).toEqual([18, [2, 3]]);
    // T5 r1 finding 11: with no Cinder to burn, the Ash Hopper's Played face still hits.
    playCard(ctx, held(f, 6, "ash_hopper"), 100);
    expect(hp(f)).toBe(before - 18 - 6);
  });

  it("draws, counting every card past the hand, and drops Cinders into the ash pan", () => {
    const { f, ctx } = fight();
    f.draws = [addCard(f, 50, "brace"), addCard(f, 51, "brace")];
    ctx.s.turn.count.drawn = 5;
    playCard(ctx, held(f, 1, "salvage_crew"), null);
    playCard(ctx, held(f, 2, "blowdown"), null);
    expect([countOf(ctx.s.turn, "drawn"), countOf(ctx.s.turn, "drawnPast"), f.pan, f.energy]).toEqual([7, 2, 1, 5]);
  });

  it("reads the last pass between passes: a card for each carriage that hit, Heat for the Heat they made", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "headbutt");
    car(ctx, f, 2, 2, "rivet_gun");
    car(ctx, f, 3, 3, "coal_shovel");
    f.draws = [50, 51, 52, 53].map((u) => addCard(f, u, "brace"));
    runTrain(ctx, "run");
    playCard(ctx, held(f, 4, "salvage_crew"), null);
    expect(drew(f)).toBe(1 + 2);
    playCard(ctx, held(f, 5, "bellows"), null);
    // The pass made 3; Bellows 4 and 1 for each of them.
    expect(ctx.s.heat).toBe(3 + 4 + 3);
    // A played card's Heat is no carriage's: a second reads the same 3.
    playCard(ctx, held(f, 6, "bellows", 1), null);
    expect(ctx.s.heat).toBe(10 + 4 + 6);
  });

  it("triples the Heat, upgraded (Runaway Boiler)", () => {
    const { f, ctx } = fight();
    ctx.s.heat = 4;
    playCard(ctx, held(f, 1, "runaway_boiler", 1), null);
    expect([ctx.s.heat, ctx.s.turn.boilers]).toEqual([12, 1]);
    expect(f.log).toContainEqual({ e: "mech", ev: "heat", n: 8, about: { card: 1 } });
  });

  it("counts itself among the cards played (Kitchen Car)", () => {
    const { f, ctx } = fight();
    playCard(ctx, held(f, 1, "kitchen_car"), 100);
    playCard(ctx, held(f, 2, "brace"), null);
    playCard(ctx, held(f, 3, "kitchen_car"), 100);
    expect(hitsBy(f, 1).concat(hitsBy(f, 3))).toEqual([4, 12]);
  });

  it("hits again if a carriage has repeated this turn (Trip Hammer)", () => {
    const { f, ctx } = fight();
    playCard(ctx, held(f, 1, "trip_hammer"), 100);
    ctx.s.turn.count.repeat = 1;
    playCard(ctx, held(f, 2, "trip_hammer"), 100);
    expect([hitsBy(f, 1), hitsBy(f, 2)]).toEqual([[6], [6, 6]]);
  });

  it("Flags its target, a carriage the foe in the sight, and an upgraded carriage every foe (Semaphore)", () => {
    const { f, ctx } = fight([
      { key: "rail_gang", hp: 75, at: "ahead" },
      { key: "heeler", hp: 20, at: "alongside" },
    ]);
    const flagged = () => f.foes.map((x) => x.flagged);
    playCard(ctx, held(f, 1, "semaphore"), 100);
    expect(flagged()).toEqual([2, 0]);
    car(ctx, f, 1, 2, "semaphore");
    runTrain(ctx, "run");
    expect(flagged()).toEqual([2, 1]);
    car(ctx, f, 1, 3, "semaphore", 1);
    runTrain(ctx, "run");
    expect(flagged()).toEqual([3, 2]);
  });

  it("sets the back carriages alight (Kerosene), and puts cows on the front one, or in the cab with none (Cowhand)", () => {
    const { f, ctx } = fight();
    playCard(ctx, held(f, 1, "cowhand"), 100);
    expect([ctx.s.cab, ctx.s.cows]).toEqual([1, {}]);
    for (const [i, uid] of [11, 12, 13].entries()) car(ctx, f, i + 1, uid, "brace");
    playCard(ctx, held(f, 2, "cowhand", 1), 100);
    expect([ctx.s.cab, ctx.s.cows]).toEqual([1, { 11: 2 }]);
    playCard(ctx, held(f, 3, "kerosene"), null);
    expect(ctx.s.alight).toEqual({ 12: 2, 13: 2 });
  });

  it("highballs from the hand: every carriage runs, Drag is gone, and a Cinder for each drops into the ash pan", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coal_shovel");
    car(ctx, f, 2, 2, "headbutt");
    ctx.s.drag = 2;
    playCard(ctx, held(f, 3, "open_her_up"), null);
    expect([ctx.s.heat, hp(f), ctx.s.drag, ctx.s.turn.highballed, f.pan, f.energy]).toEqual([3, 73, 0, 1, 2, 3]);
  });

  it("highballs clean, upgraded: nothing drops into the ash pan", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coal_shovel");
    playCard(ctx, held(f, 3, "open_her_up", 1), null);
    expect([ctx.s.heat, ctx.s.turn.highballed, f.pan]).toEqual([3, 1, 0]);
  });

  it("activates the back carriage, knocks it loose, swaps the ends, and uncouples it to the hand", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coal_shovel");
    car(ctx, f, 3, 2, "headbutt");
    playCard(ctx, held(f, 3, "double_shift"), null);
    expect(hp(f)).toBe(73);
    playCard(ctx, held(f, 4, "coupling_rod"), null);
    expect([ctx.s.cars, ctx.s.heat, hp(f)]).toEqual([{ 1: 2, 3: 1 }, 3, 71]);
    playCard(ctx, held(f, 5, "cut_loose"), null);
    expect([ctx.s.cars, f.hand.includes(1), f.energy]).toEqual([{ 1: 2 }, true, 4]);
    playCard(ctx, held(f, 6, "dead_mans_switch"), null);
    expect([ctx.s.cars, f.discard]).toEqual([{}, [2]]);
  });

  // T4 r1 verifier, finding 12: Cut Loose cost 0 and gave its energy with no car to uncouple, free energy on an empty
  // train. Its energy comes with the car it takes off, at both tiers, and its words say so.
  it("gives Cut Loose's energy only when a carriage comes off", () => {
    for (const tier of [0, 1] as const) {
      const { f, ctx } = fight();
      const energy = f.energy;
      playCard(ctx, held(f, 9, "cut_loose", tier), null);
      expect(f.energy, `tier ${tier}, an empty train`).toBe(energy);
      car(ctx, f, 1, 1, "brace");
      playCard(ctx, held(f, 10, "cut_loose", tier), null);
      expect([ctx.s.cars, f.hand.includes(1), f.energy - energy]).toEqual([{}, true, tier + 1]);
    }
    expect(faceWords(DATA.get("cut_loose")!.played[0], "played")).toBe("Uncouple your back carriage to your hand. If you do, gain 1 energy.");
  });
});

describe("the acts of a Coupled face", () => {
  it("lands each hit where the train aims, read at the hit", () => {
    const { f, ctx } = fight([
      { key: "heeler", hp: 20, at: "alongside" },
      { key: "rail_gang", hp: 2, at: "ahead" },
    ]);
    car(ctx, f, 1, 1, "headbutt");
    car(ctx, f, 2, 2, "rivet_gun");
    runTrain(ctx, "run");
    // The weakest first: the headbutt fells the Gang, and the rivets go on to the heeler.
    expect([hp(f, 101), hp(f, 100), ctx.s.lastRun]).toEqual([0, 17, { 1: 2, 2: 3 }]);
  });

  it("carries a hit past its foe's health to the next foe only under overflow: carry", () => {
    const foes: readonly Foe[] = [
      { key: "town_model", hp: 5, at: "alongside" },
      { key: "town_model", hp: 30, at: "alongside" },
    ];
    for (const [overflow, second] of [
      ["none", 30],
      ["carry", 30 - (16 - 5)],
    ] as const) {
      const { f, ctx } = fight(foes, { overflow });
      car(ctx, f, 1, 1, "steam_hammer");
      ctx.s.heat = 2;
      runTrain(ctx, "run");
      expect([hp(f, 100), hp(f, 101)]).toEqual([0, second]);
    }
  });

  it("makes Heat: Bellows reads the carriage ahead, Big Stack lifts the first carriage's, Stoker's Pride doubles every carriage's", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "brace");
    car(ctx, f, 2, 2, "bellows");
    runTrain(ctx, "run");
    expect(ctx.s.heat).toBe(4);
    car(ctx, f, 1, 3, "coal_shovel");
    car(ctx, f, 3, 4, "stokers_pride");
    f.fittings.add("big_stack");
    ctx.s.heat = 0;
    runTrain(ctx, "run");
    // Shovel 3 and Big Stack 1, twice; Bellows 4 and 4 for the shovel's, twice; Stoker's Pride its own 2, twice. Each carriage's by its card.
    expect([ctx.s.heat, ctx.s.run.heatBy]).toEqual([28, { 3: 8, 2: 16, 4: 4 }]);
  });

  // T4 r1 verifier, finding 3: reading the car behind passed the test above, where the car behind had made Heat too. Here
  // only the car behind has made Heat when Bellows activates, so only the car ahead's reading gives 3.
  it("Bellows reads the carriage ahead of it, not the carriage behind", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coal_shovel");
    car(ctx, f, 2, 2, "brace");
    const bellows = car(ctx, f, 3, 3, "bellows");
    const behind = car(ctx, f, 4, 4, "coal_shovel");
    ctx.s.run.heatBy[behind] = 3;
    runTrain(ctx, "run");
    // The shovel in front 3, Bellows 4 (the brace ahead made none), the shovel behind 3 on what it had.
    expect([ctx.s.heat, ctx.s.run.heatBy[bellows]]).toEqual([3 + 4 + 3, 4]);
  });

  // Regression (a player's look, 2026-12-21): Open Her Up ran every carriage again and a Flywheel counted none of them.
  it("a coupled Flywheel counts the carriages that have activated again since it last did, each once, and in a highball that is all of them", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "brace");
    car(ctx, f, 2, 2, "double_shift");
    const fly = car(ctx, f, 3, 3, "flywheel");
    runTrain(ctx, "run");
    runTrain(ctx, "highball");
    // The pass: Brace again by Double Shift, 1. The highball: Brace, Double Shift, Brace once more and the Flywheel itself, 4 more.
    expect([hitsBy(f, fly), repeats(ctx)]).toEqual([[5 * 1, 5 * 4], 5]);
  });

  it("uncouples the carriage behind it to the hand, and the run goes on without it", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "cut_loose");
    car(ctx, f, 3, 2, "headbutt");
    runTrain(ctx, "run");
    expect([ctx.s.cars, f.hand, hp(f)]).toEqual([{ 1: 1 }, [2], 75]);
  });

  // Fork hopper, closed on `every` by T5 r1: the coupled Ash Hopper burns every Cinder in the hand each pass.
  it("burns every Cinder in the hand each time, and drops one into the ash pan", () => {
    const { f, ctx } = fight();
    held(f, 10, "cinder");
    held(f, 11, "cinder");
    car(ctx, f, 1, 1, "ash_hopper");
    car(ctx, f, 2, 2, "blowdown");
    runTrain(ctx, "run");
    expect([hp(f), f.burned, f.pan, f.energy]).toEqual([75 - 2 * 15, [10, 11], 1, 4]);
  });

  it("draws once for each time a carriage activates and deals damage, never for a played card's", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "headbutt");
    car(ctx, f, 2, 2, "rivet_gun");
    car(ctx, f, 3, 3, "salvage_crew");
    f.draws = [50, 51, 52].map((u) => addCard(f, u, "brace"));
    playCard(ctx, held(f, 4, "headbutt"), 100);
    runTrain(ctx, "run");
    expect(drew(f)).toBe(2);
  });

  it("hears the third card past the hand under the dining-car fork's other arm", () => {
    const { f, ctx } = fight();
    const dining = withCoupled("dining_car", [{ do: "on", hears: "drawnPast", nth: [3], then: [{ do: "energy", n: 1 }] }]);
    const c = { ...ctx, data: (k: string) => (k === "dining_car" ? dining : ctx.data(k)) };
    car(c, f, 1, 1, "dining_car");
    f.draws = [50, 51, 52].map((u) => addCard(f, u, "brace"));
    happens(c, "drawn", {}, newChain("hand"));
    expect(f.energy).toBe(3);
    doActs(c, [{ do: "draw", n: 3 }], { face: "played", card: 2, target: null });
    expect(f.energy).toBe(4);
  });

  it("does nothing for a coupled highball: a run starts no run", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coal_shovel");
    doActs(ctx, [{ do: "highball" }], { face: "coupled", card: 1, flatcar: 1, activated: false, by: null, root: 1, heard: false });
    expect([ctx.s.heat, ctx.s.turn.highballed]).toEqual([0, 0]);
  });

  it("blasts at 8 Heat or more, its own 2 with them, and does nothing under it (Well Done)", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "well_done");
    ctx.s.heat = 5;
    runTrain(ctx, "run");
    expect([ctx.s.heat, hp(f)]).toEqual([7, 75]);
    ctx.s.heat = 6;
    runTrain(ctx, "run");
    expect([ctx.s.heat, hp(f)]).toEqual([0, 75 - 40]);
  });

  it("sets alight the carriage ahead, and upgraded the ones either side (Kerosene); one alight already keeps its count", () => {
    for (const [tier, lit] of [
      [0, { 1: 2 }],
      [1, { 1: 2, 3: 2 }],
    ] as const) {
      const { f, ctx } = fight();
      car(ctx, f, 1, 1, "brace");
      car(ctx, f, 2, 2, "kerosene", tier);
      car(ctx, f, 3, 3, "brace");
      runTrain(ctx, "run");
      expect(ctx.s.alight, `tier ${tier}`).toEqual(lit);
      ctx.s.alight["1"] = 1;
      runTrain(ctx, "run");
      expect(ctx.s.alight["1"], `tier ${tier}`).toBe(1);
    }
  });
});

// ---- "twice", and "again" -------------------------------------------------------------------------------------------

describe("an act that activates twice asks once: a card still sets a carriage activating once in a chain", () => {
  const fires = (f: FakeFight): number[] => f.log.flatMap((e) => (e.e === "mech" && e.ev === "fire" ? [e.about?.card ?? 0] : []));

  it("Double Shift, upgraded, activates the carriage ahead twice, and one behind another gives no more than that", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "brace");
    car(ctx, f, 2, 2, "double_shift", 1);
    runTrain(ctx, "run");
    expect([fires(f), repeats(ctx)]).toEqual([[1, 1, 1, 2], 2]);
    const two = fight();
    car(two.ctx, two.f, 1, 1, "brace");
    car(two.ctx, two.f, 2, 2, "double_shift", 1);
    car(two.ctx, two.f, 3, 3, "double_shift", 1);
    runTrain(two.ctx, "run");
    // The first in its turn: Brace twice. The second sets the first going twice, in one chain: Brace twice in it, not four times.
    expect(fires(two.f)).toEqual([1, 1, 1, 2, 1, 1, 2, 2, 3]);
  });

  it("Dead Man's Switch, upgraded, activates every other carriage, and then every one again", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "brace");
    car(ctx, f, 2, 2, "headbutt");
    car(ctx, f, 3, 3, "dead_mans_switch", 1);
    leave(ctx, 3, "discard");
    expect(fires(f)).toEqual([1, 2, 1, 2]);
  });

  it("Coupling Rod, upgraded, activates the one now nearer the locomotive once more", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "brace");
    car(ctx, f, 2, 2, "coupling_rod", 1);
    car(ctx, f, 3, 3, "headbutt");
    runTrain(ctx, "run");
    // Brace in its turn; the swap puts Headbutt in front: Headbutt, Brace, then Headbutt again.
    expect([fires(f), ctx.s.cars]).toEqual([[1, 3, 1, 3, 2], { 1: 3, 2: 2, 3: 1 }]);
    expect(f.block).toBe(4);
  });

  it("Trip Hammer activates once more for the first card played each turn, upgraded for the first two, each a repeat", () => {
    for (const tier of [0, 1] as const) {
      const { f, ctx } = fight();
      car(ctx, f, 1, 1, "trip_hammer", tier);
      runTrain(ctx, "run");
      for (const uid of [2, 3, 4]) playCard(ctx, held(f, uid, "brace"), null);
      expect([hitsBy(f, 1).length, repeats(ctx)], `tier ${tier}`).toEqual([2 + tier, 1 + tier]);
    }
  });
});

// ---- what a carriage hears ------------------------------------------------------------------------------------------

describe("what a carriage hears", () => {
  it("hears a card played once that card's effect is done, the first card of the turn too (Kitchen Car)", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "kitchen_car");
    playCard(ctx, held(f, 2, "headbutt"), 100);
    playCard(ctx, held(f, 3, "brace"), null);
    expect(f.log.flatMap((e) => (e.e === "hit" ? [[e.by, e.n]] : []))).toEqual([
      [2, 6],
      [1, 4],
      [1, 4],
    ]);
  });

  it("a carriage a foe stands on hears no card", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "kitchen_car");
    ctx.s.boarders["1"] = 100;
    playCard(ctx, held(f, 2, "brace"), null);
    expect(hp(f)).toBe(75);
  });

  it("Salvage Crew draws for damage a carriage deals outside a pass: a Kitchen Car's, a Powder Car's as it goes", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "kitchen_car");
    car(ctx, f, 2, 2, "salvage_crew");
    car(ctx, f, 3, 3, "powder_car");
    f.draws = [50, 51, 52].map((u) => addCard(f, u, "brace"));
    playCard(ctx, held(f, 4, "brace"), null);
    expect(drew(f)).toBe(1);
    leave(ctx, 3, "discard");
    expect([hp(f), drew(f)]).toEqual([75 - 4 - 18, 2]);
  });

  it("hears each Cinder a card burns, once for each (Ash Blanket)", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "ash_blanket");
    held(f, 10, "cinder");
    held(f, 11, "cinder");
    playCard(ctx, held(f, 2, "ash_hopper"), 100);
    expect(f.block).toBe(12);
    expect(f.log.filter((e) => e.e === "mech" && e.ev === "burned")).toEqual([10, 11].map((card) => ({ e: "mech", ev: "burned", n: 1, about: { card } })));
  });
});

// ---- cows -----------------------------------------------------------------------------------------------------------

describe("cows add 1 each to every damage and Block number their carriage prints, each time", () => {
  /** What one activation of the kind does with these cows aboard, after `set`: the damage of each hit, and the Block gained. */
  const once = (key: CardKey, cows: number, set: (ctx: TrainCtx, f: FakeFight) => void = () => {}): { readonly hits: number[]; readonly block: number } => {
    const { f, ctx } = fight([{ key: "rail_gang", hp: 500, at: "ahead" }]);
    car(ctx, f, 1, 1, key);
    if (cows > 0) ctx.s.cows["1"] = cows;
    set(ctx, f);
    f.log.length = 0;
    runTrain(ctx, "run");
    return { hits: hitsBy(f, 1), block: f.log.reduce((n, e) => n + (e.e === "block" ? Math.max(0, e.n) : 0), 0) };
  };

  it("one hit, three hits, Block", () => {
    expect(once("headbutt", 4).hits).toEqual([6]);
    expect(once("buckshot", 4).hits).toEqual([5, 5, 5]);
    expect(once("brace", 4).block).toBe(6);
  });

  it("each of a count, before it is counted", () => {
    expect(once("whistle_stop", 2, (c) => (c.s.turn.count.drawnPast = 3)).hits).toEqual([(8 + 2) * 3]);
    // Armour Plate prints two numbers: 2, and 3 for each of two carriages named.
    expect(once("armour_plate", 2, (_c, f) => (f.foes[0]!.names = [1, 2])).block).toBe(2 + 2 + (3 + 2) * 2);
  });

  it("each Heat of a blast, and each Block a ram loses", () => {
    expect(once("firebox_blast", 1, (c) => (c.s.heat = 6)).hits).toEqual([3 * 6]);
    expect(once("ram", 1, (_c, f) => (f.block = 6)).hits).toEqual([3 * 4]);
  });

  it("a ram that loses no Block, once, with no Block too", () => {
    expect(once("cow_tipping", 3, (_c, f) => (f.block = 10)).hits).toEqual([5 + 3]);
    expect(once("cow_tipping", 3).hits).toEqual([3]);
  });

  it("no Heat, no cards, no energy, and nothing of a card played from the hand", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coal_shovel");
    ctx.s.cows["1"] = 5;
    runTrain(ctx, "run");
    playCard(ctx, held(f, 2, "headbutt"), 100);
    expect([ctx.s.heat, hp(f)]).toEqual([3, 69]);
  });

  it("a cow a carriage takes aboard counts from its next activation (Cowhand)", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "cowhand");
    runTrain(ctx, "run");
    runTrain(ctx, "run");
    expect([hitsBy(f, 1), ctx.s.cows]).toEqual([[2, 3], { 1: 2 }]);
  });
});
