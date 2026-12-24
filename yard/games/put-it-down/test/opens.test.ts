// What the page says of the next turn before this one is over: whether the weight that is on the piano by then can be held at all.

import { expect, test } from "vitest";
import { rulesOf } from "../../../packages/run/src/index.ts";
import { book, game } from "../content/index.ts";
import type { Fight } from "../fight/beam.ts";
import { door, opensWith } from "../fight/door.ts";

const fight = (change: (f: Fight) => void): Fight => {
  const s = game.rules.newRun({ seed: 1, difficulty: "hard" });
  const f = door.start({ seed: 1, act: 1, rank: "fight", group: "lunch", foes: ["sitter", "aunt"], deck: s.deck, artifacts: [], health: 16, healthMax: 16, rules: rulesOf(book, s) } as never);
  change(f);
  return f;
};
const sitsAtHers = (weight: number, h: number) => (f: Fight): void => { Object.assign(f.who.find((w) => w.place >= 0)!, { place: 7, weight }); f.h = [4, h]; };

// An end let down for nothing looked clean, and the next turn opened with 6 weight against her 4 strength: a stranger lost the run by it (12-23).
test("weight that no strength can hold next turn is told a turn ahead, and whether it puts the end down", () => {
  expect(opensWith(fight(sitsAtHers(4, 2)))).toEqual({ short: [0, 2], down: [false, true] });
  expect(opensWith(fight(sitsAtHers(4, 5)))).toEqual({ short: [0, 2], down: [false, false] });
  expect(opensWith(fight(sitsAtHers(2, 2)))).toEqual({ short: [0, 0], down: [false, false] });
});

test("the turn in which the piano grows heavier is counted, and the fight itself is left as it was", () => {
  const f = fight(sitsAtHers(2, 2)), was = JSON.stringify({ ...f, dice: null });
  f.turn = 4;
  expect(opensWith(f).short).toEqual([0, 1]);
  f.turn = 1;
  expect(JSON.stringify({ ...f, dice: null })).toBe(was);
});
