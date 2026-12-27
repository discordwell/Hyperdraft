// The people of content/people-2.ts: what each gives and what each asks, each once on a board.

import { expect, test } from "vitest";
import { allowed, ask, board, end, press } from "./board.ts";
import type { State } from "../fight/types.ts";
import { book } from "../content/index.ts";
import { prisoner } from "../rules/stock.ts";
import { quick } from "./quick.ts";
import { HEADS } from "../client/heads.ts";
import { FACES, shotOf } from "../look/people.ts";
import LINES from "../story/comic/lines.json" with { type: "json" };
import OF_PEOPLE from "../story/comic/people-lines.json" with { type: "json" };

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
test("with Achille the hand on the ship has the grip of its whole chain, and one that is held throws nothing", () => {
  const power = (s: State): number => ask(s).power(s.arms.find((a) => a.id === "a0")!);
  expect([power(chain(["achille"])), power(chain([], 5))]).toEqual([15, 3]);
  const s = end(board({ hand: ["palm:5", "palm:5"], foes: [{ hull: 60, pull: 5 }, POST], on: { a0: "f1", a1: "a0" }, people: ["achille"], deck }));
  expect([allowed(s, "throw:f1:f2"), allowed(press(s, "drop:a1"), "throw:f1:f2")]).toEqual([false, true]);
});
test("a ship that Dot throws is as whole as before, and the hands on it have 1 grip less", () => {
  const s = press(board({ hand: ["palm:5", "palm:5"], foes: [{ hull: 30, pull: 5 }, POST], on: { a0: "f1", a1: "f1" }, people: ["dot"], deck }), "end", "throw:f1:f2");
  expect([hull(s, "f1"), hull(s, "f2"), grips(s).split(" ").slice(0, 2)]).toEqual([20, 40, ["a0:f1:3", "a1:f1:3"]]);
  // The other hand has its act yet.
  expect(hull(press(s, "throw:f1:f2"), "f2")).toBe(20);
});
test("Tariq: the first throw of a turn is worth half, the second three times, the third four times", () => {
  const s = board({ hand: ["sling", "sling", "sling"], foes: [{ hull: 200, pull: 99 }], crates: 3, people: ["tariq"], deck }), after: (number | undefined)[] = [];
  let now = s;
  for (const i of [0, 1, 2]) { now = press(now, `grab:a${i}:c${i}`, `throw:c${i}:f1`); after.push(hull(now, "f1")); }
  expect(after).toEqual([197, 176, 148]);
});
test("Gwen: the dockers hold and squeeze every ship by 1 for every ten lights, and one light is their price", () => {
  const s = end(board({ hand: ["palm"], foes: [POST, POST], lights: 30, people: ["gwen"], deck }));
  expect([hull(s, "f1"), hull(s, "f2")]).toEqual([57, 57]);
});
test("Kostas: a wreck that drifts as the fight is won is a light, and one in a hand is not", () => {
  const won = (held: boolean): readonly unknown[] => {
    const s = board({ hand: ["palm:9", "palm"], foes: [{ hull: 5 }], on: { a0: "f1" }, things: [{ kind: "wreck", of: "picket", n: 6, ...(held ? { in: "a1" } : {}) }], people: ["kostas"], deck });
    return end(s, end(s).over === null ? 2 : 1).earned.filter((u) => u.v === "lights");
  };
  expect([won(false), won(true)]).toEqual([[{ v: "lights", n: 1 }], []]);
});
test("Buzz: the first throw of a turn is harder by half the lights", () => {
  const s = press(board({ hand: ["sling", "sling"], foes: [{ hull: 200, pull: 99 }], crates: 2, lights: 30, people: ["buzz"], deck }), "grab:a0:c0", "throw:c0:f1"), again = press(s, "grab:a1:c1", "throw:c1:f1");
  expect([hull(s, "f1"), hull(again, "f1")]).toEqual([178, 171]);
});
test("Harold and Iris: two hands on a ship each have the grip of both, and a third one spoils it", () => {
  const s = (n: number): number => ask(board({ hand: ["palm:3", "palm:4", "palm:2"], foes: [POST], on: Object.fromEntries(["a0", "a1", "a2"].slice(0, n).map((a) => [a, "f1"])), people: ["haroldIris"], deck })).gripOn("f1");
  expect([s(1), s(2), s(3)]).toEqual([3, 14, 9]);
});
test("Verity: a wound that closes hurts the ship that made it by twice its size", () => {
  const s = end(press(board({ hand: ["seam:5"], foes: [{ hull: 60, pull: 99, acts: [{ t: "shot", rib: 0, n: 6 }] }, POST], people: ["verity"], deck: ["seam:9", "seam:9"] }), "end", "grab:a1:w0"));
  expect([hull(s, "f1"), hull(s, "f2")]).toEqual([48, 60]);
});
test("Ambrose: every container in the bays grows by 1, then by 2, for 1 blood each time", () => {
  const s = end(board({ hand: ["palm"], foes: [POST], crates: 3, blood: 50, people: ["ambrose"], deck }), 2);
  expect([s.things.filter((x) => x.kind === "crate").map((x) => x.n), s.blood]).toEqual([[10, 10, 10], 48]);
});
test("Breshka: on the first turn hands take nothing but ships, and each ship that breaks is 2 grip for every hand", () => {
  const s = board({ hand: ["palm:9", "palm:3"], foes: [{ hull: 5 }, POST], crates: 2, people: ["breshka"], deck }), after = end(press(s, "grab:a0:f1", "grab:a1:f2"));
  expect([allowed(s, "grab:a1:c0"), allowed(s, "grab:a1:f2"), ask(after).power(after.arms.find((a) => a.id === "a1")!)]).toEqual([false, true, 4]);
});
test("Moira: the first ship caught loses a third of its hull, and is not thrown before the next turn is over", () => {
  const s = press(board({ hand: ["palm:9", "palm:9"], foes: [{ hull: 60, pull: 5 }, { hull: 60, pull: 5 }], people: ["moira"], deck }), "grab:a0:f1", "grab:a1:f2"), next = end(s), then = end(next);
  expect([hull(s, "f1"), hull(s, "f2"), allowed(next, "throw:f1:f2"), allowed(next, "throw:f2:f1"), allowed(then, "throw:f1:f2")]).toEqual([40, 60, false, true, true]);
});
// "Your essentially crew that joins will need variety" (the owner, 2026-12-27): each prison ship held the same one every time.
test("a prison ship holds its own prisoner, and somebody else if the run before had met that one", () => {
  const s = quick.newRun({ seed: 1, difficulty: "hard" }), group = Object.keys(book.groups).find((g) => book.groups[g]?.foes.includes("seenAndNotHeard")) as string;
  const held = (people: readonly string[]): unknown => prisoner(book, { ...s, before: { events: [], ships: [], people } }, "hard", group);
  expect([held([]), held(["tam lunt", "norm"]), held(["norm", "tam lunt"])]).toEqual([{ is: "person", id: "tam" }, { is: "person", id: "tam" }, { is: "stranger" }]);
});
// Ten hands that held each other were as many as ten in her row, and no new one came (2026-12-27).
test("a chain on a ship goes on growing: its hands are not in her row", () => {
  let s = chain(["oksana"], 5);
  for (let turn = 0; turn < 4; turn++) { s = end(s); let top = s.arms.find((a) => a.on !== null && ask(s).holders(a.id).length === 0)!.id; for (const a of s.arms.filter((q) => q.on === null)) { s = press(s, `grab:${a.id}:${top}`); top = a.id; } }
  expect([s.arms.filter((a) => a.on !== null).length, ask(s).taken()]).toEqual([17, 1]);
});
// "Nobody ever meets a letter in a ring" (the lead, 2026-12-27).
test("whoever a run may meet has a painting, a small face, a figure for the comic and words there", () => {
  const spoken = new Set([...LINES, ...OF_PEOPLE].map((x) => x.key)), lacks = Object.keys(book.people).filter((id) => shotOf(id) === null || FACES[id] === undefined || HEADS[id] === undefined || !spoken.has(id));
  expect(lacks).toEqual([]);
});
