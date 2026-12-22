// The whistle on the fake port (unit `fire`; mechanics/train/whistle.ts): promises 3 and 9 on section 9's fight, each an
// example written as a function of the end of the turn it tests, and each deliberate break run through the same example
// on a planted copy; then the whistle's other steps.

import { describe, expect, it } from "vitest";
import type { CardKey } from "../content/keys.ts";
import { playCard } from "../mechanics/train/acts.ts";
import { layCost } from "../mechanics/train/payload.ts";
import { fireCar, runTrain } from "../mechanics/train/run.ts";
import { couple, whistle } from "../mechanics/train/whistle.ts";
import type { FoeRole, TrainCtx, TrainTuning, Trouble, Whistle } from "../mechanics/types.ts";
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
const car = (ctx: TrainCtx, f: FakeFight, flatcar: number, uid: number, key: CardKey): number => {
  addCard(f, uid, key);
  onFlatcar(ctx, f, flatcar, uid);
  return uid;
};
const held = (f: FakeFight, uid: number, key: CardKey): number => {
  addCard(f, uid, key);
  f.hand.push(uid);
  return uid;
};
const fired = (f: FakeFight): number[] => f.log.flatMap((e) => (e.e === "mech" && e.ev === "fire" ? [e.about?.flatcar ?? 0] : []));
const told = (f: FakeFight, ev: string): number[] => f.log.flatMap((e) => (e.e === "mech" && e.ev === ev ? [e.n] : []));
const hp = (f: FakeFight, foe = 100): number => f.foes.find((x) => x.uid === foe)!.hp;
const plain = (...lays: (readonly [number, number])[]): Whistle => ({ lays: lays.map(([card, flatcar]) => ({ card, flatcar })), highball: false });

// ---- promise 3 -----------------------------------------------------------------------------------------------------

/**
 * Promise 3's example, section 9's turn 1: the train is bare; Daisy holds Coal Shovel, Steam Hammer, Headbutt and two
 * Braces, lays the shovel on flatcar 1 and the hammer on flatcar 2, and plays a Brace. At the whistle both couple and
 * fire in flatcar order: 2 Heat, then the hammer spends it for 12. The payload names the hammer first.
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
  expect([ctx.s.heat, hp(f), f.energy, f.block]).toEqual([0, 63, 1, 5]);
  expect(f.coupled).toEqual([shovel, hammer]);
}

describe("promise 3: at the whistle the laid cards couple and each activates once, in carriage order", () => {
  it("promise 3: section 9's turn 1, Heat 2 then 12", () => turnOne(whistle));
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

/** Promise 9's example: a highball costs 2 energy, runs the whole train again at the whistle through Drag 2, and leaves Drag 0. */
function highballs(blow: Blow): void {
  const { f, ctx } = fight();
  car(ctx, f, 1, 1, "coal_shovel");
  car(ctx, f, 2, 2, "steam_hammer");
  car(ctx, f, 3, 3, "headbutt");
  car(ctx, f, 4, 4, "brace");
  ctx.s.drag = 2;
  blow(ctx, { lays: [], highball: true });
  expect(fired(f)).toEqual([1, 2, 3, 4]);
  expect([f.energy, ctx.s.drag, ctx.s.turn.highballs, told(f, "highball")]).toEqual([1, 0, [4], [4]]);
  expect([ctx.s.heat, hp(f), f.block]).toEqual([0, 61, 2]);
}

describe("promise 9: a highball costs 2 energy, runs the whole train again at the whistle, ignores Drag and clears it", () => {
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
    // The run: Coal Shovel, Heat 4; Steam Hammer, 12 and Heat 2; the crew sits out and draws nothing.
    runTrain(ctx, "run");
    expect([ctx.s.heat, hp(f), f.hand]).toEqual([2, 39, []]);
    // She plays a Headbutt (33) and highballs with her last 2 energy.
    playCard(ctx, held(f, 4, "headbutt"), 100);
    ctx.port.spendEnergy(1);
    whistle(ctx, { lays: [], highball: true });
    expect([ctx.s.heat, hp(f), f.hand, f.energy, ctx.s.drag, told(f, "highball")]).toEqual([2, 21, [4, 50], 0, 0, [3]]);
  });
});

// ---- the whistle's other steps -------------------------------------------------------------------------------------

describe("the whistle", () => {
  it("couples without a first activate under firesAtCoupling false", () => {
    const { f, ctx } = fight(GANG, { firesAtCoupling: false });
    held(f, 1, "coal_shovel");
    whistle(ctx, plain([1, 3]));
    expect([ctx.s.cars, ctx.s.heat, f.energy, told(f, "couple")]).toEqual([{ 3: 1 }, 0, 2, [0]]);
  });

  it("lets a coupling's first activate, and what it activates, past the Drag", () => {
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
    expect([ctx.s.cars, f.hand, ctx.s.heat]).toEqual([{ 1: 2 }, [1], 2]);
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

  it("stops at the coupling activate that wins the fight: no highball is paid or run", () => {
    const { f, ctx } = fight([{ key: "rail_gang", hp: 12, at: "ahead" }]);
    ctx.s.heat = 2;
    held(f, 1, "steam_hammer");
    whistle(ctx, { lays: [{ card: 1, flatcar: 1 }], highball: true });
    expect([hp(f), f.energy, ctx.s.turn.highballs]).toEqual([0, 2, []]);
  });

  it("settles the foes after the highball, so a felled Company Town takes its models with it", () => {
    const { f, ctx } = fight([
      { key: "company_town", hp: 2, at: "alongside", role: "town" },
      { key: "town_model", hp: 30, at: "alongside", role: "model" },
    ]);
    car(ctx, f, 1, 1, "headbutt");
    ctx.s.turn.boilers = 1;
    ctx.s.heat = 10;
    whistle(ctx, { lays: [], highball: true });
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

  it("tells the ash each highball of the turn, the hand's included, and the Cinders thrown", () => {
    const { f, ctx } = fight();
    f.fittings.add("bigger_whistle");
    car(ctx, f, 1, 1, "coal_shovel");
    car(ctx, f, 2, 2, "open_her_up");
    car(ctx, f, 3, 3, "brace");
    playCard(ctx, held(f, 4, "open_her_up"), null);
    whistle(ctx, { lays: [], highball: true });
    // Each run: the shovel, Open Her Up and the brace it fires behind it, which fires again in its turn; it throws 1.
    expect([told(f, "highball"), told(f, "throw"), f.energy]).toEqual([[3, 3], [2], 2]);
  });
});
