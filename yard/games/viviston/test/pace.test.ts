// She draws herself less finely when the pictures come too slowly: fed with times, not with a screen.
import { describe, expect, it } from "vitest";
import { Pace, STEPS } from "../ship/pace.ts";

/** `n` pictures of `ms` each. */
const show = (p: Pace, n: number, ms: number): number => { for (let i = 0; i < n; i++) p.beatOf(ms, true); return p.step; };
const idle = (p: Pace, ms: number): void => { for (let i = 0; i < 40; i++) p.beatOf(ms, false); };

describe("the pace of the pictures", () => {
  it("stays at the finest while they come fast, and one slow picture is nothing", () => {
    const p = new Pace(() => 2);
    show(p, 500, 8.3); p.beatOf(400, true);
    expect(show(p, 500, 8.3)).toBe(0);
    expect(p.ratio()).toBe(2);
  });
  it("steps down once when they are slow, waits a second, and looks again", () => {
    const p = new Pace(() => 2);
    expect(show(p, 50, 20)).toBe(0); // the first second is not looked at
    expect(show(p, 59, 20)).toBe(0);
    expect(show(p, 1, 20)).toBe(1);
    expect(show(p, 109, 20)).toBe(1);
    expect(show(p, 1, 20)).toBe(2);
    expect(p.ratio()).toBe(1.25);
  });
  it("goes down the whole way and no further, and never up again", () => {
    const p = new Pace(() => 2), seen: number[] = [];
    for (let i = 0; i < 2000; i++) { show(p, 1, 30); if (seen.at(-1) !== p.step) seen.push(p.step); }
    expect(seen).toEqual(STEPS.map((_, i) => i));
    expect([p.ratio(), p.reads, p.grain]).toEqual([1, 4, false]);
    expect(show(p, 5000, 4)).toBe(STEPS.length - 1);
  });
  it("never gives a plain screen more dots than it has, unless the edges ask for them", () => {
    const p = new Pace(() => 1);
    expect([p.ratio(), p.finest]).toEqual([1, 2]);
    show(p, 330, 20);
    expect([p.ratio(), p.finest, p.reads]).toEqual([1, 1, 14]);
  });
  it("asks no more of a screen than it can show", () => {
    const p = new Pace(() => 2);
    idle(p, 16.7);
    expect(show(p, 2000, 16.7)).toBe(0);
    expect(show(p, 110, 33.4)).toBe(1);
  });
  it("does not count the time the page was away", () => {
    const p = new Pace(() => 2);
    show(p, 109, 20); p.rest();
    expect(show(p, 109, 20)).toBe(0);
  });
  it("does not wait for sixty pictures where they take a third of a second", () => {
    const p = new Pace(() => 2);
    expect(show(p, 14, 330)).toBe(1);
  });
});
