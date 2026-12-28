// The players by whom whole runs are counted: what they do wrong is wrong in every number of them.

import { expect, test } from "vitest";
import { engine } from "../client/engine.ts";
import type { Fight } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { dice, newcomer } from "../players/fights.ts";
import { crew } from "../players/run.ts";
import { act, landing } from "./landing.ts";

// He thought a fallen piano better than numbers of more than 1000 over all their heads together, and every count of newcomers was too low by it (12-24).
test("a newcomer keeps the piano up, however much they still want", () => {
  const f = landing([7, 7], [["night", 1, 900], ["keeper", 7, 900], ["aunt", 2, 900]], [], [2, 2]);
  expect(door.forecast(act(f, "lift:1=1")).down).not.toBeNull();
  for (let seed = 1; seed <= 5; seed++) expect(door.forecast(newcomer(dice(seed))(f).reduce((g, a) => door.step(g, a).state, f)).down).toBeNull();
});

// On the floors after the lift a long fight was worth less to him than a lost one, and he let the piano fall on purpose: every count up there was too low (12-28).
test("no fight is worth less than a lost one, however much they all want", () => {
  const f = landing([7, 7], ([1, 2, 3, 4, 5, 6, 7] as const).map((place) => ["widow", place, 1500]), [], [1, 1]), lost = act(f, "end");
  expect([door.over(f), door.over(lost)]).toEqual([null, "lost"]);
  expect(door.value(f)).toBeGreaterThan(door.value(lost));
});

// He kept the end of the line that had won the last fight, which was END TURN, and every count of whole runs was too low by that (12-24).
test("whoever plays by habit plays the first turn of a fight, also after one he won in the middle of a turn", () => {
  const s = engine.starts!["step"]!(3), at = (f: Fight, floors: number) => ({ ...s, path: s.path.slice(0, floors), place: { at: "fight", rank: "fight", group: "lunch", then: [], fight: f } }) as never;
  const play = crew.near(1), next = at(landing([7, 7], [["sitter", 4, 90], ["aunt", 6, 90]], ["wax", "shove"]), 6);
  play(at(landing([7, 7], [["sitter", 4, 5]]), 5));
  expect(play(next)).toBe(crew.near(1)(next));
});
