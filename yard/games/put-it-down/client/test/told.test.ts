// What stands over a head while an end is held, or a key: each number is there to be read, and the sum under it comes out (a stranger on 12-24 read 88 → 84 with 4 × 4 under it).

import { expect, test } from "vitest";
import { people } from "../../fight/beam.ts";
import { type How, tried } from "../../fight/board.tsx";
import { squeezed } from "../../fight/talks.ts";
import { act, landing } from "../../test/landing.ts";

/** What the sum says is taken off. */
const off = ({ way, hit, tune }: How): number => way.split(" + ").filter(Boolean).reduce((n, x) => n + x.split(" × ").map(Number).reduce((a, b) => a * b), 0) + hit + tune;

test("what is written, less what the sum says, is what will be left", () => {
  const f = landing([7, 7], [["widow", 0, 200], ["sitter", 4, 200], ["night", 6, 200], ["aunt", 8, 200]], ["wax", "shove"]);
  for (const key of ["play:c2@w2", "lift:1=6", "lift:1=5", "lift:1=3", "lift:0=5", "lift:0=2", "play:c1"]) {
    const { left, how } = tried(f, key);
    for (const w of people(f)) if (how[w.uid] !== undefined) expect([key, w.id, w.want - off(how[w.uid]!)]).toEqual([key, w.id, left[w.uid]]);
  }
});
test("what is shown while a key or an end is held is what he wants once it is let go, and what the turn's end adds stands apart", () => {
  // KEEP PLAYING takes something off everybody as the turn ends, and the widow has them want it 12 more: a stranger was shown 165 and got 153 (12-24).
  const f = act(landing([7, 7], [["widow", 0, 200], ["sitter", 4, 200], ["aunt", 8, 200]], ["tune", "wax", "shove"]), "play:c1");
  for (const key of ["play:c3@w2", "play:c2", "lift:1=5", "lift:0=2"]) {
    const { left, later, end } = tried(f, key), then = act(f, key);
    for (const w of people(f)) expect([key, w.id, left[w.uid]]).toEqual([key, w.id, then.who.find((x) => x.uid === w.uid)?.want ?? 0]);
    for (const [uid, it] of Object.entries(later)) expect([key, uid, it.left, left[uid]! + it.more - it.tune]).toEqual([key, uid, end.who.find((x) => x.uid === uid)?.want ?? 0, it.left]);
  }
  expect(tried(f, "play:c3@w2").later["w2"]).toEqual({ more: 12, tune: 10, left: 200 - 12 + 2 });
  // It is there before anything is held, too.
  expect(tried(f, null).later["w2"]).toEqual({ more: 12, tune: 10, left: 202 });
});
test("three who sit close wear their numbers before them", () => expect([[6, 7, 8], [4, 6, 8], [0, 7, 8], [1, 4, 7], [3, 4]].map(squeezed)).toEqual([true, true, false, false, false]));
test("before one lets go it says who runs into whom", () => {
  // The boy jumps, the man with his lunch slides from the middle into the widow, who holds on.
  const f = landing([7, 7], [["boy", 0, 200], ["sitter", 3, 200], ["widow", 8, 200]]), { how } = tried(f, "lift:1=4");
  expect(how["w3"]).toMatchObject({ hit: 18, by: ["w2"] });
  expect(how["w2"]!.by).toEqual(["w3"]);
  expect(how["w1"]).toBeUndefined();
  // Whom a key of ours hits has nobody's face beside it.
  const g = landing([7, 7], [["widow", 3, 200]], ["shove"]);
  for (const key of ["play:c1@w1"]) expect(tried(g, key).how["w1"]?.by ?? []).toEqual([]);
});
