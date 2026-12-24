// What holding an end shows: who stays though it is steep enough for him, and the piano as the hand has it.

import { expect, test } from "vitest";
import { tried } from "../../fight/board.tsx";
import { outcomesOf, stuckIn } from "../../fight/outcomes.ts";
import type { Shown } from "../../fight/beam.ts";
import { door } from "../../fight/door.ts";
import { CAGE } from "../../fight/foes.ts";
import { passes } from "../../fight/times.ts";
import { landing } from "../../test/landing.ts";
import { placed } from "../engine.ts";

test("whoever stands right behind the boy, who jumps the first throw, is said to be stopped by him", () => {
  // A stranger pulled her end down twice and could not see why the widow stayed (12-24).
  const f = landing([7, 7], [["widow", 1, 100], ["boy", 2, 80]]);
  const { stuck } = tried(f, "lift:1=1");
  expect(stuck.map(({ uid, by }) => [f.who.find((w) => w.uid === uid)!.id, by.id])).toEqual([["widow", "boy"]]);
  expect(stuckIn(f, f)).toEqual([]);
  expect(tried(landing([7, 7], [["widow", 1, 100]]), "lift:1=1").stuck).toEqual([]);
});

test("the throw that fills the cage hangs as the hand pulls it, as every other does", () => {
  const f = landing([7, 7], [["sitter", 3, 100]]);
  f.cage = { lit: CAGE.squares - 1, n: 0, out: 0 };
  f.turn = 2;
  expect(tried(f, "lift:1=4").fight.h).toEqual([7, 4]);
});

test("a crate at an end that nothing falls off goes nowhere, and nothing is said of it", () => {
  // `0 / 0` was handed to the browser as a delay, and the page stopped in the middle of a throw (a stranger, floor 10, 12-24).
  const f = landing([7, 7], [["crate", 8], ["sitter", 2, 500]]);
  f.shut[1] = true;
  const slides = (door.step(f, door.read(f, "lift:1=1")!).events as readonly Shown[]).flatMap(({ ev }) => (ev?.t === "slide" ? [ev.far] : []));
  expect(slides).toEqual([5]);
  expect(passes(0, 0)).toBe(0);
});

test("a rung says what a pull to it does, and who can go neither far nor a little that way stands under his sign before anything is held", () => {
  const f = landing([7, 7], [["widow", 1, 100], ["boy", 2, 80]]), { at, blocked } = outcomesOf(f);
  expect(blocked.map(({ uid, by }) => [f.who.find((w) => w.uid === uid)!.id, by.id])).toEqual([["widow", "boy"]]);
  const g = landing([7, 7], [["sitter", 6, 1]]), does = outcomesOf(g);
  expect(at.size + does.at.size).toBeGreaterThan(0);
  for (const [fight, said] of [[f, at], [g, does.at]] as const) for (const [rung, it] of said) {
    const then = door.step(fight, door.read(fight, `lift:${rung}`)!).state, left = fight.who.map((w) => then.who.find((x) => x.uid === w.uid)?.want ?? 0);
    expect([rung, it.off, it.home]).toEqual([rung, fight.who.reduce((n, w) => n + w.want, 0) - left.reduce((a, b) => a + b, 0), left.filter((n) => n === 0).length]);
  }
  expect([...does.at.values()].some((it) => it.home === 1)).toBe(true);
});

test("the keys that are left lie where they lay, a new one takes the first empty place, and one that is taken back has its own again", () => {
  const dealt = placed(new Map(), ["a", "b", "c", "d"]), played = placed(dealt, ["a", "c", "d"]);
  expect(["a", "c", "d"].map((k) => played.get(k))).toEqual([0, 2, 3]);
  expect(placed(played, ["a", "b", "c", "d"]).get("b")).toBe(1);
  expect(placed(played, ["a", "c", "d", "e", "f"])).toEqual(new Map([["a", 0], ["b", 1], ["c", 2], ["d", 3], ["e", 1], ["f", 4]]));
});
