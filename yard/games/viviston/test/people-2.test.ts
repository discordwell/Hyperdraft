// The people of content/people-2.ts: what each gives and what each asks, each once on a board.

import { expect, test } from "vitest";
import { ask, board, end, press } from "./board.ts";
import type { State } from "../fight/types.ts";

const deck = Array.from({ length: 12 }, () => "palm:3"), POST = { hull: 60, pull: 99 };
const grips = (s: State): string => s.arms.map((a) => `${a.id}:${a.on ?? "-"}:${a.grip}`).join(" ");
const hull = (s: State, id: string): number | undefined => s.foes.find((f) => f.id === id)?.hull;
/** Five hands, one on the other, the first on a ship. */
const chain = (people: readonly string[], hands = 5): State =>
  press(board({ hand: Array.from({ length: hands }, () => "palm:3"), foes: [POST], people, deck }), "grab:a0:f1", ...Array.from({ length: hands - 1 }, (_, i) => `grab:a${i + 1}:a${i}`));

test("with Oksana a whole chain takes one place, and comes down whole when its last hand lets go", () => {
  const s = chain(["oksana"]), on = end(s, 2), off = end(s, 3);
  expect(ask(s).taken()).toBe(1);
  expect(on.arms.filter((a) => a.on !== null).map((a) => a.id)).toEqual(["a0", "a1", "a2", "a3", "a4"]);
  expect(off.arms.filter((a) => ["a0", "a1", "a2", "a3", "a4"].includes(a.id) && a.on !== null)).toEqual([]);
  // Taken over from the hand that held it, it is still held.
  expect(press(s, "drop:a4").arms.filter((a) => a.on !== null)).toEqual([]);
});
test("with Achille the hand on the ship has the grip of its whole chain, and one alone has 1 less", () => {
  const power = (s: State): number => ask(s).power(s.arms.find((a) => a.id === "a0")!);
  expect([power(chain(["achille"])), power(chain(["achille"], 1)), power(chain([], 5))]).toEqual([15, 2, 3]);
});
test("a ship that Dot throws is as whole as before, and the hands on it have 1 grip less", () => {
  const s = press(board({ hand: ["palm:5", "palm:5"], foes: [{ hull: 30, pull: 5 }, POST], on: { a0: "f1", a1: "f1" }, people: ["dot"], deck }), "end", "throw:f1:f2");
  expect([hull(s, "f1"), hull(s, "f2"), grips(s).split(" ").slice(0, 2)]).toEqual([20, 40, ["a0:f1:3", "a1:f1:3"]]);
  // The other hand has its act yet.
  expect(hull(press(s, "throw:f1:f2"), "f2")).toBe(20);
});
test("Tariq: the first throw of a turn is worth half, the second twice, the third three times", () => {
  const s = board({ hand: ["sling", "sling", "sling"], foes: [{ hull: 200, pull: 99 }], crates: 3, people: ["tariq"], deck }), after: (number | undefined)[] = [];
  let now = s;
  for (const i of [0, 1, 2]) { now = press(now, `grab:a${i}:c${i}`, `throw:c${i}:f1`); after.push(hull(now, "f1")); }
  expect(after).toEqual([197, 183, 162]);
});
