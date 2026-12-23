// The man off the night shift: he goes to the middle and sleeps there, and is a wall to whoever slides.

import { describe, expect, test } from "vitest";
import { sleeps } from "../fight/beam.ts";
import { meansOf, willOf } from "../fight/means.ts";
import { act, landing, wants } from "./landing.ts";

describe("the man off the night shift", () => {
  test("goes three places at a time towards the middle, and lies down there", () => {
    const once = act(landing([8, 8], [["night", 8]], ["brace"]), "end"), f = once.who[0]!;
    expect(f.place).toBeLessThan(8);
    const twice = f.place === 4 ? once : act(once, "end");
    expect(twice.who[0]!.place).toBe(4);
    expect(sleeps(twice.who[0]!)).toBe(true);
    expect(meansOf(twice, twice.who[0]!.uid)?.glyph).toBe("sleeps");
  });
  test("whoever runs into him stops there, takes as much off him, and does not wake him, too steep as it is for others", () => {
    const f = act(landing([5, 6], [["night", 4], ["boy", 7]], []), "lift:0=3");
    expect(f.who.map((w) => [w.id, w.place])).toEqual([["night", 4], ["boy", 5]]);
    const want = wants(f);
    expect(90 - want["night"]!).toBe(80 - want["boy"]!);
    expect(want["night"]).toBeLessThan(90);
  });
  test("a slope of 4 takes him with it, and he gets on again", () => {
    const f = act(landing([5, 6], [["night", 4]], []), "lift:0=2");
    expect(f.who[0]!.place).toBe(-1);
    expect(f.who[0]!.plan).toMatchObject({ do: "on", end: 0 });
  });
  test("a second one waits beside him, says so, and lies down when the middle is free", () => {
    const f = landing([5, 5], [["night", 4], ["night", 5]], ["brace"]), second = f.who[1]!.uid;
    expect([meansOf(f, second)?.glyph, willOf(f, second)]).toEqual(["still", "Waits for the middle: somebody sleeps there."]);
    const then = act(f, "end");
    expect(then.who.map((w) => w.place)).toEqual([4, 5]);
    const free = landing([5, 5], [["night", 5]], ["brace"]);
    expect(meansOf(free, free.who[0]!.uid)?.glyph).toBe("walks");
    expect(sleeps(act(free, "end").who[0]!)).toBe(true);
  });
});
