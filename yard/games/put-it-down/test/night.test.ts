// The man off the night shift: he goes to the middle and sleeps there, and is a wall to whoever slides.

import { describe, expect, test } from "vitest";
import { sleeps } from "../fight/beam.ts";
import { KINDS } from "../fight/foes.ts";
import { meansOf } from "../fight/means.ts";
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
    expect(KINDS["night"]!.want - want["night"]!).toBe(KINDS["boy"]!.want - want["boy"]!);
    expect(want["night"]).toBeLessThan(KINDS["night"]!.want);
  });
  test("a slope of 4 takes him with it, and he gets on again", () => {
    const f = act(landing([5, 6], [["night", 4]], []), "lift:0=2");
    expect(f.who[0]!.place).toBe(-1);
    expect(f.who[0]!.plan).toMatchObject({ do: "on", end: 0 });
  });
});
