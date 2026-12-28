// With the riders' own carriages (variants/riders-carriages.ts), what the sentence of each says is what happens to the card
// on it, beside the same turn on a plain train; and the rule stays with its place, whatever becomes of the train. Every turn
// here is held to what the page said of it (helpers/scene.ts).

import { describe, expect, it } from "vitest";
import type { Action, Game, GameState, Profile } from "../../../packages/core/src/index.ts";
import { NEW_PROFILE, legalAction, newRun, observe, profileAfterRun, seed, step, withOpened } from "../../../packages/core/src/index.ts";
import { renderObservation } from "../../../packages/protocol/src/index.ts";
import { game as pack } from "../content/index.ts";
import { STARTER, card } from "../content/keys.ts";
import { drag, hit, onCar, word } from "../content/foes/rows.ts";
import type { RiderKey } from "../content/riders.ts";
import { RIDERS, RIDER_KEYS } from "../content/riders.ts";
import { stopNow } from "../mechanics/road/index.ts";
import { carriageWords, ownersName } from "../mechanics/road/terms.ts";
import { payloadOf } from "../mechanics/train/payload.ts";
import { TRAIN_TUNING } from "../mechanics/train/tuning.ts";
import { trainValue } from "../mechanics/train/value.ts";
import type { TrainView } from "../mechanics/train/view.ts";
import type { Act, ActKind, StandingName, TrainRun } from "../mechanics/types.ts";
import { winFight } from "./helpers/chart-walk.ts";
import { gameOfFoes } from "./helpers/own-foes.ts";
import { between, inFight, standing } from "./helpers/road-stops.ts";
import type { Scene, Setting } from "./helpers/scene.ts";
import { bites, foe, hits, scene } from "./helpers/scene.ts";
import { act, fightOf, fixture, flat, read, trainIn, trainRunOf, withRiders } from "./helpers/train-fixture.ts";

// ---- the same turn on her train and on a plain one --------------------------------------------------------------------

/** Hers is the third carriage of five: two plain ones, hers, the Milkers', whose rule does nothing before the fight is won, and Buck's, a plain one. */
const HERS = 3;
const aboard = (who: RiderKey, o: Setting): Scene => scene({ ...o, riders: [who, "old_milkers"], flatcars: 5 });
const plain = (o: Setting): Scene => scene({ ...o, riders: [], flatcars: 5 });
/** What a turn comes to with her aboard, and on the plain train. */
const beside = <T,>(who: RiderKey, o: Setting, does: (s: Scene) => T): [hers: T, plain: T] => [does(aboard(who, o)), does(plain(o))];

const HP = 200;
const dealt = (s: Scene): number => HP - s.foes[0]!;
/** What a Headbutt's carriage deals each time it activates. */
const ONE = dealt(plain({ cars: ["headbutt"] }).end());

const says = (who: RiderKey): string => carriageWords(fixture, who)!;
/** The number of an act of hers, or of what her carriage holds. */
function numberOf(who: RiderKey, kind: ActKind | StandingName): number {
  const acts = RIDERS[who].carriage!.rules.flatMap((r): readonly Act[] => (r.do === "on" ? r.then : [r]));
  return (acts.find((a) => (a.do === "while" ? a.what : a.do) === kind) as { readonly n: number }).n;
}

describe("the card on a rider's carriage", () => {
  it(says("mabel"), () => {
    const cars = ["headbutt+", "brace", "headbutt"] as const;
    const s = aboard("mabel", { cars });
    const moved = s.move("headbutt", 1);
    expect([moved.train, dealt(moved)]).toEqual([["headbutt", "brace", "headbutt+"], ONE]);
    // The one that took its place there can go from it too, but has nothing left to do by it this turn.
    const both = moved.move("headbutt+", 5);
    expect([both.train, dealt(both)]).toEqual([["headbutt", "brace", null, null, "headbutt+"], ONE]);
    const next = moved.end();
    expect(dealt(next.move("headbutt+", 5))).toBeGreaterThan(dealt(next));
    // No other carriage can be moved, and on a plain train none can.
    expect(() => s.move("headbutt+", 2)).toThrow("the engine refuses");
    expect(() => plain({ cars }).move("headbutt", 1)).toThrow("the engine refuses");
    // The first a turn that Moove Over has activate is another.
    const over = aboard("mabel", { cars: ["moove_over", "brace", "headbutt"] }).move("headbutt", 5);
    expect(dealt(over.move("headbutt", 4))).toBe(2 * ONE);
  });

  it(says("cow_on_the_line"), () => {
    const less = numberOf("cow_on_the_line", "saves");
    const turn = (o: Setting) => beside("cow_on_the_line", { cars: ["brace", "brace", "headbutt"], ...o }, (s) => {
      const then = s.end();
      return { lost: s.health - then.health, train: then.train };
    });
    const [hers, other] = turn({ foes: [hits(20)], block: 5 });
    expect([hers.lost, hers.train]).toEqual([other.lost - less, ["brace", "brace"]]);
    expect([other.lost, other.train]).toEqual([15, ["brace", "brace", "headbutt"]]);
    // A hit on another carriage, which takes its own part of it first.
    const [aimed, asEver] = turn({ foes: [bites(20, "front")] });
    expect([aimed.lost, aimed.train, asEver.train]).toEqual([asEver.lost - less, [null, "brace"], [null, "brace", "headbutt"]]);
    // A small one takes the card all the same, and one that is stopped does not.
    expect(turn({ foes: [hits(3)] })[0]).toEqual({ lost: 0, train: ["brace", "brace"] });
    expect(turn({ foes: [hits(9)], block: 9 })[0]).toEqual({ lost: 0, train: ["brace", "brace", "headbutt"] });
  });

  it(says("night_shift"), () => {
    const cars = ["brace", "brace", "headbutt"] as const;
    expect(beside("night_shift", { cars, energy: 1 }, (s) => dealt(s.end()))).toEqual([2 * ONE, ONE]);
    expect(beside("night_shift", { cars, energy: 0 }, (s) => dealt(s.end()))).toEqual([ONE, ONE]);
    expect(beside("night_shift", { cars: ["headbutt", "brace", "brace"], energy: 1 }, (s) => dealt(s.end()))).toEqual([ONE, ONE]);
  });

  it(says("ezra"), () => {
    const o: Setting = { hand: ["headbutt", "milk_it"] };
    const played = dealt(plain(o).play("headbutt"));
    expect(beside("ezra", o, (s) => dealt(s.end({ lay: { [HERS]: "headbutt" } })))).toEqual([2 * ONE + played, 2 * ONE]);
    // One coupled elsewhere does not, with a card on Ezra's or none.
    for (const cars of [[], ["brace", "brace", "brace"]] as const) expect(dealt(aboard("ezra", { ...o, cars }).end({ lay: { 4: "headbutt" } }))).toBe(2 * ONE);
    // Milk It has a card you couple do it once wherever it is.
    expect(beside("ezra", o, (s) => dealt(s.play("milk_it").end({ lay: { [HERS]: "headbutt" } })))).toEqual([2 * ONE + 2 * played, 2 * ONE + played]);
    // It is where the card lies as the turn ends that counts.
    const from = (first: number, then: number): number => {
      const s = aboard("ezra", o).lay("headbutt", first);
      const { card } = trainIn(s.s, s.game).laid[0]!;
      return HP - read(act(act(s.s, `mech:train:lay:${card}@${then}`, s.game).state, "endTurn:", s.game).state, s.game).enc.enemies[0]!.hp;
    };
    expect([from(HERS, 4), from(4, HERS)]).toEqual([2 * ONE, 2 * ONE + played]);
  });

  it(says("nell"), () => {
    const o: Setting = { cars: ["brace", "brace", "headbutt"], hand: ["brace", "brace"] };
    expect(beside("nell", o, (s) => dealt(s.lay("brace", 4).lay("brace", 5).end()))).toEqual([3 * ONE, ONE]);
    // The one coupled there is no other card.
    expect(beside("nell", { cars: ["brace", "brace"], hand: ["headbutt"] }, (s) => dealt(s.end({ lay: { [HERS]: "headbutt" } })))).toEqual([2 * ONE, 2 * ONE]);
  });

  it(says("lookout"), () => {
    const o: Setting = { cars: ["headbutt", "brace", "headbutt"] };
    expect(beside("lookout", o, (s) => dealt(s.end({ lever: "highball" })))).toEqual([5 * ONE, 4 * ONE]);
    expect(beside("lookout", o, (s) => dealt(s.end()))).toEqual([2 * ONE, 2 * ONE]);
  });

  it(says("lamplighter"), () => {
    const o: Setting = { cars: ["headbutt"], hand: ["headbutt"] };
    const lit = (s: Scene): readonly boolean[] => s.shown.flatcars.map((f) => f.alight !== null);
    const [hers, other] = beside("lamplighter", o, (s) => s.end({ lay: { [HERS]: "headbutt" } }));
    expect([lit(hers), lit(other)]).toEqual([[false, false, true, false, false], [false, false, false, false, false]]);
    expect([dealt(hers), dealt(other)]).toEqual([4 * ONE, 3 * ONE]);
    expect([hers.end(), other.end()].map((s) => [s.train, s.hand.includes("headbutt")])).toEqual([[["headbutt"], true], [["headbutt", null, "headbutt"], false]]);
  });

  it(says("top_pen"), () => {
    const cows = numberOf("top_pen", "cows");
    const o: Setting = { hand: ["headbutt", "brace"] };
    const [hers, other] = beside("top_pen", o, (s) => s.end({ lay: { 1: "brace", [HERS]: "headbutt" } }));
    expect([hers.cows, other.cows]).toEqual([[0, 0, cows], [0, 0, 0]]);
    expect(dealt(hers) - dealt(other)).toBe(2 * cows);
  });

  it(says("old_milkers"), () => {
    const n = numberOf("old_milkers", "heal");
    const THEIRS = 4;
    const o: Setting = { hand: ["headbutt", "brace"], health: 40 };
    /** Ends the turn with its last foe about to fall as the next one starts. */
    const wins = (s: Scene): Scene => s.change({ foeHp: 1 }).end();
    /** What they heal: the health after a fight so played, over what it is on a plain train. */
    const heals = (does: (s: Scene) => Scene, more: Setting = {}): number => {
      const [hers, other] = beside("nell", { ...o, ...more }, does);
      expect([hers, other].map((s) => s.s.screen.screen)).toEqual(["reward", "reward"]);
      return hers.health - other.health;
    };
    expect(heals((s) => wins(s.end({ lay: { [THEIRS]: "headbutt" } })))).toBe(n);
    // A longer fight pays them no more.
    expect(heals((s) => wins(s.end({ lay: { [THEIRS]: "headbutt" } }).end().end().end()))).toBe(n);
    // One coupled elsewhere, or there a turn later.
    expect(heals((s) => wins(s.end({ lay: { 1: "headbutt" } })))).toBe(0);
    expect(heals((s) => wins(s.end({ lay: { 1: "headbutt" } }).end({ lay: { [THEIRS]: "brace" } })))).toBe(0);
    // One that is destroyed, and one laid there again after it.
    const bitten: Setting = { foes: [foe([[onCar(30, "car:rear")], [drag(0)]])] };
    expect(heals((s) => wins(s.end({ lay: { 1: "headbutt", [THEIRS]: "brace" } })), bitten)).toBe(0);
    expect(heals((s) => wins(s.end({ lay: { 1: "headbutt", [THEIRS]: "brace" } }).end({ lay: { [THEIRS]: "brace" } })), bitten)).toBe(0);
    // A dead carriage there.
    expect(heals((s) => wins(s.play("blowdown").end()), { hand: ["blowdown"], cars: ["headbutt", "brace", "brace"] })).toBe(0);
    // A fight won in its first turn: as that turn ends, and by a card played with one laid there.
    expect(heals((s) => s.change({ foeHp: 1 }).end({ lay: { [THEIRS]: "headbutt" } }))).toBe(n);
    expect(heals((s) => s.change({ foeHp: 1 }).lay("brace", THEIRS).play("headbutt"))).toBe(n);
    expect(heals((s) => s.change({ foeHp: 1 }).play("headbutt"))).toBe(0);
  });

  it("counts on each of the Old Milkers' two, where Buck's has their rule, and on Buck's alone", () => {
    const n = numberOf("old_milkers", "heal");
    const after = (riders: readonly RiderKey[], bucks?: RiderKey): number =>
      scene({ riders, flatcars: 5, hand: ["headbutt", "brace"], health: 40, ...(bucks === undefined ? {} : { bucks }) }).end({ lay: { 4: "headbutt", 5: "brace" } }).change({ foeHp: 1 }).end().health;
    const none = after([]);
    expect([after(["old_milkers"]), after(["old_milkers"], "old_milkers"), after(["nell"], "old_milkers")].map((h) => h - none)).toEqual([n, 2 * n, n]);
  });
});

// ---- what the players that are programs take it for ------------------------------------------------------------------

it("the night shift's is worth nothing more to a player whose hand spends every turn's energy, and more to one with some left", () => {
  const worth = (s: Scene): number => trainValue(read(s.s, s.game), trainIn(s.s, s.game));
  const cars = ["brace", "brace", "headbutt"] as const;
  // Ten Braces to draw, five a turn at 1 energy each.
  const [hers, other] = beside("night_shift", { cars }, worth);
  expect(hers).toBe(other);
  // Every card but the coupled ones is a Cut Loose, which costs nothing.
  const free = (s: Scene): Scene => {
    const { cars: on } = trainIn(s.s, s.game);
    for (const c of Object.values(s.s.run.deck)) if (!Object.values(on).includes(c.uid as number)) Object.assign(c, { card: card("cut_loose") });
    return s;
  };
  const [works, rests] = beside("night_shift", { cars }, (s) => worth(free(s)));
  expect(works).toBeGreaterThan(rests);
});

// ---- when it does nothing ----------------------------------------------------------------------------------------------

/** Those whose rule is the card's: what the Old Milkers' does as the fight is won is read above. */
const RULED = RIDER_KEYS.filter((k) => k !== "old_milkers");

/** Two turns in which each of the rules has something to do: `first` stands on her place, others couple, a Highball is made, a hit gets past her Block, and what stands there is moved where it can be. */
function twoTurns(s: Scene, first: "live" | "dead"): unknown {
  const stood = first === "dead" ? s.play("blowdown") : s.lay("headbutt", HERS);
  const on = stood.lay("brace", 4).lay("headbutt", 5).end({ lever: "highball" });
  const move = `mech:train:move:${trainIn(on.s, on.game).cars[HERS]}@1`;
  const moved = legalAction(on.game, on.s, move) === null ? on.s : act(on.s, move, on.game).state;
  const then = act(moved, "endTurn:", on.game).state;
  const { enc, run } = read(then, on.game);
  return [on.foes, on.health, on.train, on.cows, on.energy, moved === on.s, enc.enemies.map((e) => e.hp), run.hp, enc.player.block];
}

describe("a dead carriage", () => {
  const o: Setting = { cars: ["brace", "brace"], hand: ["blowdown", "headbutt", "headbutt", "brace"], foes: [hits(9)] };
  it.each(RULED.map((k) => [RIDERS[k].name, k] as const))("keeps the rule of the place silent, and any other card on it does not: %s", (_, who) => {
    const [silent, never] = beside(who, o, (s) => twoTurns(s, "dead"));
    expect(silent).toEqual(never);
    const [hers, other] = beside(who, o, (s) => twoTurns(s, "live"));
    expect(hers).not.toEqual(other);
  });
});

// ---- its light on the page ----------------------------------------------------------------------------------------------

describe("the page is told of the place whose rule does something, and of no other", () => {
  const o: Setting = { cars: ["brace", "brace"], hand: ["headbutt", "headbutt", "brace"], foes: [hits(9)] };
  /** The places told of in a turn that ends in a Highball, a card moved from `HERS` where one can be, and the turn after it. */
  function lit(at: Scene): readonly number[] {
    const said: (readonly number[])[] = [];
    const does = (s: GameState, action: Action): GameState => {
      const r = step(at.game, s, action, { events: true });
      if (!r.ok) throw new Error(r.rejected.reason);
      said.push(flat(r.events).flatMap((e) => (e.e === "mech" && e.by === "train" && e.ev === "theirs" ? [(e.about?.block ?? -1) + 1] : [])));
      return r.state;
    };
    const on = does(at.lay("headbutt", HERS).lay("brace", 4).lay("headbutt", 5).s, { t: "endTurn", payload: payloadOf({ lays: [], lever: "highball" }) });
    const move = legalAction(at.game, on, `mech:train:move:${trainIn(on, at.game).cars[HERS]}@1`);
    does(move === null ? on : does(on, move.action), { t: "endTurn", payload: "" });
    return [...new Set(said.flat())];
  }
  it.each(RULED.map((k) => [RIDERS[k].name, k] as const))("%s", (_, who) => {
    expect(beside(who, o, lit)).toEqual([[HERS], []]);
  });
});

// ---- the place and the train -------------------------------------------------------------------------------------------

const trainSeen = (game: Game, s: GameState): TrainView => (observe(game, s).screen as unknown as { readonly mech: { readonly train: TrainView } }).mech.train;
/** Whose carriages the page shows, by their places. */
const whose = (v: TrainView): readonly string[] => v.flatcars.flatMap((f) => (f.whose === undefined ? [] : [`${f.flatcar} ${f.whose.name}`]));
const run = (riders: readonly RiderKey[], flatcars: number) => (r: TrainRun): TrainRun => ({ ...r, riders, flatcars });

describe("whose a place is", () => {
  it("is counted from the back in the order they came aboard, before Buck's, and what a full train or a fitting lacks is a plain one", () => {
    const seen = (r: Partial<TrainRun>, fittings: Setting["fittings"] = []) => whose(trainSeen(withRiders(), fightOf("second", STARTER, { game: withRiders(), fittings, run: (x) => ({ ...x, ...r }) })));
    const both: Partial<TrainRun> = { riders: ["nell", "top_pen"], flatcars: 6 };
    expect(seen(both)).toEqual(["4 Nell's", "5 The top pen's"]);
    expect(seen({ ...both, flatcars: 8 })).toEqual(["6 Nell's", "7 The top pen's"]);
    expect(seen(both, ["flying_switch"])).toEqual(["3 Nell's", "4 The top pen's"]);
    expect(seen(both, ["long_siding"])).toEqual(["4 Nell's", "5 The top pen's"]);
    // The Hangman has Buck's, at the back.
    expect(seen({ ...both, backCar: "taken" })).toEqual(["4 Nell's", "5 The top pen's"]);
    expect(seen({ ...both, bucks: "night_shift" })).toEqual(["4 Nell's", "5 The top pen's", "6 Buck's"]);
    expect(seen({ ...both, bucks: "night_shift", backCar: "taken" })).toEqual(["4 Nell's", "5 The top pen's"]);
    // No plain one is left to go, so the first who came has none.
    expect(seen({ ...both, flatcars: 2 })).toEqual(["1 The top pen's"]);
  });

  it("is the new rider's on a full train too: hers takes the place of a plain one, and the money is paid beside it", () => {
    const game = withRiders(pack);
    const at = standing("pickup", { act: 2, train: { flatcars: TRAIN_TUNING.cap, riders: ["mabel"] } });
    const way = stopNow(game, at.run)!.ways[0]!;
    const key = way.payload.replace("road:", "") as RiderKey;
    const pays = TRAIN_TUNING.pickUpAtCap;
    // In the middle of a sentence, so it is "the night shift's" there.
    expect(way.gives).toContain(`Your train is full: ${ownersName(RIDERS[key].name).replace(/^The /, "the ")} carriage takes the place of a plain one, and you get ${pays} money.`);
    const after = act(at, `mech:train:${way.payload}`, game).state;
    expect([after.run.gold - at.run.gold, trainRunOf(after).flatcars]).toEqual([pays, TRAIN_TUNING.cap]);
    const fight = fightOf("second", STARTER, { game: withRiders(), run: () => trainRunOf(after) });
    expect(whose(trainSeen(withRiders(), fight))).toEqual([`${TRAIN_TUNING.cap - 2} Mabel's`, `${TRAIN_TUNING.cap - 1} ${ownersName(RIDERS[key].name)}`]);
  });

  it("goes with it as a foe turns the train round and as places leave it", () => {
    const game = gameOfFoes({ turner: foe([[word("turn")], [onCar(30, "car:front")], [drag(0)]]) }, undefined, withRiders());
    const s0 = fightOf("second", STARTER, { game, fittings: ["long_siding"], run: run(["nell"], 6) });
    const s1 = act(s0, "endTurn:", game).state;
    const s2 = act(s1, "endTurn:", game).state;
    // Six places and two boxcars behind them; turned; and the boxcar in front destroyed.
    expect([s0, s1, s2].map((s) => whose(trainSeen(game, s)))).toEqual([["5 Nell's"], ["4 Nell's"], ["3 Nell's"]]);
  });

  it("is where its rule holds after the train was turned round, and no more where it was", () => {
    const turned = (riders: readonly RiderKey[], at: number): number => {
      const s = scene({ riders, flatcars: 5, foes: [foe([[word("turn")], [drag(0)]])], hand: ["headbutt"], energy: 9 }).end();
      const loaded = s.end({ lay: { [at]: s.hand.includes("headbutt") ? "headbutt" : "brace" } });
      return loaded.cows.reduce((a, b) => a + b, 0);
    };
    // Hers was the fourth of five, and is the second.
    expect([turned(["top_pen"], 2), turned(["top_pen"], 4), turned([], 2)]).toEqual([numberOf("top_pen", "cows"), 0, 0]);
  });

  it.each([
    ["destroyed", "end", onCar(30, "car:rear"), {}],
    ["held until its foe falls", "end", word("hook:rear"), {}],
    ["destroyed for a Highball", "highball", word("cut"), {}],
    ["kicked off by the foe that stood on it", "end", word("kick", 1), { [HERS]: 0 }],
  ] as const)("keeps its rule when the card on it is %s", (_, lever, takes, stands) => {
    const cows = (riders: readonly RiderKey[]): readonly number[] => {
      const s = scene({ riders, flatcars: 5, cars: ["brace", "brace", "headbutt"], hand: ["headbutt"], foes: [foe([[takes], [drag(0)]])], aboard: stands });
      const gone = s.end({ lever });
      expect(gone.train).toEqual(["brace", "brace"]);
      return gone.end({ lay: { [HERS]: gone.hand.includes("headbutt") ? "headbutt" : "brace" } }).cows;
    };
    expect([cows(["top_pen", "old_milkers"])[HERS - 1], cows([])[HERS - 1]]).toEqual([numberOf("top_pen", "cows"), 0]);
  });

  it("does what goes on for as long as a foe stands there, and nothing as something happens", () => {
    const o: Setting = { cars: ["brace", "brace", "headbutt"], hand: ["brace"], aboard: { [HERS]: 0 } };
    const [saved, whole] = beside("cow_on_the_line", { ...o, foes: [hits(20)] }, (s) => s.health - s.end().health);
    expect(whole - saved).toBe(numberOf("cow_on_the_line", "saves"));
    expect(beside("nell", o, (s) => dealt(s.end({ lay: { 4: "brace" } })))).toEqual([0, 0]);
  });

  it("does not wait for the pass a held carriage misses", () => {
    const held: Setting = { cars: ["brace", "brace", "headbutt"], hand: ["brace"], drag: 5 };
    expect(beside("nell", held, (s) => dealt(s.end({ lay: { 4: "brace" } })))).toEqual([ONE, 0]);
    expect(beside("night_shift", held, (s) => dealt(s.end()))).toEqual([ONE, 0]);
  });

  it("reaches a foe with only the front places beside him once a Highball has brought it up to him", () => {
    const from = (n: number) => beside("nell", { cars: ["brace", "brace", "headbutt"], hand: ["brace"], foes: [foe([[hit(1)]], HP, { beside: { n } })] }, (s) => dealt(s.end({ lay: { 4: "brace" }, lever: "highball" })));
    expect([from(HERS - 2), from(HERS - 1)]).toEqual([[0, 0], [3 * ONE, 2 * ONE]]);
  });

  it("is said of an empty carriage and a loaded one, on the page and in the text game", () => {
    const s = aboard("nell", { cars: ["brace", "brace"], hand: ["headbutt"] });
    const laid = s.lay("headbutt", HERS);
    const lines = (x: Scene): string => renderObservation(observe(x.game, x.s)).split("\n").find((l) => l.includes(`Carriage ${HERS}:`))!;
    for (const x of [s, laid, laid.end()]) {
      expect(x.shown.flatcars.map((f) => f.whose)).toEqual([undefined, undefined, { rider: "nell", name: "Nell's", says: says("nell") }, { rider: "old_milkers", name: "The Old Milkers'", says: says("old_milkers") }, undefined]);
      expect(lines(x)).toContain("Nell's: whenever you couple another card, the card here activates again.");
    }
  });
});

// ---- Buck's --------------------------------------------------------------------------------------------------------------

describe("Buck's carriage", () => {
  const game = withRiders(pack);
  /** A run at the first switch, his cards held out, and the same in its first fight with them left there. */
  const atSwitch = (n: number, profile: Profile, g = game): GameState => newRun(g, { seed: seed(n), difficulty: "regular", profile });
  const fights = (s: GameState, g = game): GameState => act(s, "mech:train:buck:pass", g).state;
  const once = profileAfterRun(NEW_PROFILE, fights(atSwitch(1, NEW_PROFILE)));

  it("is plain in a player's first run, then has a rule he never had on it till he has had all nine, and then the one he had longest ago", () => {
    let profile = NEW_PROFILE;
    const had: (RiderKey | undefined)[] = [];
    for (let n = 1; n <= 14; n++) {
      const s = fights(atSwitch(n, profile));
      had.push(trainRunOf(s).bucks);
      // Every second one is given up in its first fight, the others lost there.
      profile = n % 2 === 0 ? withOpened(profile, s) : profileAfterRun(profile, s);
    }
    const [first, ...later] = had;
    expect(first).toBeUndefined();
    expect(later.slice(0, 9).sort()).toEqual([...RIDER_KEYS].sort());
    expect(later.slice(9)).toEqual(had.slice(1, 5));
  });

  it("is plain for whoever has not had a fight, and where riders bring plain ones", () => {
    // Given up at the switch, with his cards still held out.
    expect(trainRunOf(atSwitch(2, withOpened(NEW_PROFILE, atSwitch(1, NEW_PROFILE)))).bucks).toBeUndefined();
    const asDecided = atSwitch(2, once, pack);
    expect([trainRunOf(asDecided).bucks, asDecided.run.asked]).toEqual([undefined, undefined]);
  });

  it("says its rule beside his cards, has it at the back of the first fight, and loses it with the carriage until the Hangman is beaten", () => {
    const s = atSwitch(2, once);
    const rider = trainRunOf(s).bucks!;
    const text = renderObservation(observe(game, s));
    expect(text).toContain("Leave it by the switch");
    expect(text.toLowerCase()).toContain(`Buck's carriage: ${says(rider)}`.toLowerCase().replace(/\.$/, ""));
    const seen = trainSeen(game, fights(s));
    expect(whose(seen)).toEqual([`${seen.flatcars.length} Buck's`]);
    expect(seen.flatcars.at(-1)!.whose).toEqual({ rider, name: "Buck's", says: says(rider), bucks: true });
    // What the Hangman took is said to be his, and comes back as it was.
    const lineOf = (backCar: "taken" | "home"): string => renderObservation(observe(game, between({ act: 1, train: { backCar, bucks: rider } })));
    expect(lineOf("taken")).toContain("Buck's carriage, which the Hangman has: ");
    expect(lineOf("home")).toContain("Buck's carriage: ");
    const beaten = trainRunOf(winFight(inFight(between({ act: 1, train: { backCar: "taken", bucks: rider } }), "a1_hangman")).state);
    expect([beaten.backCar, beaten.bucks]).toEqual(["home", rider]);
  });
});

// ---- a saved run ---------------------------------------------------------------------------------------------------------

it("a fight begun before the riders had carriages ends under the rules it began with, and the run's next one has them", () => {
  const before = fightOf("second", STARTER, { run: run(["nell"], 5) });
  const game = withRiders();
  const [first] = read(before, game).enc.piles.hand;
  const laid = act(before, `mech:train:lay:${first!.uid}@4`, game).state;
  // Nell's first two cost nothing, as she said when the fight began.
  expect([whose(trainSeen(game, before)), read(laid, game).enc.player.energy]).toEqual([[], read(before, game).enc.player.energy]);
  const next = fightOf("second", STARTER, { game, run: () => before.run.mech!["train"] as unknown as TrainRun });
  const paid = act(next, `mech:train:lay:${read(next, game).enc.piles.hand[0]!.uid}@4`, game).state;
  expect([whose(trainSeen(game, next)), read(paid, game).enc.player.energy]).toEqual([["4 Nell's"], read(next, game).enc.player.energy - 1]);
  // As decided she brings a plain one.
  expect(whose(trainSeen(fixture, before))).toEqual([]);
});
