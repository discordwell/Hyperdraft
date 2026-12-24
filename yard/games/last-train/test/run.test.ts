// The run on the fake port (unit `fire`; mechanics/train/run.ts): promises 5, 6, 7, 8 and 13, each an example written as a
// function of what it tests, and each deliberate break run through the same example on a planted copy.

import { describe, expect, it } from "vitest";
import type { CardKey } from "../content/keys.ts";
import { playCard } from "../mechanics/train/acts.ts";
import { enemyOpApply } from "../mechanics/train/foes.ts";
import { happens } from "../mechanics/train/hear.ts";
import { carAt, freshTurn, leave, newChain, runTrain, sitsOut } from "../mechanics/train/run.ts";
import type { TrainCtx, TrainState, TrainTuning, Trouble } from "../mechanics/types.ts";
import { countOf } from "../mechanics/types.ts";
import type { FakeFight } from "./helpers/fake-port.ts";
import { addCard, boltOn, fakeCtx, fakeFight, onFlatcar, repeats } from "./helpers/fake-port.ts";

type Foe = { readonly key: string; readonly hp: number; readonly at: Trouble };
type Run = (ctx: TrainCtx, how: "run" | "highball") => number;
type Leave = (ctx: TrainCtx, flatcar: number, to: "discard" | "hand" | "hook") => number | null;

const GANG: readonly Foe[] = [{ key: "rail_gang", hp: 75, at: "ahead" }];
/** A break's example fails on one of its expectations, never by crashing. */
const FAILS = /^expected /;

/** A fake fight on four flatcars with these cars coupled, card uid n on the nth car of the list. */
function train(cars: readonly (readonly [number, CardKey])[], foes: readonly Foe[] = GANG, tuning: Partial<TrainTuning> = {}): { f: FakeFight; ctx: TrainCtx } {
  const f = fakeFight(foes);
  const ctx = fakeCtx(f, { flatcars: 4, tuning });
  cars.forEach(([flatcar, key], i) => {
    addCard(f, i + 1, key);
    onFlatcar(ctx, f, flatcar, i + 1);
  });
  return { f, ctx };
}
/** The flatcars that fired, in order (the train's `fire` events). */
const fired = (f: FakeFight): number[] => f.log.flatMap((e) => (e.e === "mech" && e.ev === "fire" ? [e.about?.flatcar ?? 0] : []));
const hp = (f: FakeFight, foe = 100): number => f.foes.find((x) => x.uid === foe)!.hp;

// ---- promise 5 -----------------------------------------------------------------------------------------------------

/** Promise 5's example: a four-car train fires from flatcar 1 to the last, and the card the Mail Car draws is in this turn's hand. */
function inOrder(run: Run): void {
  const { f, ctx } = train([
    [1, "mail_car"],
    [2, "coal_shovel"],
    [3, "steam_hammer"],
    [4, "salvage_crew"],
  ]);
  f.draws = [addCard(f, 50, "headbutt"), addCard(f, 51, "brace")];
  expect(run(ctx, "run")).toBe(4);
  expect(fired(f)).toEqual([1, 2, 3, 4]);
  // The Mail Car's card, and the crew's for the hammer's hit, land in the hand about to be played.
  expect(f.hand).toEqual([50, 51]);
  expect([ctx.s.heat, hp(f), countOf(ctx.s.turn, "drawnPast")]).toEqual([1, 75 - 16, 2]);
}

describe("promise 5: every coupled carriage activates once, from carriage 1 to the last, and a carriage's draw lands in this turn's hand", () => {
  it("promise 5: a recorded order over a four-carriage train, the Mail Car's card in the hand", () => inOrder(runTrain));
  it("a carriage a swap moved behind the run after its turn has no second turn, and an empty carriage is passed", () => {
    const { f, ctx } = train([
      [1, "headbutt"],
      [2, "coupling_rod"],
      [4, "brace"],
    ]);
    runTrain(ctx, "run");
    // Headbutt in its turn; the rod swaps it with the brace (the next car behind, past the free flatcar 3) and fires both.
    expect([fired(f), ctx.s.cars, f.block, hp(f)]).toEqual([[1, 1, 4, 2], { 1: 3, 2: 2, 4: 1 }, 2, 71]);
  });
});

// ---- promise 6 -----------------------------------------------------------------------------------------------------

/** Promise 6's example: a car a boarder stands on does not fire; the rearmost cars, as many as the Drag, do not fire. */
function sitOut(run: Run): void {
  const boarded = train(
    [
      [1, "headbutt"],
      [2, "coal_shovel"],
      [3, "brace"],
    ],
    [{ key: "rustler", hp: 30, at: "aboard" }],
  );
  boarded.ctx.s.boarders["2"] = 100;
  run(boarded.ctx, "run");
  expect(fired(boarded.f)).toEqual([1, 3]);
  expect([boarded.ctx.s.heat, hp(boarded.f)]).toEqual([0, 28]);
  for (const [drag, fires] of [
    [1, [1, 2, 3]],
    [2, [1, 2]],
  ] as const) {
    const { f, ctx } = train([
      [1, "coal_shovel"],
      [2, "steam_hammer"],
      [3, "headbutt"],
      [4, "brace"],
    ]);
    ctx.s.drag = drag;
    run(ctx, "run");
    expect(fired(f)).toEqual(fires);
  }
}

describe("promise 6: a boarded carriage and the carriages the Drag holds do not activate", () => {
  it("promise 6: a boarder planted; Drag 1 and Drag 2", () => sitOut(runTrain));
  it("break: a boarded carriage that activates, caught by promise 6", () => {
    const ignoresBoarders: Run = (ctx, how) => {
      const boarders = ctx.s.boarders;
      ctx.s.boarders = {};
      const n = runTrain(ctx, how);
      ctx.s.boarders = boarders;
      return n;
    };
    expect(() => sitOut(ignoresBoarders)).toThrow(FAILS);
  });
  it("a felled boarder stands nowhere, and Drag holds only the turn's run", () => {
    const { f, ctx } = train(
      [
        [1, "headbutt"],
        [2, "coal_shovel"],
      ],
      [
        { key: "rustler", hp: 2, at: "aboard" },
        { key: "rail_gang", hp: 75, at: "ahead" },
      ],
    );
    ctx.s.boarders["2"] = 100;
    runTrain(ctx, "run");
    // The headbutt fells the boarder on car 2, the weakest foe, so the shovel fires.
    expect([hp(f, 100), ctx.s.heat]).toEqual([0, 3]);
    ctx.s.drag = 1;
    expect([sitsOut(ctx, 2, "run"), sitsOut(ctx, 2, "highball"), sitsOut(ctx, 2, "hand"), sitsOut(ctx, 3, "run")]).toEqual([true, false, false, false]);
    // A played Double Shift fires the rearmost car though the Drag holds it in a run.
    addCard(f, 9, "double_shift");
    playCard(ctx, 9, null);
    expect(ctx.s.heat).toBe(6);
  });
});

// ---- promise 7 -----------------------------------------------------------------------------------------------------

/**
 * Promise 7's example on the built arm (fork chain closed on `loop` by T5 r1): two Coupling Rods side by side end, the
 * second fired by the first firing no Coupling Rod; two Double Shifts each fire the car before them once; a Double
 * Shift behind a Double Shift fires it, and it fires the shovel again in its own chain.
 */
function chainsEnd(run: Run): void {
  const rods = train([
    [1, "coal_shovel"],
    [2, "coupling_rod"],
    [3, "coupling_rod"],
    [4, "headbutt"],
  ]);
  run(rods.ctx, "run");
  // The first rod swaps the shovel with the second rod and fires both (a fire is told once it is done, so the rod's own
  // comes after the ones it made). The second rod, now at the front, swaps the two cars nearest it (the first rod and the
  // shovel) and fires the shovel but not the first rod. The first rod then fires the shovel again, in its own chain, and
  // its fire ends on flatcar 3, where the second rod moved it.
  expect(fired(rods.f)).toEqual([1, 2, 1, 2, 3, 4]);
  expect([rods.ctx.s.cars, rods.ctx.s.heat, repeats(rods.ctx)]).toEqual([{ 1: 3, 2: 1, 3: 2, 4: 4 }, 9, 2]);

  const shifts = train([
    [1, "coal_shovel"],
    [2, "double_shift"],
    [3, "headbutt"],
    [4, "double_shift"],
  ]);
  run(shifts.ctx, "run");
  expect(fired(shifts.f)).toEqual([1, 1, 2, 3, 3, 4]);
  expect([shifts.ctx.s.heat, hp(shifts.f), repeats(shifts.ctx)]).toEqual([6, 71, 2]);

  const stacked = train([
    [1, "coal_shovel"],
    [2, "double_shift"],
    [3, "double_shift"],
  ]);
  run(stacked.ctx, "run");
  // The shovel in its turn, then in the first Double Shift's chain and again in the second's: 9 Heat, three repeat fires.
  expect([stacked.ctx.s.heat, repeats(stacked.ctx)]).toEqual([9, 3]);
}

describe("promise 7: an activation activates a carriage at once; in one chain a card sets a given carriage activating at most once, and a carriage a Coupling Rod activated activates no Coupling Rod", () => {
  it("promise 7: two Coupling Rods side by side end; two Double Shifts each activate the carriage before them once; a Double Shift behind one adds", () => chainsEnd(runTrain));
  it("break: an activated carriage that activates nothing (fork chain's arm none, the rule before T5 r1), caught by promise 7", () => {
    const activatesNothing: Run = (ctx, how) => runTrain({ ...ctx, t: { ...ctx.t, chain: "none" } }, how);
    expect(() => chainsEnd(activatesNothing)).toThrow(FAILS);
  });
  it("under chain: none a Double Shift behind a Double Shift adds nothing", () => {
    const stacked = train(
      [
        [1, "coal_shovel"],
        [2, "double_shift"],
        [3, "double_shift"],
      ],
      GANG,
      { chain: "none" },
    );
    runTrain(stacked.ctx, "run");
    expect([stacked.ctx.s.heat, repeats(stacked.ctx)]).toEqual([6, 2]);
  });
  it("under chain: loop a Double Shift behind a Double Shift adds, and every chain still ends", () => {
    const stacked = train(
      [
        [1, "coal_shovel"],
        [2, "double_shift"],
        [3, "double_shift"],
        [4, "double_shift"],
      ],
      GANG,
      { chain: "loop" },
    );
    runTrain(stacked.ctx, "run");
    // The shovel fires in its turn and once in each Double Shift's chain: four times, 12 Heat, and six repeat fires.
    expect([stacked.ctx.s.heat, repeats(stacked.ctx)]).toEqual([12, 6]);
    // A Double Shift fired by an Open Her Up behind it would fire it again for ever but for the cap.
    const loop = train(
      [
        [1, "open_her_up"],
        [2, "double_shift"],
      ],
      GANG,
      { chain: "loop" },
    );
    runTrain(loop.ctx, "run");
    expect(fired(loop.f).length).toBeLessThan(10);
    const rods = train(
      [
        [1, "coal_shovel"],
        [2, "coupling_rod"],
        [3, "coupling_rod"],
        [4, "headbutt"],
      ],
      GANG,
      { chain: "loop" },
    );
    runTrain(rods.ctx, "run");
    // The second rod, fired by the first, may swap, but fires no Coupling Rod.
    expect(fired(rods.f)).toEqual([1, 2, 1, 2, 3, 4]);
  });
  // Regression (A1, examples-train's finding 2): a car's `fire` line named the flatcar its fire started on, so after a
  // second rod fired inside it moved it, the text game said "Car 3 fires." of a rod standing on flatcar 1.
  it("a carriage is told activating on the flatcar it stands on once it is done, after a second rod activated inside it moved it", () => {
    const rods = train([
      [1, "brace"],
      [2, "brace"],
      [3, "coupling_rod"],
      [4, "coupling_rod"],
    ]);
    runTrain(rods.ctx, "run");
    // The first rod (flatcar 3) swaps the second Brace and the second rod, which, fired on flatcar 2, swaps the first
    // Brace and the first rod: the first rod ends its fire on flatcar 1.
    expect(rods.ctx.s.cars).toEqual({ 1: 3, 2: 4, 3: 1, 4: 2 });
    const told = rods.f.log.flatMap((e) => (e.e === "mech" && e.ev === "fire" ? [[e.about?.card, e.about?.flatcar]] : []));
    expect(told).toEqual([
      [1, 1],
      [2, 2],
      [1, 3],
      [4, 2],
      [2, 4],
      [3, 1],
    ]);
  });
});

// ---- promise 8 -----------------------------------------------------------------------------------------------------

/** Promise 8's example: Heat stays between turns and costs nothing; a Steam Hammer with 1 Heat spends none. `turnStart` is what a turn's start does to the train. */
function heatStays(turnStart: (s: TrainState) => void): void {
  const { f, ctx } = train([[1, "coal_shovel"]]);
  const heatByTurn: number[] = [];
  for (let turn = 1; turn <= 3; turn++) {
    turnStart(ctx.s);
    runTrain(ctx, "run");
    heatByTurn.push(ctx.s.heat);
  }
  expect(heatByTurn).toEqual([3, 6, 9]);
  expect(f.hp).toBe(80);
  const hammer = train([[1, "steam_hammer"]]);
  hammer.ctx.s.heat = 1;
  runTrain(hammer.ctx, "run");
  turnStart(hammer.ctx.s);
  expect([hammer.ctx.s.heat, hp(hammer.f)]).toEqual([1, 75]);
}

describe("promise 8: Heat stays between turns and costs nothing by itself; a spender with too little spends none", () => {
  const turnStart = (s: TrainState): void => {
    s.turn = freshTurn();
  };
  it("promise 8: Heat across turns, and a Steam Hammer with 1 Heat", () => heatStays(turnStart));
  it("break: Heat reset at a turn's start, caught by promise 8", () => {
    expect(() =>
      heatStays((s) => {
        turnStart(s);
        s.heat = 0;
      }),
    ).toThrow(FAILS);
  });
});

// ---- promise 13 ----------------------------------------------------------------------------------------------------

/** Promise 13's example: Dead Man's Switch fires every other car when it is knocked loose, hooked or uncoupled. */
function switchFires(off: Leave): void {
  for (const to of ["discard", "hook", "hand"] as const) {
    const { f, ctx } = train([
      [1, "coal_shovel"],
      [2, "headbutt"],
      [3, "dead_mans_switch"],
    ]);
    ctx.s.drag = 1;
    expect(off(ctx, 3, to)).toBe(3);
    expect([to, ctx.s.heat, hp(f), repeats(ctx)]).toEqual([to, 3, 73, 0]);
    expect(to === "hook" ? ctx.s.hook : to === "hand" ? f.hand : f.discard).toEqual([3]);
  }
}

describe("promise 13: Dead Man's Switch activates every other carriage when it is knocked loose, hooked or uncoupled", () => {
  it("promise 13: knocked loose, hooked and uncoupled, each activates every other carriage, even sitting out for Drag", () => switchFires(leave));
  it("promise 13: uncoupled by a played Cut Loose, and from the run by a coupled one", () => {
    const played = train([
      [1, "coal_shovel"],
      [2, "headbutt"],
      [3, "dead_mans_switch"],
    ]);
    addCard(played.f, 9, "cut_loose");
    playCard(played.ctx, 9, null);
    expect([played.ctx.s.heat, hp(played.f), played.f.hand]).toEqual([3, 73, [3]]);
    // The Works' break: Cut Loose ahead of the switch at the back uncouples it in the run, and every other car fires again;
    // the Cut Loose that fire wakes finds no car behind it.
    const run = train([
      [1, "coal_shovel"],
      [2, "headbutt"],
      [3, "cut_loose"],
      [4, "dead_mans_switch"],
    ]);
    runTrain(run.ctx, "run");
    expect([run.ctx.s.heat, hp(run.f), run.f.hand, run.ctx.s.cars]).toEqual([6, 71, [4], { 1: 1, 2: 2, 3: 3 }]);
  });
  it("break: a hooked Dead Man's Switch that activates nothing, caught by promise 13", () => {
    const hookedQuietly: Leave = (ctx, flatcar, to) => {
      if (to !== "hook") return leave(ctx, flatcar, to);
      const uid = ctx.s.cars[String(flatcar)] ?? null;
      delete ctx.s.cars[String(flatcar)];
      if (uid !== null) ctx.s.hook.push(uid);
      return uid;
    };
    expect(() => switchFires(hookedQuietly)).toThrow(FAILS);
  });
});

// ---- the rest of the run -------------------------------------------------------------------------------------------

describe("the run's locomotive, its last run and the carriage names", () => {
  it("Cowbell activates the first carriage to activate twice; Pressure Gauge pays for three paints; Brazier burns coupled Cinders", () => {
    const { f, ctx } = train([
      [1, "coal_shovel"],
      [2, "headbutt"],
      [3, "mail_car"],
    ]);
    addCard(f, 9, "cinder");
    onFlatcar(ctx, f, 4, 9);
    for (const fit of ["brass_bell", "pressure_gauge", "ash_pan"] as const) f.fittings.add(fit);
    expect(runTrain(ctx, "run")).toBe(3);
    expect([fired(f), ctx.s.heat, f.energy, repeats(ctx)]).toEqual([[1, 1, 2, 3], 3 + 3 + 2, 4, 1]);
  });
  // T4 r1 verifier, finding 8: paying at two paints passed every test.
  it("a fitting that has the back carriage activate twice leaves a train of one alone: its back carriage is the front one", () => {
    const twiceAtTheBack = (cars: readonly (readonly [number, CardKey])[]): number[] => {
      const { f, ctx } = train(cars);
      boltOn(f, { do: "while", what: "twice", who: "rear" });
      runTrain(ctx, "run");
      return fired(f);
    };
    expect(twiceAtTheBack([[1, "brace"], [3, "brace"]])).toEqual([1, 3, 3]);
    expect(twiceAtTheBack([[3, "brace"]])).toEqual([3]);
  });

  it("Pressure Gauge pays nothing for two paints", () => {
    const { f, ctx } = train([
      [1, "coal_shovel"],
      [2, "headbutt"],
    ]);
    f.fittings.add("pressure_gauge");
    const energy = f.energy;
    runTrain(ctx, "run");
    expect(f.energy).toBe(energy);
  });
  it("Pressure Gauge pays once a turn, in whichever pass comes first", () => {
    const { f, ctx } = train([
      [1, "coal_shovel"],
      [2, "headbutt"],
      [3, "brace"],
    ]);
    f.fittings.add("pressure_gauge");
    runTrain(ctx, "run");
    runTrain(ctx, "highball");
    expect(f.energy).toBe(4);
    ctx.s.turn = freshTurn();
    runTrain(ctx, "run");
    expect(f.energy).toBe(5);
  });
  it("keeps the last whole run's damage by carriage, and a highball clears the Drag", () => {
    const { ctx } = train([
      [1, "headbutt"],
      [2, "rivet_gun"],
    ]);
    ctx.s.drag = 1;
    runTrain(ctx, "run");
    expect([ctx.s.lastRun, ctx.s.drag]).toEqual([{ 1: 2 }, 1]);
    runTrain(ctx, "highball");
    expect([ctx.s.lastRun, ctx.s.drag]).toEqual([{ 1: 2, 2: 3 }, 0]);
  });
  it("keeps what Block each carriage gained in the last whole pass, a highball's too, and nothing of the pass before it", () => {
    const { ctx } = train([
      [1, "brace"],
      [2, "headbutt"],
      [3, "cowcatcher"],
    ]);
    expect(ctx.s.lastBlock).toBeUndefined();
    runTrain(ctx, "run");
    const whole = ctx.s.lastBlock!;
    expect([Object.keys(whole), whole["1"]! > 0, whole["3"]! > 0]).toEqual([["1", "3"], true, true]);
    delete ctx.s.cars["1"];
    runTrain(ctx, "highball");
    expect(Object.keys(ctx.s.lastBlock!)).toEqual(["3"]);
  });
  it("names the next card ahead and behind, not the next flatcar, and the train's ends", () => {
    const { ctx } = train([
      [1, "headbutt"],
      [3, "brace"],
      [4, "brace"],
    ]);
    expect([carAt(ctx, "ahead", 3), carAt(ctx, "behind", 1), carAt(ctx, "ahead", 1), carAt(ctx, "front", null), carAt(ctx, "rear", null), carAt(ctx, "behind", null)]).toEqual([1, 3, null, 1, 4, null]);
  });
  it("frees the flatcar a carriage leaves, and its boarder boards nothing", () => {
    const { f, ctx } = train([[1, "headbutt"]], [{ key: "rustler", hp: 30, at: "aboard" }]);
    ctx.s.boarders["1"] = 100;
    expect([leave(ctx, 1, "discard"), leave(ctx, 1, "discard"), ctx.s.cars, ctx.s.boarders, f.discard]).toEqual([1, null, {}, {}, [1]]);
  });
});

// ---- a carriage alight ---------------------------------------------------------------------------------------------

describe("a carriage alight activates once more in its own turn of a pass", () => {
  it("a repeat each pass, told as the fire's; with Cowbell the front one activates three times", () => {
    const { f, ctx } = train([
      [1, "coal_shovel"],
      [2, "headbutt"],
    ]);
    ctx.s.alight = { 1: 2, 2: 2 };
    runTrain(ctx, "run");
    expect([fired(f), ctx.s.heat, repeats(ctx)]).toEqual([[1, 1, 2, 2], 6, 2]);
    expect(f.log.flatMap((e) => (e.e === "mech" && e.ev === "firing" ? [e.n] : []))).toEqual([0, 1, 0, 1]);
    f.log.length = 0;
    f.fittings.add("brass_bell");
    runTrain(ctx, "run");
    expect(fired(f)).toEqual([1, 1, 1, 2, 2]);
  });

  it("once for each other card that activates it, and not at all while it sits out", () => {
    const { f, ctx } = train([
      [1, "headbutt"],
      [2, "double_shift"],
      [3, "brace"],
    ]);
    ctx.s.alight = { 1: 2, 3: 2 };
    ctx.s.drag = 1;
    runTrain(ctx, "run");
    // Headbutt in its turn, twice; Double Shift's once more; the brace sits out for the Drag.
    expect(fired(f)).toEqual([1, 1, 1, 2]);
  });
});

// ---- a carriage leaves ---------------------------------------------------------------------------------------------

describe("what a carriage leaves behind", () => {
  it("its cows climb onto the next carriage behind, else ahead, else into the cab, whichever way it goes", () => {
    for (const to of ["discard", "hand", "hook"] as const) {
      const { f, ctx } = train([
        [1, "brace"],
        [2, "brace"],
        [4, "brace"],
      ]);
      ctx.s.cows = { 2: 3, 3: 1 };
      leave(ctx, 2, to);
      expect(ctx.s.cows, to).toEqual({ 3: 4 });
      expect(f.log).toContainEqual({ e: "mech", ev: "cows", n: 3, about: { card: 3, flatcar: 4 } });
      leave(ctx, 4, to);
      expect(ctx.s.cows, to).toEqual({ 1: 4 });
      leave(ctx, 1, to);
      expect([ctx.s.cows, ctx.s.cab], to).toEqual([{}, 4]);
      expect(f.log.at(-1)).toEqual({ e: "mech", ev: "cab", n: 4 });
    }
  });

  it("a Powder Car goes off with its cows counted, and then they climb", () => {
    const { f, ctx } = train([
      [1, "powder_car"],
      [2, "brace"],
    ]);
    ctx.s.cows = { 1: 2 };
    leave(ctx, 1, "hand");
    expect([hp(f), ctx.s.cows]).toEqual([75 - 20, { 2: 2 }]);
  });

  it("its fire goes out: laid again, it is not alight", () => {
    const { ctx } = train([[1, "brace"]]);
    ctx.s.alight = { 1: 2 };
    leave(ctx, 1, "hand");
    expect(ctx.s.alight).toEqual({});
  });

  it("the turn it was to sit out: laid again, it activates in the next pass, and one that stayed sits it out", () => {
    const { f, ctx } = train([
      [1, "brace"],
      [2, "brace"],
    ]);
    ctx.s.resting = [1, 2];
    leave(ctx, 1, "hand");
    onFlatcar(ctx, f, 1, 1);
    expect(runTrain(ctx, "run")).toBe(1);
    expect(fired(f)).toEqual([1]);
    expect(runTrain(ctx, "run")).toBe(2);
  });
});

// ---- regressions: what a pass remembers of a carriage, after a Coupling Rod moved it -------------------------------

describe("what a pass remembers of a carriage goes with it when a Coupling Rod swaps it", () => {
  // Cause: each was kept by flatcar, so after a swap it was read of the carriage standing there now.
  it("regression: Bellows reads the Heat of the carriage now ahead of it, not of the one that stood there", () => {
    const { ctx, f } = train([
      [1, "coal_shovel"],
      [2, "bellows"],
      [3, "brace"],
    ]);
    runTrain(ctx, "run");
    addCard(f, 8, "coupling_rod");
    addCard(f, 9, "dead_mans_switch");
    playCard(ctx, 8, null);
    expect(ctx.s.cars).toEqual({ 1: 3, 2: 2, 3: 1 });
    const before = ctx.s.heat;
    // The shovel is knocked off the back, and Brace and Bellows activate: the Brace ahead has made no Heat.
    playCard(ctx, 9, null);
    expect(ctx.s.heat - before).toBe(4);
  });

  it("regression: the Devil pulls off the carriage that dealt the most, wherever a swap left it", () => {
    const { ctx, f } = train([
      [1, "rivet_gun"],
      [2, "coupling_rod"],
      [3, "headbutt"],
    ]);
    runTrain(ctx, "run");
    // The Rivet Gun dealt 3 on each flatcar; the Headbutt dealt its 2 on the front one, which then read 5.
    expect([ctx.s.cars, ctx.s.lastRun]).toEqual([{ 1: 3, 2: 2, 3: 1 }, { 1: 6, 3: 2 }]);
    enemyOpApply(ctx, "pull", 0, 100);
    expect(f.discard).toEqual([1]);
  });

  it("regression: a Dining Car is paid once for the third card, moved or not", () => {
    const { ctx, f } = train([
      [1, "dining_car"],
      [3, "brace"],
    ]);
    const draws = (n: number): void => {
      for (let i = 0; i < n; i++) happens(ctx, "drawn", {}, newChain("hand"));
    };
    draws(3);
    addCard(f, 8, "coupling_rod");
    playCard(ctx, 8, null);
    expect(ctx.s.cars).toEqual({ 1: 2, 3: 1 });
    draws(1);
    expect(f.energy).toBe(4);
  });
});
