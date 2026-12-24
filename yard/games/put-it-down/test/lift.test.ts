// The lift: it goes when it is full, and only then.

import { expect, test } from "vitest";
import { book } from "../content/index.ts";
import { type Fight, lit, people, plan, signOf } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { GROUPS, TRIPS } from "../fight/foes.ts";
import { type One, act, landing, wants } from "./landing.ts";

/** A landing with the lift at her end, on its `gone`th trip. */
function lifted(h: readonly [number, number], who: readonly One[], gone = 0): Fight {
  const f = landing(h, who);
  f.lift = { gone, here: true, since: f.turn };
  f.floor = [0, gone];
  plan(f);
  return f;
}
/** The turn ended with both ends lifted level again and strength enough that neither sinks. */
const ended = (f: Fight): Fight => act({ ...f, h: [5, 5], hold: [30, 30] }, "end");
const ids = (f: Fight): readonly string[] => people(f).map((w) => w.id);

test("what falls off her end lights a square for each weight, and he keeps what he has eaten until he gets on again", () => {
  const f = lifted([5, 5], [["sitter", 7, 100], ["widow", 1, 100]]);
  f.who[0]!.weight = 4;
  const g = act(f, "lift:1=3");
  expect([lit(f), lit(g), g.lift!.here]).toEqual([0, 4, true]);
  const then = ended(g);
  expect([lit(then), then.who.find((w) => w.id === "sitter")!.weight, then.who.find((w) => w.id === "sitter")!.place]).toEqual([0, 2, 8]);
});

test("full, it goes down with all of them, who are home, and nothing holds her end's floor up", () => {
  const f = lifted([5, 5], [["sitter", 7, 100], ["boy", 1, 100], ["widow", 0, 100]]);
  f.who[0]!.weight = 4;
  const g = act(f, "lift:1=3");
  expect([ids(g), g.lift, g.floor[1], door.over(g)]).toEqual([["widow"], { gone: 1, here: false, since: g.turn + 1 }, 0, null]);
  // Away for a whole turn, then back with others, its floor a rung up.
  const away = act(act(g, "lift:1=5"), "end");
  expect([away.lift!.here, ids(away)]).toEqual([false, ["widow"]]);
  const back = act(away, "end");
  expect([back.lift!.here, ids(back), back.floor[1], signOf(back)]).toEqual([true, ["widow", ...TRIPS[1]!.lets], 1, TRIPS[1]!.takes]);
});

test("whoever goes home by himself is missing in it, and another like him gets out", () => {
  const g = ended(act(lifted([5, 5], [["sitter", 7, 4], ["boy", -1, 80, 0]]), "lift:1=3"));
  expect([...ids(g)].sort()).toEqual(["boy", "sitter"]);
  expect([wants(g)["sitter"], g.lift!.gone]).toEqual([105, 0]);
});

test("whoever comes round to her end stands in it: the aunts fill it as they come, and after the last trip nobody stays", () => {
  const f = lifted([5, 5], [["boy", -1, 80, 1], ["aunt", -1, 106, 0], ["aunt", -1, 106, 0], ["widow", 0, 128]], 1);
  f.who[0]!.plan = null;
  f.who[0]!.weight = 4;
  expect(lit(f)).toBe(4);
  expect(door.over(door.forecast(f))).toBe("won");
  expect(ids(act(f, "end"))).toEqual([]);
});

test("a crate that falls into it lights a square and comes out again when the turn ends", () => {
  const g = act(lifted([5, 5], [["crate", 8], ["widow", 0, 100], ["widow", 1, 100]]), "lift:1=4");
  expect(lit(g)).toBe(1);
  const then = ended(g);
  expect([lit(then), then.who.find((w) => w.id === "crate")!.place]).toEqual([0, 8]);
});

test("its floor comes up later where the floors are milder, and it never comes back full", () => {
  const begun = (foeHits: number): Fight => door.start({ seed: 1, act: 1, rank: "boss", group: "lift", foes: GROUPS["lift"]!.foes, deck: [], artifacts: [], health: 16, healthMax: 16, rules: { mends: 0, price: 1, rest: 1, ...book.numbers.rules, foeHits } as never });
  const floorAt = (foeHits: number, turns: number): number => Array.from({ length: turns }).reduce<Fight>((f) => act({ ...f, h: [6, 6], hold: [30, 30] }, "end"), begun(foeHits)).floor[1];
  expect([floorAt(1, 2), floorAt(0.75, 2), floorAt(0.75, 4)]).toEqual([1, 0, 1]);
  for (const { takes, lets } of TRIPS) expect(takes).toBeGreaterThan(2 * lets.length);
});

// It stopped newcomers as it came back: its floor was a rung up at once, under an end that hung low from the trip before (12-24).
test("back from a trip its floor is a rung up, and level with the landing where the floors are milder", () => {
  const back = (foeHits: number): number => {
    const f = lifted([5, 5], [["widow", 0, 100]], 1);
    const g = act({ ...f, rules: { ...f.rules, foeHits }, floor: [0, 0], lift: { gone: 1, here: false, since: f.turn } }, "end");
    expect(g.lift!.here).toBe(true);
    return g.floor[1];
  };
  expect([back(1), back(0.75)]).toEqual([1, 0]);
});
