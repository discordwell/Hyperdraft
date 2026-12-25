// The whistle on the fake port (unit `fire`; mechanics/train/whistle.ts): promises 3 and 9 on section 9's fight, each an
// example written as a function of the end of the turn it tests, and each deliberate break run through the same example
// on a planted copy; then the whistle's other steps.

import { describe, expect, it } from "vitest";
import type { CardKey, FittingKey } from "../content/keys.ts";
import { playCard } from "../mechanics/train/acts.ts";
import { couple } from "../mechanics/train/couple.ts";
import { layCost } from "../mechanics/train/lays.ts";
import { fireCar, freshTurn, runTrain } from "../mechanics/train/run.ts";
import { nothingNext, turnStarts } from "../mechanics/train/turn.ts";
import { whistle } from "../mechanics/train/whistle.ts";
import type { FoeRole, TrainCtx, TrainTuning, Trouble, Whistle } from "../mechanics/types.ts";
import { countOf } from "../mechanics/types.ts";
import type { FakeFight } from "./helpers/fake-port.ts";
import { addCard, fakeCtx, fakeFight, onFlatcar } from "./helpers/fake-port.ts";

type Foe = { readonly key: string; readonly hp: number; readonly at: Trouble; readonly role?: FoeRole };
type Blow = (ctx: TrainCtx, w: Whistle) => void;

/** Section 9's foe: The Rail Gang, Ahead, 75 health. */
const GANG: readonly Foe[] = [{ key: "rail_gang", hp: 75, at: "ahead" }];
/** A break's example fails on one of its expectations, never by crashing. */
const FAILS = /^expected /;

function fight(foes: readonly Foe[] = GANG, tuning: Partial<TrainTuning> = {}): { f: FakeFight; ctx: TrainCtx } {
  const f = fakeFight(foes);
  return { f, ctx: fakeCtx(f, { flatcars: 4, tuning }) };
}
const car = (ctx: TrainCtx, f: FakeFight, flatcar: number, uid: number, key: CardKey, tier = 0): number => {
  addCard(f, uid, key, tier);
  onFlatcar(ctx, f, flatcar, uid);
  return uid;
};
const held = (f: FakeFight, uid: number, key: CardKey | "cinder"): number => {
  addCard(f, uid, key);
  f.hand.push(uid);
  return uid;
};
const fired = (f: FakeFight): number[] => f.log.flatMap((e) => (e.e === "mech" && e.ev === "fire" ? [e.about?.flatcar ?? 0] : []));
/** The Cinders dropped, in order. */
const drops = (f: FakeFight): number[] => f.log.flatMap((e) => (e.e === "drop" ? [e.n] : []));
const told = (f: FakeFight, ev: string): number[] => f.log.flatMap((e) => (e.e === "mech" && e.ev === ev ? [e.n] : []));
const hp = (f: FakeFight, foe = 100): number => f.foes.find((x) => x.uid === foe)!.hp;
const plain = (...lays: (readonly [number, number])[]): Whistle => ({ lays: lays.map(([card, flatcar]) => ({ card, flatcar })), lever: "end" });
/** The lever pulled with nothing laid. */
const pull = (lever: "highball" | "wide"): Whistle => ({ lays: [], lever });

// ---- promise 3 -----------------------------------------------------------------------------------------------------

/**
 * Promise 3's example, section 9's turn 1: the train is bare; Daisy holds Coal Shovel, Steam Hammer, Headbutt and two
 * Braces, lays the shovel on flatcar 1 and the hammer on flatcar 2, and plays a Brace. At the whistle both couple and
 * fire in flatcar order: 3 Heat, then the hammer spends 2 for 16. The payload names the hammer first.
 */
function turnOne(blow: Blow): void {
  const { f, ctx } = fight();
  const [shovel, hammer] = [held(f, 1, "coal_shovel"), held(f, 2, "steam_hammer")];
  held(f, 3, "headbutt");
  playCard(ctx, held(f, 4, "brace"), null);
  held(f, 5, "brace");
  blow(ctx, plain([hammer, 2], [shovel, 1]));
  expect(ctx.s.cars).toEqual({ 1: shovel, 2: hammer });
  expect(fired(f)).toEqual([1, 2]);
  expect([ctx.s.heat, hp(f), f.energy, f.block]).toEqual([1, 59, 1, 5]);
  expect(f.coupled).toEqual([shovel, hammer]);
}

describe("promise 3: at the whistle the laid cards couple and each activates once, in carriage order", () => {
  it("promise 3: section 9's turn 1, Heat 3 then 16", () => turnOne(whistle));
  it("break: coupling activates out of carriage order, caught by promise 3", () => {
    const inPayloadOrder: Blow = (ctx, w) => {
      w.lays.forEach((lay, nth) => {
        ctx.port.spendEnergy(layCost(ctx, lay.card, nth));
        couple(ctx, lay);
      });
      for (const lay of w.lays) fireCar(ctx, lay.flatcar, { activated: false, by: null, how: "hand" });
    };
    expect(() => turnOne(inPayloadOrder)).toThrow(FAILS);
  });
});

// ---- promise 9 -----------------------------------------------------------------------------------------------------

/** Promise 9's example: a highball costs 1 energy, runs the whole train again at the whistle through Drag 2, and leaves Drag 0. */
function highballs(blow: Blow): void {
  const { f, ctx } = fight();
  car(ctx, f, 1, 1, "coal_shovel");
  car(ctx, f, 2, 2, "steam_hammer");
  car(ctx, f, 3, 3, "headbutt");
  car(ctx, f, 4, 4, "brace");
  ctx.s.drag = 2;
  blow(ctx, pull("highball"));
  expect(fired(f)).toEqual([1, 2, 3, 4]);
  expect([f.energy, ctx.s.drag, ctx.s.turn.highballed, told(f, "highball"), f.pan]).toEqual([2, 0, 1, [4], 4]);
  expect([ctx.s.heat, hp(f), f.block]).toEqual([1, 57, 2]);
}

describe("promise 9: a highball costs 1 energy, runs the whole train again at the whistle, ignores Drag and clears it", () => {
  it("promise 9: a highball through Drag 2 runs every carriage and leaves Drag 0", () => highballs(whistle));
  it("break: a highball that leaves Drag, caught by promise 9", () => {
    const leavesDrag: Blow = (ctx, w) => {
      const drag = ctx.s.drag;
      whistle(ctx, w);
      ctx.s.drag = drag;
    };
    expect(() => highballs(leavesDrag)).toThrow(FAILS);
  });
  it("promise 9: section 9's turn 3, the Drag gone and the crew running", () => {
    const { f, ctx } = fight();
    f.foes[0]!.hp = 51;
    car(ctx, f, 1, 1, "coal_shovel");
    car(ctx, f, 2, 2, "steam_hammer");
    car(ctx, f, 4, 3, "salvage_crew");
    ctx.s.heat = 2;
    ctx.s.drag = 1;
    f.draws = [addCard(f, 50, "headbutt")];
    // The run: Coal Shovel, Heat 5; Steam Hammer, 16 and Heat 3; the crew sits out and draws nothing.
    runTrain(ctx, "run");
    expect([ctx.s.heat, hp(f), f.hand]).toEqual([3, 35, []]);
    // She plays a Headbutt (29) and highballs with 1 of her last 2 energy; the card the crew draws waits for the next turn.
    playCard(ctx, held(f, 4, "headbutt"), 100);
    ctx.port.spendEnergy(1);
    whistle(ctx, pull("highball"));
    expect([ctx.s.heat, hp(f), f.hand, ctx.s.next.draw, f.energy, ctx.s.drag, told(f, "highball")]).toEqual([4, 13, [4], 1, 1, 0, [3]]);
  });
});

// Regression (a player, 2026-12-24): with the Lamplighter aboard ("The first Highball of each fight costs no energy") every
// Highball of the fight cost none: nothing counted the first as taken.
describe("a Highball that costs nothing the first time in a fight", () => {
  it("costs 1 energy from the second on, and Wide open does not take the free one", () => {
    const { f, ctx } = fight([{ key: "rail_gang", hp: 500, at: "ahead" }]);
    ctx.s.lasting.push({ rule: { do: "while", what: "highballCost", n: 0, first: 1, inFight: true }, key: "lamplighter", till: "fight" } as never);
    const costs = (["wide", "highball", "highball", "highball"] as const).map((lever) => {
      f.energy = 5;
      ctx.s.turn = freshTurn();
      whistle(ctx, pull(lever));
      return 5 - f.energy;
    });
    expect(costs).toEqual([ctx.t.highball + ctx.t.wideOpen, 0, 1, 1]);
  });
});

// ---- the whistle's other steps -------------------------------------------------------------------------------------

describe("the whistle", () => {
  it("couples and activates nothing under firesAtCoupling false", () => {
    const { f, ctx } = fight(GANG, { firesAtCoupling: false });
    held(f, 1, "coal_shovel");
    whistle(ctx, plain([1, 3]));
    expect([ctx.s.cars, ctx.s.heat, f.energy, told(f, "couple")]).toEqual([{ 3: 1 }, 0, 2, [0]]);
  });

  it("a laid card activates as it couples, and activates others, past the Drag", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "coal_shovel");
    car(ctx, f, 2, 2, "headbutt");
    ctx.s.drag = 2;
    held(f, 3, "double_shift");
    whistle(ctx, plain([3, 3]));
    expect([fired(f), hp(f)]).toEqual([[2, 3], 73]);
  });

  it("sends a coupled carriage to the hand when a card is laid on it (Swing Coupling)", () => {
    const { f, ctx } = fight();
    f.fittings.add("swing_coupling");
    car(ctx, f, 1, 1, "brace");
    held(f, 2, "coal_shovel");
    whistle(ctx, plain([2, 1]));
    expect([ctx.s.cars, f.hand, ctx.s.heat]).toEqual([{ 1: 2 }, [1], 3]);
  });

  it("under carHit: hold, a carriage couples with its Hold, which rides a swap and leaves with its carriage", () => {
    const { f, ctx } = fight(GANG, { carHit: "hold", hold: 10 });
    car(ctx, f, 1, 1, "headbutt");
    held(f, 2, "brace");
    held(f, 3, "coupling_rod");
    whistle(ctx, plain([2, 3], [3, 2]));
    // The brace couples on 3 and the rod on 2; the rod's coupling fire swaps the cars either side of it.
    expect([ctx.s.cars, ctx.s.holds]).toEqual([{ 1: 2, 2: 3, 3: 1 }, { 1: 10, 2: 10 }]);
    ctx.s.holds["1"] = 4;
    playCard(ctx, held(f, 4, "coupling_rod"), null);
    expect(ctx.s.holds).toEqual({ 2: 10, 3: 4 });
    playCard(ctx, held(f, 5, "dead_mans_switch"), null);
    expect([ctx.s.cars, ctx.s.holds]).toEqual([{ 1: 1, 2: 3 }, { 2: 10 }]);
  });

  it("stops at the laid card that wins the fight: no highball is run", () => {
    const { f, ctx } = fight([{ key: "rail_gang", hp: 12, at: "ahead" }]);
    ctx.s.heat = 2;
    held(f, 1, "steam_hammer");
    whistle(ctx, { lays: [{ card: 1, flatcar: 1 }], lever: "highball" });
    expect([hp(f), ctx.s.turn.highballed]).toEqual([0, 0]);
  });

  it("settles the foes after the highball, so a felled Company Town takes its models with it", () => {
    const { f, ctx } = fight([
      { key: "company_town", hp: 2, at: "alongside", role: "town" },
      { key: "town_model", hp: 30, at: "alongside", role: "model" },
    ]);
    car(ctx, f, 1, 1, "headbutt");
    ctx.s.turn.boilers = 1;
    ctx.s.heat = 10;
    whistle(ctx, pull("highball"));
    expect([hp(f, 100), hp(f, 101), f.log.some((e) => e.e === "sendOff"), f.hp]).toEqual([0, 0, true, 80]);
  });

  it("bills Runaway Boiler's clause at every 5 Heat, or every 10 with Brass Boiler, once for each clause this turn", () => {
    for (const [fits, boilers, loss] of [
      [[], 1, 2],
      [["brass_boiler"], 1, 1],
      [[], 2, 4],
    ] as const) {
      const { f, ctx } = fight();
      for (const fit of fits) f.fittings.add(fit);
      ctx.s.heat = 12;
      ctx.s.turn.boilers = boilers;
      whistle(ctx, plain());
      expect([f.hp, told(f, "boiler")]).toEqual([80 - loss, [loss]]);
    }
  });

  it("drops the Cinders of each highball of the turn as its pass is over, the hand's included, and those an act throws at once", () => {
    const { f, ctx } = fight();
    f.fittings.add("bigger_whistle");
    car(ctx, f, 1, 1, "coal_shovel");
    car(ctx, f, 2, 2, "open_her_up");
    car(ctx, f, 3, 3, "brace");
    playCard(ctx, held(f, 4, "open_her_up"), null);
    whistle(ctx, pull("highball"));
    // Each run: the shovel, Open Her Up and the brace it fires behind it, which fires again in its turn; it throws 1.
    expect([told(f, "highball"), drops(f), f.pan, f.energy]).toEqual([[3, 3], [1, 3, 1, 3], 8, 3]);
  });

  it("Spark Arrestor: each Highball drops one Cinder fewer, never under none; a card's throw is whole", () => {
    const pan = (cars: number, fits: readonly FittingKey[]): number => {
      const { f, ctx } = fight();
      for (const fit of fits) f.fittings.add(fit);
      for (let i = 1; i <= cars; i++) car(ctx, f, i, i, "brace");
      whistle(ctx, pull("highball"));
      return f.pan;
    };
    expect([1, 2, 3, 4].map((n) => pan(n, []))).toEqual([1, 2, 3, 4]);
    expect([0, 1, 2, 3, 4].map((n) => pan(n, ["spark_arrestor"]))).toEqual([0, 0, 1, 2, 3]);
    const { f, ctx } = fight();
    f.fittings.add("spark_arrestor");
    playCard(ctx, held(f, 1, "slag_shot"), 100);
    expect(f.pan).toBe(1);
  });
});

// ---- the lever at Wide open ----------------------------------------------------------------------------------------

describe("Wide open sets the whole train alight and then runs it as a highball does", () => {
  // Regression (every pair of fittings tried on three trains, 2026-12-22): at 2 energy with Bigger Whistle, a free lay from
  // Flying Switch beside it, Wide open ended the Company Town on turn 2.
  it("costs 3, with Bigger Whistle too: every carriage activates twice, the Drag goes and its Cinders drop", () => {
    for (const [fits, cost] of [
      [[], 3],
      [["bigger_whistle"], 3],
    ] as const) {
      const { f, ctx } = fight();
      for (const fit of fits) f.fittings.add(fit);
      car(ctx, f, 1, 1, "coal_shovel");
      car(ctx, f, 2, 2, "headbutt");
      ctx.s.drag = 2;
      whistle(ctx, pull("wide"));
      expect([3 - f.energy, fired(f), ctx.s.heat, hp(f), ctx.s.drag]).toEqual([cost, [1, 1, 2, 2], 6, 71, 0]);
      expect([told(f, "wide"), told(f, "highball"), f.pan]).toEqual([[2], [2], 2]);
      // Lit by the lever: this turn's end has counted once, and the next burns them up.
      expect(ctx.s.alight).toEqual({ 1: 1, 2: 1 });
    }
  });

  it("sets alight a card laid this turn too, and leaves the count of one alight already", () => {
    const { f, ctx } = fight();
    f.energy = 4;
    car(ctx, f, 1, 1, "brace");
    ctx.s.alight = { 1: 1 };
    held(f, 2, "headbutt");
    whistle(ctx, { lays: [{ card: 2, flatcar: 2 }], lever: "wide" });
    // The Headbutt as it couples, once; then each carriage twice. The Brace's time is up.
    expect([fired(f), told(f, "wide"), ctx.s.alight, ctx.s.cars]).toEqual([[2, 1, 1, 2, 2], [1], { 2: 1 }, { 2: 2 }]);
  });
});

// ---- the end of the turn, in order ---------------------------------------------------------------------------------

describe("the start of a fight", () => {
  // Regression (a whole run of the measuring player, 2026-12-23): the cows a run brings to a fight stood in the cab and no
  // event said so, so the page, which follows the events, showed fewer until the turn was over.
  it("tells the cows the run brings into the cab, once, before the fight's fittings add theirs", () => {
    const { f, ctx } = fight();
    ctx.s.cab = 2;
    f.fittings.add("salt_lick");
    f.turn = 1;
    turnStarts(ctx);
    expect([told(f, "cab"), ctx.s.cab]).toEqual([[2, 2], 4]);
    f.turn = 2;
    turnStarts(ctx);
    expect(told(f, "cab")).toEqual([2, 2]);
  });
});

describe("the end of the turn, in order", () => {
  it("couples, highballs, drops its Cinders, burns for the boiler, burns up carriages, burns the Cinders held, then tells what waits", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "mail_car");
    car(ctx, f, 2, 2, "coal_shovel");
    ctx.s.alight = { 2: 1 };
    ctx.s.turn.boilers = 1;
    ctx.s.heat = 5;
    held(f, 3, "blowdown");
    held(f, 4, "cinder");
    whistle(ctx, { lays: [{ card: 3, flatcar: 3 }], lever: "highball" });
    const steps = f.log.flatMap((e) => (e.e === "mech" && !["firing", "fire", "heat"].includes(e.ev) ? [`${e.ev} ${e.n}`] : e.e === "hit" || e.e === "drop" ? [`${e.e} ${e.n}`] : []));
    // Second Wind gives 1 energy as it couples and 1 in the highball, and throws a Cinder each time; the Mail Car draws 1.
    // 5 Heat and 6 more: 2 for the boiler.
    expect(steps).toEqual(["couple 0", "drop 1", "drop 1", "highball 3", "drop 3", "boiler 2", "burnUp 0", "hit 3", "burned 1", "held 1", "later 1", "laterEnergy 2"]);
    expect([f.hp, hp(f), f.burned, f.discard]).toEqual([78, 72, [4], [2]]);
  });

  it("a carriage lit in the player's turn burns up as the next turn ends, one a foe lit as this one does", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "brace");
    car(ctx, f, 2, 2, "brace");
    playCard(ctx, held(f, 9, "kerosene"), null);
    ctx.s.alight["1"] = 1;
    whistle(ctx, plain());
    expect([ctx.s.cars, ctx.s.alight, hp(f)]).toEqual([{ 2: 2 }, { 2: 1 }, 72]);
    ctx.s.turn = freshTurn();
    whistle(ctx, plain());
    expect([ctx.s.cars, ctx.s.alight, hp(f)]).toEqual([{}, {}, 69]);
  });

  it("burning up destroys a carriage: its words for that run, then every foe takes 3, credited to it, and its cows climb on", () => {
    const { f, ctx } = fight([...GANG, { key: "heeler", hp: 30, at: "alongside" }]);
    car(ctx, f, 1, 1, "powder_car");
    car(ctx, f, 2, 2, "brace");
    ctx.s.alight = { 1: 1 };
    ctx.s.cows = { 1: 1 };
    whistle(ctx, plain());
    expect(f.log.flatMap((e) => (e.e === "hit" ? [[e.foe, e.n, e.by]] : []))).toEqual([
      [100, 19, 1],
      [101, 19, 1],
      [100, 3, 1],
      [101, 3, 1],
    ]);
    expect([ctx.s.cows, ctx.s.turn.hitFoes]).toEqual([{ 2: 1 }, [100, 101]]);
  });

  it("a carriage lit once the fires are counted, by one that burned up, has the next turn's end alone", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "brace");
    car(ctx, f, 2, 2, "kerosene");
    car(ctx, f, 3, 3, "dead_mans_switch");
    ctx.s.alight = { 3: 1 };
    whistle(ctx, plain());
    expect([ctx.s.cars, ctx.s.alight]).toEqual([{ 1: 1, 2: 2 }, { 1: 1 }]);
  });

  it("the Cinders held burn before the foes act, and an Ash Blanket's Block is there for them", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "ash_blanket");
    held(f, 5, "cinder");
    held(f, 6, "cinder");
    whistle(ctx, plain());
    expect([f.hand, f.burned, f.block, told(f, "held")]).toEqual([[], [5, 6], 12, [2]]);
  });

  it("under the ash's arm stay no Cinder burns as the turn ends", () => {
    const f = fakeFight();
    const ctx = fakeCtx(f, { ash: { cinders: "stay" } });
    held(f, 5, "cinder");
    whistle(ctx, plain());
    expect([f.hand, told(f, "held")]).toEqual([[5], []]);
  });

  it("nothing the train gives is lost: cards and energy as the turn ends wait for the next, and count as drawn now", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "dining_car");
    held(f, 2, "mail_car");
    f.draws = [addCard(f, 50, "brace")];
    ctx.s.turn.count.drawn = 2;
    whistle(ctx, plain([2, 2]));
    // The Mail Car's card is the turn's third, so the Dining Car pays: both wait.
    expect([ctx.s.next, f.hand, f.energy]).toEqual([{ ...nothingNext(), draw: 1, energy: 1 }, [], 2]);
    expect([countOf(ctx.s.turn, "drawn"), countOf(ctx.s.turn, "drawnPast")]).toEqual([3, 1]);
    expect([told(f, "later"), told(f, "laterEnergy")]).toEqual([[1], [1]]);
    // A carriage a foe sets off in its own turn: kept too, and told as it comes.
    fireCar(ctx, 2, { activated: false, by: null, how: "hand" });
    expect([ctx.s.next.draw, told(f, "later")]).toEqual([2, [1, 1]]);
  });

  it("every step stops once the fight is won, but for what the ash hears", () => {
    const { f, ctx } = fight([{ key: "heeler", hp: 2, at: "alongside" }]);
    car(ctx, f, 1, 1, "headbutt");
    car(ctx, f, 2, 2, "brace");
    ctx.s.alight = { 2: 1 };
    ctx.s.turn.boilers = 1;
    ctx.s.heat = 10;
    held(f, 3, "cinder");
    whistle(ctx, pull("highball"));
    expect([f.hp, ctx.s.cars, f.hand, told(f, "held"), told(f, "highball")]).toEqual([80, { 1: 1, 2: 2 }, [3], [], [1]]);
  });

  it("the next card coupled takes the cows in the cab", () => {
    const { f, ctx } = fight();
    ctx.s.cab = 2;
    held(f, 1, "headbutt");
    held(f, 2, "brace");
    whistle(ctx, plain([1, 1], [2, 2]));
    expect([ctx.s.cab, ctx.s.cows, hp(f)]).toEqual([0, { 1: 2 }, 75 - 4]);
  });
});

describe("a carriage that burns up leaves its card for the next turn's hand", () => {
  it("front one first, out of the discard pile where it lies until then", () => {
    const { f, ctx } = fight();
    car(ctx, f, 1, 1, "brace");
    car(ctx, f, 2, 2, "headbutt");
    car(ctx, f, 3, 3, "brace");
    ctx.s.alight = { 3: 1, 1: 1 };
    whistle(ctx, plain());
    expect([ctx.s.cars, f.discard, ctx.s.next.hand]).toEqual([{ 2: 2 }, [1, 3], [1, 3]]);
    turnStarts(ctx);
    expect([f.hand, f.discard, ctx.s.next.hand, ctx.s.turn.returned]).toEqual([[1, 3], [], [], [1, 3]]);
  });

  it("once: not where a carriage has promised it back onto the train already", () => {
    // Ghost Car couples again by itself, and Spare Parts couples another that was destroyed. Regression (a stranger's look,
    // 2026-12-25): with a Twice Cooked, which promises the hand what burns, the fire's sign said a Ghost Car's card would be
    // in the hand, and it stood on the train.
    for (const [alight, behind] of [["ghost_car", "headbutt"], ["brace", "spare_parts"], ["ghost_car", "twice_cooked"]] as const) {
      const { f, ctx } = fight();
      car(ctx, f, 1, 1, alight);
      car(ctx, f, 2, 2, behind);
      ctx.s.alight = { 1: 1 };
      whistle(ctx, plain());
      expect([alight, ctx.s.next.hand, ctx.s.next.back.map((b) => b.card)]).toEqual([alight, [], [1]]);
      turnStarts(ctx);
      expect([alight, f.hand]).toEqual([alight, []]);
    }
  });

  it("a Cinder that rode as a dead carriage burns with it, and nothing hears it burn", () => {
    const { f, ctx } = fight();
    held(f, 5, "cinder");
    whistle(ctx, plain([5, 1]));
    ctx.s.alight = { 5: 1 };
    ctx.s.turn = freshTurn();
    whistle(ctx, plain());
    expect([ctx.s.cars, f.discard, f.burned, ctx.s.next.hand, told(f, "burned")]).toEqual([{}, [], [5], [], []]);
  });
});
