// What each key does, by what the player sees happen.

import { describe, expect, test } from "vitest";
import { words } from "../content/words.ts";
import type { Fight } from "../fight/beam.ts";
import { CARDS } from "../fight/cards.ts";
import { costNow, door, whyNot } from "../fight/door.ts";
import { act, landing, wants } from "./landing.ts";

const place = (f: Fight, id: string): number | undefined => f.who.find((w) => w.id === id)?.place;
/** The keys as the turn's end takes them: nobody left with anything to do. */
const idle = (f: Fight): Fight => ({ ...f, who: f.who.map((w) => ({ ...w, plan: null })) });

test("every key says what it does, before and after it is tuned, and no two do the same", () => {
  const says = Object.keys(CARDS).filter((id) => CARDS[id]!.build !== "curse").flatMap((id) => [0, 1].map((level) => ((c) => `${CARDS[id]!.by} ${c.cost} ${c.text}`)(words.card(id, level))));
  expect(new Set(says).size).toBe(says.length);
  for (const id of Object.keys(CARDS)) expect(words.name(id), id).not.toBe(id);
});

describe("there and back", () => {
  test("Over to You makes slope out of height", () => {
    expect(act(landing([5, 5], [["keeper", -1]], ["overto"]), "play:c1").h).toEqual([3, 7]);
    expect(act(landing([2, 5], [["keeper", -1]], ["overto"]), "play:c1").h).toEqual([1, 6]);
    expect(act(landing([5, 5], [["keeper", -1]], ["overto+"]), "play:c1@e1").h).toEqual([7, 3]);
  });
  test("And Up, tuned, pays back when it tips over", () => {
    expect(act(landing([4, 4], [["keeper", -1]], ["andup+"]), "play:c1").arms).toEqual([4, 4]);
    const f = act(landing([4, 5], [["keeper", -1]], ["andup+"]), "lift:1=6");
    expect(act(f, "play:c1").arms[0]).toBe(4);
    expect(act(act(f, "lift:1=5"), "play:c1").arms[0]).toBe(5);
  });
  test("Get On Then puts everybody on where he stands, and off again at a slope", () => {
    const f = act(landing([5, 5], [["sitter", -1, 30, 0], ["aunt", -1, 30, 1]], ["geton"]), "play:c1");
    expect([place(f, "sitter"), place(f, "aunt"), f.who.every((w) => w.plan === null)]).toEqual([0, 8, true]);
    // The end she stands at is the high one: she rides the whole length.
    expect(wants(act(landing([3, 5], [["aunt", -1, 30, 1]], ["geton"]), "play:c1"))).toEqual({ aunt: 21 });
  });
});

describe("loaded", () => {
  test("That Goes Up Too, tuned, at the end one chooses", () => expect(act(landing([5, 5], [["keeper", -1]], ["upstairs+"]), "play:c1@e0").who.filter((w) => w.id === "crate").map((w) => w.place)).toEqual([0, 1]));
  test("Stand Back keeps who is on the floor there, idle, and tuned it sends them to the lower end", () => {
    const f = landing([5, 5], [["sitter", -1, 30, 1]], ["aside", "aside+"]);
    expect(place(act(act(f, "play:c1"), "end"), "sitter")).toBe(-1);
    expect(place(act(f, "end"), "sitter")).toBeGreaterThanOrEqual(0);
    expect(act(landing([4, 5], [["sitter", -1, 30, 1]], ["aside+"]), "play:c1").who[0]).toMatchObject({ side: 0, place: -1 });
  });
  test("a crate that got on again stays where it slid to", () => {
    const f = landing([5, 5], [["keeper", -1]]);
    f.who.push({ ...f.who[0]!, uid: "w9", id: "crate", weight: 1, plan: { do: "on", end: 1 } });
    // The caretaker took the last place first.
    expect(act(f, "end").who.find((w) => w.id === "crate")).toMatchObject({ place: 7, plan: null });
  });
});

describe("level and full", () => {
  test("In the Middle takes one out of what he meant to do, for no slide", () => {
    const f = act(landing([5, 5], [["sitter", 1, 30]], ["middle"]), "play:c1@w1");
    expect([place(f, "sitter"), f.who[0]!.plan, wants(f)]).toEqual([4, null, { sitter: 30 }]);
    expect(whyNot(landing([5, 5], [["sitter", 4]], ["middle"]), "c1")).toBe("The middle is taken.");
  });
  test("In the Middle, tuned: he plays when it ends level, for everybody else", () => {
    const f = idle(act(landing([5, 5], [["sitter", 1, 30], ["aunt", 2, 30]], ["middle+"]), "play:c1@w1"));
    expect(wants(act(f, "end"))).toEqual({ sitter: 30, aunt: 27 });
    expect(wants(act(act(f, "lift:0=4"), "end"))).toEqual({ sitter: 30, aunt: 30 });
  });
  test("Play Something counts the rungs above it, broken ones too, and only level", () => {
    expect(wants(act(landing([5, 5], [["sitter", 4, 30]], ["play"], [5, 8]), "play:c1"))).toEqual({ sitter: 24 });
    expect(whyNot(landing([5, 4], [["sitter", 4, 30]], ["play"]), "c1")).toBe("It is not level.");
  });
  test("Quiet Now: nobody on it does anything if it ends level", () => {
    const f = act(landing([5, 5], [["sitter", 1], ["aunt", -1, 30, 1]], ["quiet"]), "play:c1");
    expect(act(f, "end").who.map((w) => [w.id, w.weight])).toEqual([["sitter", 2], ["aunt", 2], ["crate", 1]]);
    expect(act(act(act(landing([5, 5], [["sitter", 1]], ["quiet"]), "play:c1"), "lift:0=4"), "end").who[0]!.weight).toBe(3);
    expect(act(act(landing([5, 5], [["sitter", 1], ["aunt", -1, 30, 1]], ["quiet+"]), "play:c1"), "end").who.length).toBe(2);
  });
  test("On Three makes height without slope", () => {
    const f = act(landing([4, 4], [["boy", 2, 30]], ["three"]), "play:c1");
    expect([f.h, wants(f)]).toEqual([[6, 6], { boy: 30 }]);
  });
});

describe("low and scratched", () => {
  test("Let It Drop gives a strength a rung", () => {
    const f = act(landing([6, 5], [["keeper", -1]], ["drop"]), "play:c1");
    expect([f.h, f.arms]).toEqual([[1, 5], [10, 4]]);
    expect(act(landing([6, 5], [["keeper", -1]], ["drop+"]), "play:c1@e1").arms).toEqual([5, 8]);
  });
  test("Ease It Down pays with height what else is paid with rungs", () => {
    const f = landing([5, 5], [["sitter", 0]], ["ease"]);
    f.who[0]!.weight = 5;
    const g = act(idle(act(f, "play:c1")), "end");
    expect([g.h, g.reach]).toEqual([[2, 5], [8, 8]]);
    expect(door.over(act(idle(act({ ...f, h: [3, 5] }, "play:c1")), "end"))).toBe("lost");
  });
});

test("Give Me a Hand puts his strength into her arms, and his end hangs with nobody holding it", () => {
  const f = act(landing([5, 5], [["keeper", -1]], ["lend"]), "play:c1");
  expect(f.arms).toEqual([0, 9]);
  expect(door.forecast(f).reach[0]).toBeLessThan(8);
  expect(act(landing([5, 5], [["keeper", -1]], ["lend+"]), "play:c1@e0").arms).toEqual([9, 0]);
});

test("the first ten, tuned: Shove goes on until something stops him, Boo on a level piano too", () => {
  expect(wants(act(landing([5, 5], [["sitter", 1, 30]], ["shove+"]), "play:c1"))).toEqual({ sitter: 22 });
  expect(wants(act(landing([5, 5], [["sitter", 1, 30]], ["startle+"]), "play:c1@w1"))).toEqual({ sitter: 28 });
  expect(wants(act(landing([5, 5], [["sitter", 1, 30]], ["startle"]), "play:c1@w1"))).toEqual({ sitter: 30 });
});

// One key alone in a thin deck came back for ever (cards.md, "the turn without end").
test("a key that comes back in the turn it was played in costs 1 more each time", () => {
  let f = landing([5, 5], [["keeper", -1]], ["andup"]);
  expect(costNow(f, "c1")).toEqual([1, 0]);
  f = act(f, "play:c1");
  expect([f.hand, costNow(f, "c1")]).toEqual([["c1"], [2, 0]]);
  f = act(f, "play:c1");
  expect([f.arms[0], costNow(f, "c1"), door.read(f, "play:c1")]).toEqual([2, [3, 0], null]);
  expect(whyNot(f, "c1")).toContain("played this turn already");
  expect(costNow(act(f, "end"), "c1")).toEqual([1, 0]);
});
