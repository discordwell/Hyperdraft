// The lift: it goes when it is full, and only then.

import { expect, test } from "vitest";
import { book } from "../content/index.ts";
import { type Fight, lit, people, plan, signOf } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { GROUPS, MOST, RISES, TRIPS } from "../fight/foes.ts";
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

test("full, it goes down with all of them, who are home, and is back with others on the lid when the turn is over", () => {
  const f = lifted([["sitter", 7, 100], ["aunt", 5, 100], ["night", 4, 100]]);
  f.who[0]!.weight = TRIPS[0]!.takes - 2;
  const g = act(f, "lift:1=5");
  expect([ids(g), g.lift, door.over(g)]).toEqual([["night"], { gone: 1, here: false, since: g.turn }, null]);
  const back = ended(g);
  expect([back.lift!.here, ids(back), signOf(back), back.who.every((w) => w.place >= 0)]).toEqual([true, ["night", ...TRIPS[1]!.lets], TRIPS[1]!.takes, true]);
});

test("whoever goes home by himself is missing in it, and another like him gets out", () => {
  const g = ended(act(lifted([["sitter", 7, 4], ["boy", -1, 80, 0]]), "lift:1=5"));
  expect([...ids(g)].sort()).toEqual(["boy", "sitter"]);
  expect([wants(g)["sitter"], g.lift!.gone]).toEqual([105, 0]);
});

test("after its last trip nobody stays", () => {
  const f = lifted([["sitter", 7, 100], ["sitter", 6, 100], ["night", 4, 128]], TRIPS.length - 1);
  f.who[0]!.weight = f.who[1]!.weight = 5;
  expect(door.over(act(f, "lift:1=5"))).toBe("won");
});

test("a crate that falls into it lights a square and comes out again when the turn ends", () => {
  const g = act(lifted([["crate", 8], ["night", 4, 100], ["sitter", 7, 100]]), "lift:1=5");
  expect(g.who.some((w) => w.id === "crate" && w.place < 0)).toBe(true);
  expect(ended(g).who.some((w) => w.id === "crate" && w.place >= 0)).toBe(true);
});

test("whoever comes with it can't fill it as they come; one more gets out every few turns, later on Regular, and never more than there is room for", () => {
  const begun = (foeHits: number): Fight => door.start({ seed: 1, act: 1, rank: "boss", group: "lift", foes: GROUPS["lift"]!.foes, deck: [], artifacts: [], health: 16, healthMax: 16, rules: { mends: 0, price: 1, rest: 1, ...book.numbers.rules, foeHits } as never });
  const after = (foeHits: number, turns: number): number => people(Array.from({ length: turns }).reduce<Fight>((f) => ended(f), begun(foeHits))).length;
  expect([after(1, RISES.hard - 1), after(1, RISES.hard), after(0.75, RISES.hard), after(0.75, RISES.regular), after(1, 14)]).toEqual([2, 3, 2, 3, MOST]);
  const weigh: Record<string, number> = { sitter: 3, boy: 2, aunt: 2, widow: 3, keeper: 3 };
  for (const { takes, lets } of TRIPS) expect(takes).toBeGreaterThan(lets.reduce((n, id) => n + weigh[id]!, 0));
});
