// Why a press was refused, said where it was made (src/ui/refused.ts). What the press itself does is
// gfx/input/press.touch.spec.ts's.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Refusals, shortOf, standsMs, whyNot } from "../src/ui/refused.ts";

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

describe("why a press was refused", () => {
  it("names what a purse lacks for a price, and nothing where it lacks nothing", () => {
    expect(shortOf(75, 66)).toBe("9 short");
    expect(shortOf(75, 75)).toBeNull();
    expect(whyNot(shortOf(75, 66))).toEqual({ "data-why-not": "9 short" });
    expect(whyNot(shortOf(75, 80))).toEqual({});
  });

  it("stands for as long as it takes to read, one at a time, the last one from its own beginning", () => {
    const said = new Refusals(), seen: (string | null)[] = [];
    said.subscribe(() => void seen.push(said.get()?.why ?? null));
    said.say("9 short", { x: 10, y: 20 });
    const first = said.get()!.id;
    vi.advanceTimersByTime(standsMs("9 short") - 1);
    said.say("9 short", { x: 30, y: 20 });
    expect(said.get()).toMatchObject({ why: "9 short", x: 30, y: 20 });
    expect(said.get()!.id).not.toBe(first);
    vi.advanceTimersByTime(standsMs("9 short") - 1);
    expect(said.get()).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(seen).toEqual(["9 short", "9 short", null]);
    expect(standsMs("It takes a card of yours that is as rare as it is.")).toBeGreaterThan(standsMs("9 short"));
    said.clear();
    expect(seen).toHaveLength(3);
  });
});
