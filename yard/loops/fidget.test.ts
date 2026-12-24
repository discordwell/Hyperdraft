// Somebody who fidgets (fidget.ts): the same seed does the same again, each moment has its own once, and what stands
// otherwise on a page is told by what it is.

import { describe, expect, it } from "vitest";
import type { Thing } from "./fidget.ts";
import { Fidgets, chanceOf, moreIn, standsOtherwise } from "./fidget.ts";

const thing = (id: string, more: Partial<Thing> = {}): Thing => ({ id, x: 10, y: 10, w: 40, h: 20, says: id, is: "", ...more });

describe("a player who fidgets", () => {
  it("does the same again by the same seed, from whichever action the run is taken up", () => {
    const due = (seed: number, from: number): number[] => {
      const f = new Fidgets({ seed, every: 3, only: [] });
      return Array.from({ length: 300 - from }, (_, i) => i + from).filter((n) => f.due(n, "page"));
    };
    expect(due(7, 100)).toEqual(due(7, 0).filter((n) => n >= 100));
    expect(due(7, 0)).not.toEqual(due(8, 0));
    expect(due(7, 0).length).toBeGreaterThan(70);
    expect(due(7, 0).length).toBeLessThan(130);
    expect([1, 2, 3].map(() => chanceOf(7, 12, "page").int(1000))).toEqual(Array(3).fill(chanceOf(7, 12, "page").int(1000)));
  });

  it("does one thing at a moment, so that a run taken back to it goes on", () => {
    const f = new Fidgets({ seed: 1, every: 1, only: [] });
    expect([f.due(4, "page"), f.due(4, "page"), f.due(4, "scene:1"), f.due(5, "page")]).toEqual([true, false, true, true]);
    const none = new Fidgets({ seed: 1, every: 1, only: ["twice"] });
    expect(none.due(4, "page")).toBe(false);
  });

  it("tells what stands otherwise than before, and a hair's breadth is nothing", () => {
    const was = [thing("control=deck"), thing("card-uid=4"), thing("stop=6c"), thing("value-of=gold", { says: "12" })];
    expect(standsOtherwise(was, was.map((t) => ({ ...t, x: t.x + 2 })))).toEqual([]);
    const now = [thing("control=deck", { is: "picked" }), thing("stop=6c", { x: 60 }), thing("value-of=gold", { says: "9" }), thing("region=wiki")];
    const said = standsOtherwise(was, now);
    expect(said).toHaveLength(5);
    expect(said[0]).toBe("card-uid=4 is gone");
    expect(said.join("\n")).toMatch(/region=wiki has come/);
    expect(said.join("\n")).toMatch(/control=deck is picked and was plain/);
    expect(said.join("\n")).toMatch(/stop=6c stands at 60,10/);
    expect(said.join("\n")).toMatch(/value-of=gold says "9" for "12"/);
  });

  it("counts what a page says as often as it says it", () => {
    expect(moreIn(["12", "+7", "+7", "RIDE ON"], ["RIDE ON", "+7", "12"])).toEqual(["+7"]);
  });
});
