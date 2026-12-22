// The acts on the fake port (unit `fire`; mechanics/train/acts.ts): promise 14's acts, each of the owner's eight doing
// what his words say when coupled, and every act kind of types.ts `Act` on both faces.

import { describe, expect, it } from "vitest";
import type { CardKey } from "../content/keys.ts";
import { OWNER_KEYS } from "../content/keys.ts";
import { OWNER_WORDS } from "../mechanics/train/cards.ts";
import { doActs, hear, playCard } from "../mechanics/train/acts.ts";
import { leave, runTrain } from "../mechanics/train/run.ts";
import { whistle } from "../mechanics/train/whistle.ts";
import { faceWords } from "../mechanics/train/words.ts";
import type { CardData, TrainCtx, TrainTuning, Trouble } from "../mechanics/types.ts";
import type { FakeFight } from "./helpers/fake-port.ts";
import { DATA, addCard, fakeCtx, fakeFight, onFlatcar } from "./helpers/fake-port.ts";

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
  // "Generate 2 Heat."
  coal_shovel: () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coal_shovel");
    runTrain(ctx, "run");
    expect(ctx.s.heat).toBe(2);
  },
  // "Spend 2 Heat to deal 12 damage." With 1 Heat it spends none and deals none.
  steam_hammer: () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "steam_hammer");
    ctx.s.heat = 3;
    runTrain(ctx, "run");
    expect([ctx.s.heat, hp(f)]).toEqual([1, 63]);
    runTrain(ctx, "run");
    expect([ctx.s.heat, hp(f)]).toEqual([1, 63]);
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
    expect([ctx.s.heat, ctx.s.run.repeats]).toEqual([4, 1]);
  },
  // "When this carriage is destroyed, activate every other carriage."
  dead_mans_switch: () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coal_shovel");
    car(ctx, f, 2, 2, "headbutt");
    car(ctx, f, 3, 3, "dead_mans_switch");
    leave(ctx, 3, "discard");
    // Neither had activated this turn, so neither is a repeat.
    expect([ctx.s.heat, hp(f), ctx.s.run.repeats]).toEqual([2, 73, 0]);
  },
  // "Double your Heat. Take 1 damage for every 5 Heat remaining at end of turn."
  runaway_boiler: () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "runaway_boiler");
    ctx.s.heat = 6;
    runTrain(ctx, "run");
    expect(ctx.s.heat).toBe(12);
    whistle(ctx, { lays: [], highball: false });
    expect(f.hp).toBe(80 - 2);
  },
  // "Whenever you draw your third card this turn, gain 1 energy." Once a turn.
  dining_car: () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "dining_car");
    car(ctx, f, 2, 2, "mail_car");
    f.draws = [addCard(f, 50, "brace"), addCard(f, 51, "brace")];
    ctx.s.turn.drawn = 2;
    runTrain(ctx, "run");
    expect([ctx.s.turn.drawn, f.energy]).toEqual([3, 4]);
    runTrain(ctx, "run");
    expect([ctx.s.turn.drawn, f.energy]).toEqual([4, 4]);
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
    expect([hp(f), ctx.s.heat, ctx.s.run.repeats]).toEqual([71, 2, 1]);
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
    expect([hp(f), hitsBy(f, 3), ctx.s.run.repeats]).toEqual([71, [2, 2], 2]);
  });

  it("promise 14: on the back carriage it swaps the two carriages ahead of it, after their turns, and activates both", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "brace");
    car(ctx, f, 2, 2, "headbutt");
    car(ctx, f, 4, 3, "coupling_rod");
    runTrain(ctx, "run");
    expect(ctx.s.cars).toEqual({ 1: 2, 2: 1, 4: 3 });
    expect([hp(f), ctx.s.run.repeats]).toEqual([71, 2]);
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
    expect([ctx.s.cars, ctx.s.heat]).toEqual([{ 1: 3, 2: 1, 3: 2, 4: 4 }, 6]);
  });

  it("with one other carriage it swaps nothing and activates that one", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coupling_rod");
    car(ctx, f, 2, 2, "headbutt");
    runTrain(ctx, "run");
    expect(ctx.s.cars).toEqual({ 1: 1, 2: 2 });
    expect([hp(f), ctx.s.run.repeats]).toEqual([71, 1]);
    expect(f.log.some((e) => e.e === "mech" && e.ev === "swap")).toBe(false);
  });

  // Regression (A1 r1 examples-train finding 2): a swap was never told, so the narration said nothing of two cars changing
  // places and the page's fold kept each car on its old flatcar. Each swap is a `swap` event, about the nearer flatcar,
  // n the other, before the fires it sets off.
  it("tells each swap, the nearer carriage and the other, before the carriages it activates activate", () => {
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
    playCard(ctx, held(f, 1, "rivet_gun"), 100);
    expect(f.log.filter((e) => e.e === "hit").map((e) => (e.e === "hit" ? [e.foe, e.took] : []))).toEqual([
      [100, 3],
      [100, 2],
      [101, 3],
    ]);
  });

  it("stops every act once the fight is over", () => {
    const { f, ctx } = fight([{ key: "heeler", hp: 5, at: "alongside" }]);
    playCard(ctx, held(f, 1, "rivet_gun"), 100);
    expect(hitsBy(f, 1)).toEqual([3, 3]);
  });

  it("spends Heat it has, and does the else without", () => {
    const { f, ctx } = fight([
      { key: "heeler", hp: 30, at: "alongside" },
      { key: "rail_gang", hp: 75, at: "ahead" },
    ]);
    playCard(ctx, held(f, 1, "scalding_jet"), null);
    ctx.s.heat = 2;
    playCard(ctx, held(f, 2, "scalding_jet"), null);
    expect([hp(f, 100), hp(f, 101), ctx.s.heat]).toEqual([20, 65, 0]);
  });

  it("blasts all the Heat, and a carriage half of it rounded down", () => {
    const { f, ctx } = fight();
    ctx.s.heat = 5;
    playCard(ctx, held(f, 1, "firebox_blast"), 100);
    expect([ctx.s.heat, hp(f)]).toEqual([0, 60]);
    car(ctx, f, 1, 2, "firebox_blast");
    ctx.s.heat = 5;
    runTrain(ctx, "run");
    expect([ctx.s.heat, hp(f)]).toEqual([3, 54]);
  });

  it("rams with all its Block, or with the Block the carriage loses and none without it", () => {
    const { f, ctx } = fight();
    f.block = 10;
    playCard(ctx, held(f, 1, "ram"), 100);
    expect([f.block, hp(f)]).toEqual([0, 60]);
    car(ctx, f, 1, 2, "ram");
    f.block = 4;
    runTrain(ctx, "run");
    expect([f.block, hp(f)]).toEqual([4, 60]);
    f.block = 6;
    runTrain(ctx, "run");
    expect([f.block, hp(f)]).toEqual([1, 49]);
  });

  it("reads its tallies: repeats this turn, cards drawn past the hand, carriages named, Cinders in hand", () => {
    const { f, ctx } = fight();
    ctx.s.turn.repeats = 2;
    playCard(ctx, held(f, 1, "flywheel"), 100);
    expect(hp(f)).toBe(75 - 4 - 8);
    ctx.s.turn.drawnPast = 3;
    playCard(ctx, held(f, 2, "whistle_stop", 1), 100);
    expect(hp(f)).toBe(63 - 24);
    // Two foes that go for one carriage and one for another: two carriages.
    f.foes[0]!.names = [1, 3];
    f.foes.push({ ...f.foes[0]!, uid: 101, names: [3] });
    car(ctx, f, 1, 3, "armour_plate");
    runTrain(ctx, "run");
    expect(f.block).toBe(8);
    held(f, 4, "cinder");
    held(f, 5, "cinder");
    playCard(ctx, held(f, 6, "spark_shower"), null);
    expect([hp(f), f.burned]).toEqual([39 - 6, [4, 5]]);
  });

  it("burns one Cinder or every one, and does the else with none", () => {
    const { f, ctx } = fight();
    playCard(ctx, held(f, 1, "clinkers_rake"), null);
    expect(ctx.s.heat).toBe(1);
    held(f, 2, "cinder");
    held(f, 3, "cinder");
    playCard(ctx, held(f, 4, "clinkers_rake"), null);
    expect([ctx.s.heat, f.burned]).toEqual([4, [2]]);
    playCard(ctx, held(f, 5, "ash_hopper"), 100);
    expect([hp(f), f.burned]).toEqual([63, [2, 3]]);
    // T5 r1 finding 11: with no Cinder to burn, the Ash Hopper's Played face still hits.
    playCard(ctx, held(f, 6, "ash_hopper"), 100);
    expect(hp(f)).toBe(59);
  });

  it("draws, counting every card past the hand, and throws Cinders for the ash", () => {
    const { f, ctx } = fight();
    f.draws = [addCard(f, 50, "brace"), addCard(f, 51, "brace")];
    ctx.s.turn.drawn = 5;
    playCard(ctx, held(f, 1, "salvage_crew"), null);
    playCard(ctx, held(f, 2, "blowdown"), null);
    expect([ctx.s.turn.drawn, ctx.s.turn.drawnPast, ctx.s.turn.thrown, f.energy]).toEqual([7, 2, 2, 5]);
  });

  it("sets the train's aim on its target while it stands", () => {
    const { f, ctx } = fight([
      { key: "rail_gang", hp: 75, at: "ahead" },
      { key: "heeler", hp: 20, at: "alongside" },
    ]);
    car(ctx, f, 1, 1, "headbutt");
    playCard(ctx, held(f, 2, "semaphore"), 101);
    runTrain(ctx, "run");
    expect([ctx.s.aim, hp(f, 100), hp(f, 101)]).toEqual([101, 75, 18]);
  });

  it("highballs from the hand: every carriage runs, Drag is gone, and the ash will hear it", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coal_shovel");
    car(ctx, f, 2, 2, "headbutt");
    ctx.s.drag = 2;
    playCard(ctx, held(f, 3, "open_her_up"), null);
    expect([ctx.s.heat, hp(f), ctx.s.drag, ctx.s.turn.highballs, f.energy]).toEqual([2, 73, 0, [2], 3]);
  });

  it("activates the back carriage, knocks it loose, swaps the ends, and uncouples it to the hand", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coal_shovel");
    car(ctx, f, 3, 2, "headbutt");
    playCard(ctx, held(f, 3, "double_shift"), null);
    expect(hp(f)).toBe(73);
    playCard(ctx, held(f, 4, "coupling_rod"), null);
    expect([ctx.s.cars, ctx.s.heat, hp(f)]).toEqual([{ 1: 2, 3: 1 }, 2, 71]);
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
    // The train aims Ahead first: the headbutt fells the Gang, and the rivets go on to the heeler.
    expect([hp(f, 101), hp(f, 100), ctx.s.lastRun]).toEqual([0, 17, { 1: 2, 2: 3 }]);
  });

  it("carries a hit past its foe's health to the next foe only under overflow: carry", () => {
    const foes: readonly Foe[] = [
      { key: "town_model", hp: 5, at: "alongside" },
      { key: "town_model", hp: 30, at: "alongside" },
    ];
    for (const [overflow, second] of [
      ["none", 30],
      ["carry", 23],
    ] as const) {
      const { f, ctx } = fight(foes, { overflow });
      car(ctx, f, 1, 1, "steam_hammer");
      ctx.s.heat = 2;
      runTrain(ctx, "run");
      expect([hp(f, 100), hp(f, 101)]).toEqual([0, second]);
    }
  });

  it("makes Heat: Bellows reads the carriage ahead, Big Stack lifts the first carriage's, Stoker's Pride hears the others", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "brace");
    car(ctx, f, 2, 2, "bellows");
    runTrain(ctx, "run");
    expect(ctx.s.heat).toBe(1);
    car(ctx, f, 1, 3, "coal_shovel");
    car(ctx, f, 3, 4, "stokers_pride");
    f.fittings.add("big_stack");
    ctx.s.heat = 0;
    runTrain(ctx, "run");
    // Shovel 2 and Big Stack 1, Stoker's 1; Bellows 1 and 3 for the shovel's, Stoker's 1.
    expect([ctx.s.heat, ctx.s.run.heatBy]).toEqual([9, { 1: 3, 2: 4, 3: 2 }]);
  });

  // T4 r1 verifier, finding 3: reading the car behind passed the test above, where Stoker's Pride behind had made Heat
  // too. Here only the car behind has made Heat when Bellows fires, so only the car ahead's reading gives 1.
  it("Bellows reads the carriage ahead of it, not the carriage behind", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coal_shovel");
    car(ctx, f, 2, 2, "brace");
    car(ctx, f, 3, 3, "bellows");
    car(ctx, f, 4, 4, "stokers_pride");
    runTrain(ctx, "run");
    // Shovel 2, Stoker's 1 hearing it; Bellows 1 (the brace ahead made none), Stoker's 1 hearing it.
    expect([ctx.s.heat, ctx.s.run.heatBy]).toEqual([5, { 1: 2, 3: 1, 4: 2 }]);
  });

  // T4 r1 verifier, finding 4: reading this turn's repeat fires passed every test. A highball is a second run in the
  // turn: its Flywheel counts the repeats of its own run, "this run", not the turn's.
  // Regression (a player's look, 2026-12-21): Open Her Up ran every carriage again and a Flywheel counted none of them.
  it("a coupled Flywheel counts every carriage that activates again in its own run, and in a highball that is all of them", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "brace");
    car(ctx, f, 2, 2, "double_shift");
    const fly = car(ctx, f, 3, 3, "flywheel");
    runTrain(ctx, "run");
    runTrain(ctx, "highball");
    // The pass: Brace again by Double Shift, 1. The highball: Brace, Double Shift, Brace once more and the Flywheel itself, 4.
    expect([hitsBy(f, fly), ctx.s.turn.repeats]).toEqual([[4, 16], 5]);
  });

  it("sets the weakest foe as the train's aim while a Semaphore stands", () => {
    const { f, ctx } = fight([
      { key: "rail_gang", hp: 75, at: "ahead" },
      { key: "heeler", hp: 20, at: "alongside" },
    ]);
    car(ctx, f, 1, 1, "semaphore");
    car(ctx, f, 2, 2, "headbutt");
    runTrain(ctx, "run");
    expect([ctx.s.weakest, hp(f, 101)]).toEqual([true, 18]);
    leave(ctx, 1, "discard");
    runTrain(ctx, "run");
    expect([ctx.s.weakest, hp(f, 100)]).toEqual([false, 73]);
  });

  it("uncouples the carriage behind it to the hand, and the run goes on without it", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "cut_loose");
    car(ctx, f, 3, 2, "headbutt");
    runTrain(ctx, "run");
    expect([ctx.s.cars, f.hand, hp(f)]).toEqual([{ 1: 1 }, [2], 75]);
  });

  // Fork hopper, closed on `every` by T5 r1: the coupled Ash Hopper burns every Cinder in the hand each pass.
  it("burns every Cinder in the hand a activate, and throws for the ash", () => {
    const { f, ctx } = fight();
    held(f, 10, "cinder");
    held(f, 11, "cinder");
    car(ctx, f, 1, 1, "ash_hopper");
    car(ctx, f, 2, 2, "blowdown");
    runTrain(ctx, "run");
    expect([hp(f), f.burned, ctx.s.turn.thrown, f.energy]).toEqual([55, [10, 11], 1, 4]);
  });

  it("draws once for each carriage's activate that dealt damage, never for a played card's", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "headbutt");
    car(ctx, f, 2, 2, "rivet_gun");
    car(ctx, f, 3, 3, "salvage_crew");
    f.draws = [50, 51, 52].map((u) => addCard(f, u, "brace"));
    playCard(ctx, held(f, 4, "headbutt"), 100);
    runTrain(ctx, "run");
    expect(drew(f)).toBe(2);
  });

  it("hears the third card past the hand under the dining-carriage fork's other arm", () => {
    const { f, ctx } = fight();
    const dining = withCoupled("dining_car", [{ do: "on", hears: "thirdPast", then: [{ do: "energy", n: 1 }] }]);
    const c = { ...ctx, data: (k: string) => (k === "dining_car" ? dining : ctx.data(k)) };
    car(c, f, 1, 1, "dining_car");
    f.draws = [50, 51, 52].map((u) => addCard(f, u, "brace"));
    c.s.turn.drawn = 5;
    hear(c, "thirdDraw", null);
    expect(f.energy).toBe(3);
    doActs(c, [{ do: "draw", n: 3 }], { face: "played", card: 2, target: null });
    expect(f.energy).toBe(4);
  });

  it("does nothing for a coupled highball: a run starts no run", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coal_shovel");
    doActs(ctx, [{ do: "highball" }], { face: "coupled", card: 1, flatcar: 1, activated: false, by: null, root: 1, heard: false });
    expect([ctx.s.heat, ctx.s.turn.highballs]).toEqual([0, []]);
  });
});
