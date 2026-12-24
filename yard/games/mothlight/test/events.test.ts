// What the wiki lists of the road: every choice of the dark water and the wreck with all its answers, and every stop of the chart.

import { describe, expect, it } from "vitest";
import { choices, wreck } from "../content/road.ts";
import { events, stops } from "../wiki/events.ts";

describe("the events in the wiki", () => {
  it("are all there, each answer with what it gives and, where it has one, its price", () => {
    expect(events.map((e) => [e.id, e.ways!.length])).toEqual([...choices, wreck].map((c) => [c.id, c.answers.length]));
    for (const e of events) for (const w of e.ways!) {
      expect(w.gives, `${e.name}: ${w.name}`).not.toBe("");
      expect(`${w.asks ?? ""} ${w.gives}`, `${e.name}: ${w.name}`).not.toMatch(/undefined|NaN|\.\./);
    }
  });

  it("say what makes a foe stronger as a price and what makes it bleed as a gain", () => {
    const way = (id: string, i: number) => events.find((e) => e.id === id)!.ways![i]!;
    expect(way("cat", 1)).toMatchObject({ asks: expect.stringContaining("Flame"), gives: expect.stringContaining("buttons") });
    expect(way("net", 1)).toMatchObject({ asks: expect.stringContaining("fewer"), gives: expect.stringContaining("Bleeding") });
  });

  it("stand beside the stops, each explained in a sentence or two", () => {
    expect(stops.map((s) => s.name)).toEqual(["Fight", "Hard fight", "Cove", "Shop", "Wreck", "Dark water", "Beacon"]);
    for (const s of stops) expect(s.line, s.name).toMatch(/^[A-Z].+\.$/);
  });
});
