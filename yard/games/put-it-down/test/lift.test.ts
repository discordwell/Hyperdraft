// The lift: it goes when it is just full, and only then.

import { expect, test } from "vitest";
import { book } from "../content/index.ts";
import { type Fight, lit, people, plan, signOf } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { GROUPS, KINDS, MOST, TAKES, TRIPS } from "../fight/foes.ts";
import { outcomesOf } from "../fight/outcomes.ts";
import { type One, act, landing, wants } from "./landing.ts";

/** A landing with the lift at her end, on its `gone`th trip. */
function lifted(who: readonly One[], gone = 0): Fight {
  const f = landing([7, 7], who);
  f.lift = { gone, here: true, since: f.turn };
  plan(f);
  return f;
}
const ended = (f: Fight): Fight => act({ ...f, hold: [30, 30] }, "end");
const ids = (f: Fight): readonly string[] => people(f).map((w) => w.id);

test("what falls off her end lights a square for each weight, and he keeps what he has eaten until he gets on again", () => {
  const f = lifted([["sitter", 7, 100], ["night", 4, 100]]);
  f.who[0]!.weight = 5;
  const g = act(f, "lift:1=5");
  expect([lit(f), lit(g), g.lift!.here]).toEqual([0, 5, true]);
  const then = ended(g), he = then.who.find((w) => w.id === "sitter")!;
  expect([lit(then), he.weight, he.place]).toEqual([0, 3, 8]);
});

/** Two of them fall in, so many weights together, and a third sleeps on the lid. */
const loaded = (n: number, his = 400): Fight => {
  const f = lifted([["sitter", 7, 400], ["aunt", 5, his], ["night", 4, 400]]);
  f.who[0]!.weight = n - 2;
  return act(f, "lift:1=5");
};

test("just full, it goes down with all of them, who are home, and is back with others on the lid when the turn is over", () => {
  const g = loaded(TAKES.hard);
  expect([ids(g), g.lift, door.over(g)]).toEqual([["night"], { gone: 1, here: false, since: g.turn }, null]);
  const back = ended(g);
  expect([back.lift!.here, ids(back), signOf(back), back.who.every((w) => w.place >= 0)]).toEqual([true, ["night", ...TRIPS[1]!.lets.hard], TAKES.hard, true]);
});

test("one too few or one too many, and it stands there with them until they get on again", () => {
  for (const n of [TAKES.hard - 1, TAKES.hard + 1]) {
    const g = loaded(n), then = ended(g);
    expect([lit(g), g.lift!.here, g.lift!.gone]).toEqual([n, true, 0]);
    expect([then.lift!.gone, ...["sitter", "aunt"].map((id) => then.who.find((w) => w.id === id)!.place >= 0)]).toEqual([0, true, true]);
  }
});

test("whoever was too many and goes home by that throw leaves it just full, and it goes; whoever is wanted in it and at nothing goes down with it", () => {
  expect(ids(loaded(TAKES.hard + 2, 4))).toEqual(["night"]);
  expect(loaded(TAKES.hard + 2, 4).lift!.gone).toBe(1);
  expect(loaded(TAKES.hard, 4).lift!.gone).toBe(1);
});

test("a crate lights no square, and falls there as it falls everywhere", () => {
  const g = act(lifted([["crate", 8], ["night", 4, 100], ["sitter", 7, 100]]), "lift:1=5");
  expect([g.who.some((w) => w.id === "crate"), lit(g)]).toEqual([false, KINDS["sitter"]!.weight]);
});

test("after its last trip nobody stays", () => {
  const f = lifted([["sitter", 7, 100], ["sitter", 6, 100], ["night", 4, 128]], TRIPS.length - 1);
  f.who[0]!.weight = f.who[1]!.weight = TAKES.hard / 2;
  expect(door.over(act(f, "lift:1=5"))).toBe("won");
});

/** What can stand in it together, of people who weigh so much. */
const sums = (weights: readonly number[]): ReadonlySet<number> => weights.reduce((all, w) => new Set([...all, ...[...all].map((n) => n + w)]), new Set([0]));

test("on Hard and on Regular more come than it takes, and some of them are just enough; the first two are with whoever gets out next", () => {
  const weigh = (all: readonly string[]): readonly number[] => all.map((id) => KINDS[id]!.weight);
  for (const at of ["hard", "regular"] as const) TRIPS.forEach(({ lets, then }, i) => {
    const there = weigh([...lets[at], ...(i === 0 ? [then[0]!] : [])]);
    expect([at, i, sums(there).has(TAKES[at]), i === 0 || there.reduce((a, b) => a + b) > TAKES[at]]).toEqual([at, i, true, true]);
  });
});

test("one more gets out every turn, on Hard and on Regular, and never more than there is room for", () => {
  const begun = (foeHits: number): Fight => door.start({ seed: 1, act: 1, rank: "boss", group: "lift", foes: GROUPS["lift"]!.foes, deck: [], artifacts: [], health: 16, healthMax: 16, rules: { mends: 0, price: 1, rest: 1, ...book.numbers.rules, foeHits } as never });
  const after = (foeHits: number, turns: number): number => people(Array.from({ length: turns }).reduce<Fight>((f) => ended(f), begun(foeHits))).length;
  for (const foeHits of [1, 0.75]) expect([0, 1, 2, 14].map((n) => after(foeHits, n))).toEqual([2, 3, 4, MOST]);
});

test("on every trip one of those who come later weighs 2: threes alone never make eight", () => {
  expect(TRIPS.map((t) => t.then.some((id) => KINDS[id]!.weight === 2))).toEqual(TRIPS.map(() => true));
});

test("a rung of her end says how full the lift is then, also where the pull only sends home whom it needs", () => {
  const f = lifted([["sitter", 7, 5], ["night", 4, 400]]);
  expect(ids(act(f, "lift:1=4"))).toEqual(["night"]);
  expect(outcomesOf(f).at.get("1=4")?.fills).toEqual([0, TAKES.hard]);
});
