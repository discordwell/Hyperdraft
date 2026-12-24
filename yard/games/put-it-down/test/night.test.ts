// The man off the night shift: he goes to the middle and sleeps there, and is a wall to whoever slides.

import { describe, expect, test } from "vitest";
import { sleeps } from "../fight/beam.ts";
import { KINDS } from "../fight/foes.ts";
import { meansOf } from "../fight/means.ts";
import { act, landing, wants } from "./landing.ts";

describe("the man off the night shift", () => {
  test("goes three places at a time towards the middle, and lies down there", () => {
    const once = act({ ...landing([7, 7], [["night", 8]]), hold: [9, 9] }, "end"), f = once.who[0]!;
    expect(f.place).toBeLessThan(8);
    const twice = f.place === 4 ? once : act({ ...once, hold: [9, 9] }, "end");
    expect(twice.who[0]!.place).toBe(4);
    expect(sleeps(twice.who[0]!)).toBe(true);
    expect(meansOf(twice, twice.who[0]!.uid)?.glyph).toBe("sleeps");
  });
  test("whoever runs into him stops there, takes as much off him, and does not wake him, too steep as it is for others", () => {
    const f = act({ ...landing([7, 7], [["night", 4], ["boy", 7]]), hold: [9, 9] }, "lift:0=4");
    expect(f.who.map((w) => [w.id, w.place])).toEqual([["night", 4], ["boy", 5]]);
    const want = wants(f);
    expect(KINDS["night"]!.want - want["night"]!).toBe(KINDS["boy"]!.want - want["boy"]!);
    expect(want["night"]).toBeLessThan(KINDS["night"]!.want);
  });
  test("a slope of 4 takes him with it, and he gets on again", () => {
    const f = act(landing([7, 7], [["night", 4]]), "lift:1=3");
    expect([f.who[0]!.place, f.who[0]!.plan]).toEqual([-1, { do: "on", end: 1 }]);
  });
});
