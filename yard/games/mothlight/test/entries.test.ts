// What the game writes itself for the wiki: every choice of the dark water with all its answers.

import { describe, expect, it } from "vitest";
import { choices } from "../content/road.ts";
import { entries } from "../wiki/entries.ts";

describe("the events in the wiki", () => {
  it("are all there, each answer with what it gives and, where it has one, its price", () => {
    expect(entries.events.map((e) => [e.id, e.ways!.length])).toEqual(choices.map((c) => [c.id, c.answers.length]));
    for (const e of entries.events) for (const w of e.ways!) {
      expect(w.gives, `${e.name}: ${w.name}`).not.toBe("");
      expect(`${w.asks ?? ""} ${w.gives}`, `${e.name}: ${w.name}`).not.toMatch(/undefined|NaN|\.\./);
    }
  });

  it("say what makes a foe stronger as a price and what makes it bleed as a gain", () => {
    const way = (id: string, i: number) => entries.events.find((e) => e.id === id)!.ways![i]!;
    expect(way("cat", 1)).toMatchObject({ asks: expect.stringContaining("Flame"), gives: expect.stringContaining("buttons") });
    expect(way("net", 1)).toMatchObject({ asks: expect.stringContaining("fewer"), gives: expect.stringContaining("Bleeding") });
  });
});
