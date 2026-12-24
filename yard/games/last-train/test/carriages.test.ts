// How many carriages a train has and how many it can have, as a player is told it (mechanics/train/carriages.ts): the count at
// the train, what a Pick-up says before she goes there and before she chooses, and the words of the fittings that move it.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalAction, legalActions, mapView, relicView, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { FittingKey } from "../content/keys.ts";
import { fitting } from "../content/keys.ts";
import { countWords, moreWords, trainCount } from "../mechanics/train/carriages.ts";
import type { TrainRun } from "../mechanics/types.ts";
import { fightTrain, runTrain } from "./helpers/chart-walk.ts";
import { asks, between, changed, choose, inFight, standing } from "./helpers/road-stops.ts";

const withTrain = (train: Partial<TrainRun>, fittings: readonly FittingKey[] = []): GameState => between({ fittings, train });
const count = (s: GameState) => trainCount(game, s.run, runTrain(s));
const said = (s: GameState): string => countWords(count(s));

describe("the count of the train", () => {
  it.each<readonly [string, Partial<TrainRun>, readonly FittingKey[], string]>([
    ["nothing on it", { flatcars: 6 }, [], "6 of 8 carriages."],
    ["the Hangman holds one", { flatcars: 6, backCar: "taken" }, [], "5 of 8 carriages. The Hangman has one of yours until you beat him."],
    ["Flying Switch", { flatcars: 8 }, ["flying_switch"], "7 of 7 carriages. Flying Switch takes one."],
    ["Gravity Yard", { flatcars: 5 }, ["gravity_yard"], "4 of 7 carriages. Gravity Yard takes one."],
    ["Old Flatcar", { flatcars: 8 }, ["old_flatcar"], "9 of 9 carriages. Old Flatcar adds one."],
    ["two that take", { flatcars: 8 }, ["flying_switch", "gravity_yard"], "6 of 6 carriages. Flying Switch takes one. Gravity Yard takes one."],
    ["one that takes and one that adds", { flatcars: 7 }, ["flying_switch", "old_flatcar"], "7 of 8 carriages. Flying Switch takes one. Old Flatcar adds one."],
    ["the Hangman and a fitting", { flatcars: 6, backCar: "taken" }, ["flying_switch"], "4 of 7 carriages. The Hangman has one of yours until you beat him. Flying Switch takes one."],
    ["boxcars", { flatcars: 6 }, ["long_siding"], "6 of 8 carriages. Long Siding's two boxcars don't count."],
  ])("%s", (_name, train, fittings, words) => {
    expect(said(withTrain(train, fittings))).toBe(words);
  });

  it("is what the next fight starts with", () => {
    for (const fittings of [[], ["flying_switch"], ["old_flatcar"], ["flying_switch", "gravity_yard"]] as const) {
      for (const backCar of ["home", "taken"] as const) {
        const s = withTrain({ flatcars: 7, backCar }, fittings);
        expect([fittings, backCar, fightTrain(inFight(s, "a1_gate")).flatcars]).toEqual([fittings, backCar, count(s).has]);
      }
    }
  });
});

// Regression (2026-12-24): a boxcar's place stayed on the train when the boxcar was destroyed, so with Long Siding a train of
// five could hold a card on a sixth and a seventh once the Heelers had been at it.
describe("Long Siding's boxcars, destroyed in a fight", () => {
  it("leave no place for a card: five carriages stay five", () => {
    let s = inFight(withTrain({ flatcars: 5 }, ["long_siding"]), "a1_heelers");
    const seen: [number, number][] = [];
    for (let turn = 1; turn <= 4; turn++) {
      const places = legalActions(game, s).flatMap((l) => /^endTurn:\d+@(\d+)$/.exec(l.key)?.[1] ?? []).map(Number);
      seen.push([fightTrain(s).flatcars, Math.max(...places)]);
      const r = step(game, s, legalAction(game, s, "endTurn:")!.action, { events: false });
      if (!r.ok) throw new Error("the turn does not end");
      s = r.state;
    }
    expect(seen).toEqual([[7, 5], [7, 5], [6, 5], [5, 5]]);
  });
});

describe("a Pick-up, before she goes there and before she chooses", () => {
  /** What the map says of a Pick-up ahead. */
  const onMap = (s: GameState): string => mapView(game, s.run)!.stops.find((x) => x.kind === "pickup" && x.been === undefined)!.says;
  const at = (train: Partial<TrainRun>, fittings: readonly FittingKey[] = []): GameState => standing("pickup", { train, fittings });
  const gives = (s: GameState): string => asks(s).ways[0]!.gives;

  it("with room: a carriage, and how many she has", () => {
    expect(onMap(withTrain({ flatcars: 7 }))).toBe("one of two riders, with a carriage and some help. You have 7 of 8 carriages");
    const s = at({ flatcars: 7 });
    expect(gives(s)).toMatch(/^One more carriage\. /);
    expect(changed(s, choose(s, asks(s).ways[0]!.payload.slice(5)).state)).toMatchObject({ carriages: 1 });
  });

  it("with none: the money that comes instead", () => {
    expect(onMap(withTrain({ flatcars: 8 }))).toBe("one of two riders, with some help. Your train is full, 8 of 8: a rider brings 15 money instead.");
    const s = at({ flatcars: 8 });
    expect(gives(s)).toMatch(/^Your train is full, 8 of 8: you get 15 money instead\. /);
    expect(changed(s, choose(s, asks(s).ways[0]!.payload.slice(5)).state)).toMatchObject({ money: 15 });
  });

  // The Hangman has the eighth: seven stand in a fight, and there is no room for another.
  it("a full train the Hangman has one of is full, and says why it counts seven", () => {
    const s = at({ flatcars: 8, backCar: "taken" });
    expect(count(s)).toMatchObject({ has: 7, most: 8, full: true });
    expect(gives(s)).toMatch(/^Your train is full, 8 of 8 with the one the Hangman has: you get 15 money instead\. /);
  });

  it("a fitting that takes a carriage makes no room for a rider's, and one that adds takes none", () => {
    expect(gives(at({ flatcars: 8 }, ["flying_switch"]))).toMatch(/^Your train is full, 7 of 7: /);
    expect(gives(at({ flatcars: 7 }, ["flying_switch"]))).toMatch(/^One more carriage\. /);
    expect(gives(at({ flatcars: 7 }, ["old_flatcar"]))).toMatch(/^One more carriage\. /);
    expect(gives(at({ flatcars: 8 }, ["old_flatcar"]))).toMatch(/^Your train is full, 9 of 9: /);
  });
});

describe("two carriages at once", () => {
  it("says how many of them she gets, and the money for the rest", () => {
    const two = (flatcars: number): string => {
      const s = withTrain({ flatcars });
      return moreWords(game, count(s), runTrain(s), 2);
    };
    expect([two(6), two(7), two(8)]).toEqual(["2 more carriages.", "One more carriage. Then your train is full, and you get 15 money.", "Your train is full, 8 of 8: you get 30 money instead."]);
  });
});

describe("a fitting that moves the limit says the one this run comes to", () => {
  const words = (key: FittingKey, s?: GameState): string => relicView(game, fitting(key), s?.run).text;

  it("with nothing else, and on its own page", () => {
    for (const s of [undefined, withTrain({}), withTrain({}, ["flying_switch"])]) expect(words("flying_switch", s)).toContain("Your train has one carriage fewer (at most 7).");
    expect(words("gravity_yard")).toContain("Your train has one carriage fewer (at most 7).");
    expect(words("old_flatcar")).toBe("Your train has one more carriage (at most 9).");
  });

  it("beside another, where it is chosen and where it hangs", () => {
    expect(words("flying_switch", withTrain({}, ["gravity_yard"]))).toContain("one carriage fewer (at most 6)");
    expect(words("flying_switch", withTrain({}, ["gravity_yard", "flying_switch"]))).toContain("one carriage fewer (at most 6)");
    expect(words("old_flatcar", withTrain({}, ["flying_switch"]))).toBe("Your train has one more carriage (at most 8).");
  });
});
