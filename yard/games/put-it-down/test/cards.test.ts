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

test("Shove can't be paid for where it would move nobody", () => {
  expect(whyNot(landing([5, 5], [["sitter", 2, 60], ["crate", 3]], ["shove"]), "c1")).toBe("The crate right against him holds him.");
  expect(place(act(landing([5, 5], [["sitter", 2, 60], ["crate", 4]], ["shove"]), "play:c1"), "sitter")).toBe(3);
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
    expect(wants(act(landing([3, 5], [["aunt", -1, 30, 1]], ["geton"]), "play:c1"))).toEqual({ aunt: 12 });
  });
  test("Seesaw throws everybody back", () => expect(wants(act(landing([3, 6], [["sitter", 0, 30]], ["seesaw"]), "play:c1"))).toEqual({ sitter: 3 }));
  test("And Again counts a second slide of the same one for more, for him alone, slides before it too", () => {
    const f = act(landing([5, 5], [["sitter", 6, 60]], ["foot", "again"]), "play:c1");
    f.shut = [true, true];
    const g = act(act(f, "lift:0=3"), "play:c2");
    expect(wants(g)).toEqual({ sitter: 48 });
    // Eight places back, and 6 more for the second time.
    expect(wants(act(g, "lift:1=1"))).toEqual({ sitter: 20 });
    expect(wants(act(act(g, "lift:1=1"), "lift:0=1"))).toEqual({ sitter: 20 });
    expect(act(g, "end").who[0]!.slid).toBe(0);
  });
  test("To and Fro draws for each time it tips over, also by hand", () => {
    const f = act(landing([5, 5], [["keeper", -1]], ["rock"]), "play:c1");
    f.gone = [];
    f.draw = ["c1", "c1"];
    const g = act(act(f, "lift:0=4"), "lift:1=3");
    expect([act(f, "lift:0=4").hand.length, g.hand.length]).toEqual([0, 1]);
  });
  test("Give It a Shake: a slope of 1 is enough, and it is as hard as at 3, this once", () => {
    const f = landing([5, 4], [["widow", 2, 60]], ["shake", "shake+"]);
    expect(wants(act(f, "play:c1"))).toEqual({ widow: 39 });
    expect(whyNot(landing([5, 5], [["widow", 2, 60]], ["shake"]), "c1")).toBe("It is level: nobody slides.");
    // Steeper than that, it is as hard as it slopes.
    expect(wants(act(landing([7, 3], [["widow", 8, 60]], ["shake"]), "play:c1"))).toEqual({ widow: 56 });
    // Tuned, she lets go again when it slopes the other way.
    const shut = (key: string): Fight => ({ ...act({ ...f, shut: [true, true] }, `play:${key}`), arms: [9, 9] });
    expect([wants(act(shut("c1"), "lift:1=6")), wants(act(shut("c2"), "lift:1=6"))]).toEqual([{ widow: 42 }, { widow: 34 }]);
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
  test("Counterweight lifts an end by all that weighs on the other, the piano too", () => {
    expect(act(landing([5, 2], [["sitter", 1]], ["counter"]), "play:c1").h).toEqual([5, 6]);
    expect(act(landing([2, 5], [["sitter", 7]], ["counter+"]), "play:c1@e0").h).toEqual([6, 5]);
  });
  test("Coming Through: whoever is hit loses 3 more for each weight that hit him", () => {
    const f = landing([5, 5], [["sitter", 2, 30], ["widow", 8, 30]], ["foot", "through"]);
    f.who[0]!.weight = 3;
    // He comes 5 places and weighs 3.
    expect(wants(act(act(f, "play:c1"), "lift:1=3"))).toEqual({ sitter: 20, widow: 20 });
    expect(wants(act(act(act(f, "play:c1"), "play:c2"), "lift:1=3"))).toEqual({ sitter: 20, widow: 11 });
    // A crate comes 3 and weighs 1.
    expect(wants(act(act(landing([5, 5], [["crate", 6], ["aunt", -1, 30]], ["through"]), "play:c1"), "lift:1=4"))).toEqual({ aunt: 24 });
  });
  test("Long Way Down: a fall takes 3 more for each rung that end hangs at, for him and for whoever is below", () => {
    const f = landing([8, 5], [["sitter", 7, 40], ["aunt", -1, 40]], ["longway"]);
    expect(wants(act(act(f, "play:c1"), "lift:1=4"))).toEqual({ sitter: 20, aunt: 20 });
    expect(wants(act({ ...act(f, "play:c1"), shut: [false, true] }, "lift:1=4"))).toEqual({ sitter: 36, aunt: 40 });
  });
  test("Crate Under It holds 6 until that end moves", () => {
    const f = act(landing([5, 5], [["crate", 1], ["keeper", -1]], ["prop"]), "play:c1");
    expect([f.who.map((w) => w.id), f.prop, door.forecast(f).prop]).toEqual([["keeper"], [6, 0], [6, 0]]);
    const lazy = idle({ ...f, arms: [0, 4] });
    expect(door.forecast(lazy).reach).toEqual([8, 8]);
    expect(act(f, "lift:1=3").prop).toEqual([6, 0]);
    expect(act(f, "lift:0=4").prop).toEqual([0, 0]);
    expect(whyNot(landing([5, 5], [["keeper", -1]], ["prop"]), "c1")).toBe("There is no crate on it.");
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
    expect(wants(act(f, "end"))).toEqual({ sitter: 30, aunt: 21 });
    expect(wants(act(act(f, "lift:0=4"), "end"))).toEqual({ sitter: 30, aunt: 30 });
  });
  test("Play Something counts the rungs above it, broken ones too, and only level", () => {
    expect(wants(act(landing([5, 5], [["sitter", 4, 30]], ["play"], [5, 8]), "play:c1"))).toEqual({ sitter: 15 });
    // Whoever stands beside it hears nothing. While they did, two of these keys and the ends won half the fights that the ends alone never won.
    expect(wants(act(landing([5, 5], [["sitter", 4, 30], ["aunt", -1, 30]], ["play"]), "play:c1"))).toEqual({ sitter: 15, aunt: 30 });
    expect(whyNot(landing([5, 5], [["aunt", -1, 30]], ["play"]), "c1")).toBe("Nobody is on it.");
    expect(whyNot(landing([5, 4], [["sitter", 4, 30]], ["play"]), "c1")).toBe("It is not level.");
  });
  test("Quiet Now: nobody does anything if it ends level", () => {
    const f = act(landing([5, 5], [["sitter", 1], ["aunt", -1, 30, 1]], ["quiet"]), "play:c1");
    expect(act(f, "end").who.map((w) => [w.id, w.weight, w.place])).toEqual([["sitter", 2, 1], ["aunt", 2, -1]]);
    // Not level: he sits on and is heavier, and she has put her crate on, which slid off, and gone round to the other end.
    expect(act(act(f, "lift:1=4"), "end").who.map((w) => [w.id, w.weight, w.side])).toEqual([["sitter", 3, 1], ["aunt", 2, 0]]);
  });
  test("On Three makes height without slope", () => {
    const f = act(landing([4, 4], [["boy", 2, 30]], ["three"]), "play:c1");
    expect([f.h, wants(f)]).toEqual([[7, 7], { boy: 30 }]);
  });
  test("Near Enough: a slope of 3 or less counts as level, and they slide all the same", () => {
    const f = act(landing([5, 3], [["sitter", 4, 40]], ["near", "play"]), "play:c1");
    expect(wants(act(f, "play:c2"))).toEqual({ sitter: 25 });
    expect(whyNot(act(f, "lift:1=1"), "c2")).toBe("It is not level.");
    expect(wants(act({ ...f, h: [5, 4] }, "lift:1=3"))).toEqual({ sitter: 30 });
  });
  test("Keep Playing takes more each time a turn ends level", () => {
    let f = act(landing([5, 5], [["sitter", 4, 40]], ["tune"]), "play:c1");
    f = act(idle(f), "end");
    expect(wants(f)).toEqual({ sitter: 28 });
    expect(wants(act(idle(f), "end"))).toEqual({ sitter: 10 });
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
  test("As We Were gives back the height that was given", () => {
    const f = act(landing([5, 6], [["keeper", -1]], ["aswere"]), "lift:0=1");
    expect(act(act(f, "lift:1=3"), "play:c1").h).toEqual([5, 6]);
  });
  test("Just for a Second: his end lies on the floor until the turn ends, and then it is lost", () => {
    const f = act(landing([5, 5], [["sitter", 7, 60]], ["second", "heave"]), "play:c1");
    expect([f.h, f.hand.length, wants(f), door.over(f)]).toEqual([[0, 5], 2, { sitter: 20 }, null]);
    expect(act(f, "lift:1=4").h).toEqual([0, 4]);
    expect(door.over(act(f, "end"))).toBe("lost");
    const up = act(f, "lift:0=2");
    expect([up.arms, door.over(act(up, "end")), door.read(up, "lift:0=0")]).toEqual([[3, 4], null, null]);
    expect(whyNot({ ...landing([5, 5], [["sitter", 7]], ["second"]), arms: [0, 4] }, "c1")).toBe("No strength is left to lift it again.");
  });
  test("Already Scratched: slides count further for the rungs that are gone, and tuned they hold more", () => {
    const f = act(landing([5, 5], [["sitter", 7, 40]], ["worn+"], [7, 5]), "play:c1");
    expect(wants(act(f, "lift:0=3"))).toEqual({ sitter: 16 });
    expect(door.forecast(idle({ ...f, arms: [1, 3] })).reach).toEqual([7, 5]);
  });
  test("All You've Got is strength now for less of it next turn", () => {
    const f = act(landing([5, 5], [["keeper", -1]], ["allgot"]), "play:c1");
    const g = act(f, "end");
    expect([f.arms, g.arms, act(g, "end").arms]).toEqual([[8, 7], [3, 2], [5, 4]]);
  });
  test("Never Mind My Back breaks a rung for strength, and the end comes down with it", () => {
    const f = act(landing([8, 7], [["keeper", -1]], ["myback"]), "play:c1");
    expect([f.h, f.reach, f.arms]).toEqual([[7, 7], [7, 8], [8, 4]]);
    expect(whyNot(landing([1, 5], [["keeper", -1]], ["myback"], [1, 8]), "c1")).toBe("It is the last rung.");
  });
});

describe("one lets go", () => {
  test("I've Got It: what holds his end holds hers too", () => {
    const f = landing([5, 5], [["sitter", 7]], ["gotit"]);
    f.who[0]!.weight = 6;
    expect(door.forecast(idle(f)).reach).toEqual([8, 4]);
    // Four of his are left, and all of hers.
    expect(door.forecast(idle(act(f, "play:c1"))).reach).toEqual([8, 8]);
  });
});

test("Give Me a Hand puts his strength into her arms, and his end hangs with nobody holding it", () => {
  const f = act(landing([5, 5], [["keeper", -1]], ["lend"]), "play:c1");
  expect(f.arms).toEqual([0, 9]);
  expect(door.forecast(f).reach[0]).toBeLessThan(8);
  expect(act(landing([5, 5], [["keeper", -1]], ["lend+"]), "play:c1@e0").arms).toEqual([9, 0]);
});

test("the first ten, tuned: Shove goes on until something stops him, Boo on a level piano too", () => {
  expect(wants(act(landing([5, 5], [["sitter", 1, 30]], ["shove+"]), "play:c1"))).toEqual({ sitter: 6 });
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

// To and Fro draws Let It Drop back each time the end falls, and what it gives pays for lifting the end again.
test("the turn that could go round for ever ends after three rounds", () => {
  let f = act(landing([8, 4], [["keeper", -1]], ["rock", "drop"]), "play:c1");
  f = { ...f, arms: [5, 4], shut: [true, true], lean: -1 };
  let rounds = 0;
  for (; door.read(f, "play:c2") !== null && rounds < 20; rounds++) f = act(act(f, "play:c2"), "lift:0=8");
  expect([rounds, f.hand]).toEqual([3, ["c2"]]);
});
