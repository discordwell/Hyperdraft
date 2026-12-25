// Two rows of content/numbers.ts, `strikes` and `hulls`, make every ship of an act strike harder and have more hull (asked for
// so, 2026-12-23): the numbers on the ship, what a fight takes, and what the chart says it will take. Tried here with rows of
// the test's own, whatever stands in the game's.

import { afterAll, beforeAll, expect, test } from "vitest";
import { book } from "../content/index.ts";
import { DICE, costOf, leftOf } from "../fight/cost.ts";
import { KINDS } from "../content/foes.ts";
import type { Door } from "../fight/door.ts";
import { fullHull, onHard } from "../fight/types.ts";
import { meetingOf } from "../rules/reckon.ts";
import type { Difficulty } from "../rules/types.ts";
import { begin } from "./quick.ts";

const door = book.door as Door, ACTS = [1, 2, 3];
const { strikes, hulls } = book.numbers;
beforeAll(() => void Object.assign(book.numbers, { strikes: [1, 1.5, 2], hulls: [1, 1.2, 1.4] }));
afterAll(() => void Object.assign(book.numbers, { strikes, hulls }));
const meets = (group: string, act: number, difficulty: Difficulty = "hard") => ({ ...meetingOf(book, { ...begin(3, difficulty), act }, book.groups[group]!.rank, group), blood: 9999, bloodMax: 9999 });
/** The shots on the ships as the fight begins. */
const shots = (group: string, act: number, difficulty: Difficulty): number[] => door.start({ ...meets(group, act, difficulty), seed: 1 }).foes.flatMap((f) => f.acts.flatMap((a) => (a.t === "shot" ? [a.n ?? 0] : [])));

test("the same ships strike harder in a later act, by the same share on both difficulties", () => {
  let held = 0;
  // The Muster belongs to act 1 and hits for as many as are loose: how many that is does not grow with the act.
  for (const group of Object.keys(book.groups).filter((g) => g !== "muster")) for (const difficulty of ["hard", "regular"] as const) {
    // Sentence falls on her with the hull it has left: its blow grows as hulls do, and by nothing else (asked for so, 2026-12-24).
    const row = group === "sentence" ? book.numbers.hulls : book.numbers.strikes;
    const first = shots(group, 1, difficulty);
    for (const act of [2, 3]) {
      const now = shots(group, act, difficulty), share = row[act - 1]! / row[0]!;
      expect(now.length, group).toBe(first.length);
      // Each number is rounded by itself.
      for (const [i, n] of now.entries()) { expect(Math.abs(n - first[i]! * share), `${group}, act ${act}, ${difficulty}: ${first[i]} and ${n}`).toBeLessThanOrEqual(0.5 + share / 2); held++; }
    }
  }
  expect(held).toBeGreaterThan(50);
});

test("the same ships have more hull in a later act, those that are called in the fight as well", () => {
  for (const group of Object.keys(book.groups)) {
    const most = (act: number): number[] => { let s = door.start({ ...meets(group, act), seed: 1 }); for (let i = 0; i < 2 && s.over === null; i++) s = door.step(s, door.read(s, "end")!).state; return s.foes.map((f) => f.max); };
    const first = door.start({ ...meets(group, 1), seed: 1 }).foes.map((f) => [f.kind, f.hull]);
    for (const act of [2, 3]) {
      const share = book.numbers.hulls[act - 1]! / book.numbers.hulls[0]!, now = door.start({ ...meets(group, act), seed: 1 }).foes;
      expect(now.map((f) => [f.kind, f.hull]), group).toEqual(first.map(([kind, hull]) => [kind, KINDS[kind!]?.tally === true ? hull : Math.round(Number(hull) * share)]));
      expect(most(act).every((n) => Object.values(KINDS).some((k) => [k, onHard(k)].some((x) => fullHull(x, book.numbers.hulls[act - 1]!) === n))), group).toBe(true);
    }
  }
});

test("what nobody stops takes that much more blood, and the chart says so before", () => {
  const groups = Object.keys(book.groups).filter((g) => book.groups[g]!.act === 1 && shots(g, 1, "hard").length > 0);
  // Of all of them together: a blow that goes through one container more can leave a ship less to do.
  const paid = (act: number): number => groups.reduce((n, g) => {
    let s = door.start({ ...meets(g, act), containers: 0, seed: 1 });
    for (let i = 0; i < 3 && s.over === null; i++) s = door.step(s, door.read(s, "end")!).state;
    return n + 9999 - s.blood;
  }, 0);
  const [one, two, three] = ACTS.map(paid) as [number, number, number];
  expect(two).toBeGreaterThan(one * 1.2);
  expect(three).toBeGreaterThanOrEqual(two);
  const said = (act: number): number => groups.slice(0, 6).reduce((n, g) => {
    const cost = costOf(70, Array.from({ length: DICE }, (_, i) => leftOf(door, { ...meets(g, act), blood: 70, bloodMax: 70 }, i + 1)));
    return n + (cost === "dies" ? 70 : cost.about);
  }, 0);
  expect(said(3)).toBeGreaterThan(said(1));
}, 60_000);
