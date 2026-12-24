// What stands over a head while an end is held, or a key: each number is there to be read, and the sum under it comes out (a stranger on 12-24 read 88 → 84 with 4 × 4 under it).

import { expect, test } from "vitest";
import { people } from "../../fight/beam.ts";
import { type How, tried } from "../../fight/board.tsx";
import { squeezed } from "../../fight/talks.ts";
import { landing } from "../../test/landing.ts";

/** What the sum says is taken off, with what the music puts on. */
const off = ({ way, hit, more }: How): number => way.split(" + ").filter(Boolean).reduce((n, x) => n + x.split(" × ").map(Number).reduce((a, b) => a * b), 0) + hit - more;

test("what is written, less what the sum says, is what will be left", () => {
  const f = landing([7, 7], [["widow", 0, 200], ["sitter", 4, 200], ["night", 6, 200], ["aunt", 8, 200]], ["wax", "shove"]);
  for (const key of ["play:c2@w2", "lift:1=6", "lift:1=5", "lift:1=3", "lift:0=5", "lift:0=2", "play:c1"]) {
    const { left, how } = tried(f, key);
    for (const w of people(f)) if (how[w.uid] !== undefined) expect([key, w.id, w.want - off(how[w.uid]!)]).toEqual([key, w.id, left[w.uid]]);
  }
  // SHOVE takes 12 off him, and the widow's tune puts 12 on.
  expect(tried(f, "play:c2@w2").how["w2"]!.more).toBe(12);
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
