// What a thing given to a fight was worth (src/given-read.ts), from made-up rows; and which fights of a run are taken.

import { expect, it } from "vitest";
import { askedOf, fightsFor, thingsOf } from "../src/given.ts";
import { givenTable, worthOf } from "../src/given-read.ts";
import type { KitRow } from "../src/kit-row.ts";

const fought = (start: string, lost: number, foes: number, more: object = {}, won = true): KitRow =>
  ({ start, fights: [{ act: start.startsWith("x") ? 1 : 2, tier: "boss", hpIn: 50, hpOut: 50 - lost, won }], acts: { turns: [{ foes: { did: foes } }] }, ...more }) as unknown as KitRow;

const rows = [
  fought("x", 20, 5), fought("x | bell", 10, 3), fought("x | hook", 16, 5),
  // The second run had the bell: its own fight is the one with it.
  fought("y", 30, 6), fought("y | bell", 50, 9, { had: true }, false), fought("y | hook", 28, 6),
];

it("tells health, foes' acts and fights won, and turns the pair round where the run had the thing", () => {
  const [bell, hook] = worthOf(rows, ["hook"]);
  expect(bell).toMatchObject({ thing: "bell", fights: 2, health: { mean: 15 }, won: [2, 1], by: { "act 1": { mean: 10 }, "act 2": { mean: 20 } } });
  // Of the fights won both ways alone: a fight lost early has fewer acts for another reason.
  expect(bell!.foes.mean).toBe(2);
  expect(hook).toMatchObject({ thing: "hook", health: { mean: 3 }, beside: null });
});

it("measures a thing against what an ordinary one did for the same fight", () => {
  expect(worthOf(rows, ["hook"])[0]!.beside!.mean).toBe((10 - 4 + (20 - 2)) / 2);
  expect(givenTable(worthOf(rows, ["hook"])).split("\n")[2]).toContain("| bell | 2 | +15.0 ±63.6 | +12.0 ±76.3 | +2.0 | 2 / 1 |");
});

it("measures by no fight in which most of the ordinary ones were not played", () => {
  const more = [...rows, fought("x | peg", 18, 5), fought("x | nail", 18, 5), fought("x | screw", 18, 5)];
  // Of four ordinary things the second fight has one, the hook: only the first counts.
  expect(worthOf(more, ["hook", "peg", "nail", "screw"]).find((w) => w.thing === "bell")!.beside!.mean).toBe(10 - (4 + 2 + 2 + 2) / 4);
});

it("takes every act's and kind's first fight before any second, and a second of one run after every run's first", () => {
  const f = (act: number, tier: string, day: number) => ({ act, tier, day, case: "c" });
  const runs = [{ seed: 1, salt: 0, fights: [f(1, "elite", 2), f(1, "elite", 5), f(1, "boss", 9)] }, { seed: 2, salt: 0, fights: [f(1, "normal", 1), f(1, "elite", 3), f(2, "boss", 9)] }] as unknown as KitRow[];
  const its = fightsFor(runs, ["elite", "boss"], 3).map(({ row, fight }) => `${row.seed}:${fight}`);
  expect(its).toEqual(["1:0", "1:2", "2:2", "2:1", "1:1"]);
});

it("gives a thing only in the acts it can be had in", () => {
  expect(askedOf("one", 0, 1, [{ id: "late", acts: [2, 3] }, { id: "any" }]).map((a) => a.id)).toEqual(["one", "one | any"]);
});

it("refuses a thing that would give nothing", () => {
  expect(thingsOf(`[{ "id": "a bell", "relics": ["bell"], "acts": [2] }]`)).toHaveLength(1);
  expect(() => thingsOf(`[{ "id": "a hook", "card": ["hook"] }]`)).toThrow("a hook: nothing is given by card");
  expect(() => thingsOf(`[{ "id": "air", "relics": [] }]`)).toThrow("air: nothing is given");
});
