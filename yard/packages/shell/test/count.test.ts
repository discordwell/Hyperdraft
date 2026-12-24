// A number that counts (src/ui/count.ts): what counts and what stands at once, how long it takes and what it shows on the way.

import { describe, expect, it } from "vitest";
import { COUNTS, countAt, countsOf, wholeOf } from "../src/ui/count.ts";

const tooSlow = () => false;
const at = (motion: "full" | "reduced", speed: "normal" | "fast" | "instant") => ({ motion, speed });

describe("when a number counts", () => {
  it("counts what a step changed, by the replay's own pace", () => {
    expect(countsOf(undefined, at("full", "normal"), { replay: { factor: 1 }, sinceStep: 900, tooSlow })).toEqual(COUNTS);
    expect(countsOf(undefined, at("full", "fast"), { replay: { factor: 0.5 }, sinceStep: 900, tooSlow })).toEqual({ each: 22.5, most: 150 });
    expect(countsOf(undefined, at("full", "normal"), { replay: { factor: 1, rate: 4 }, sinceStep: 900, tooSlow })?.most).toBe(75);
    expect(countsOf(undefined, at("full", "fast"), { replay: null, sinceStep: 5, tooSlow })?.most).toBe(150);
  });

  it("lets a number stand at once that only says what a card would do, and all of them with motion off, at Instant and where a game says so", () => {
    expect(countsOf(undefined, at("full", "normal"), { replay: null, sinceStep: 900, tooSlow })).toBeNull();
    const now = { replay: { factor: 1 }, sinceStep: 0, tooSlow };
    expect(countsOf(undefined, at("reduced", "normal"), now)).toBeNull();
    expect(countsOf(undefined, at("full", "instant"), now)).toBeNull();
    expect(countsOf(false, at("full", "normal"), now)).toBeNull();
    expect(countsOf({ most: 120 }, at("full", "normal"), now)).toEqual({ each: 45, most: 120 });
  });

  it("lets all of them stand at once where a frame takes so long that nobody would see one count", () => {
    const on = (frame: number, speed: "normal" | "fast") => countsOf(undefined, at("full", speed), { replay: null, sinceStep: 0, tooSlow: (ms) => 2 * frame > ms });
    expect(on(33, "normal")).toEqual(COUNTS);
    expect(on(100, "normal")).toEqual(COUNTS);
    expect(on(100, "fast")).toBeNull();
    expect(on(800, "normal")).toBeNull();
  });
});

describe("what it shows", () => {
  it("reads a whole number with the mark before it, and no other words", () => {
    expect(wholeOf("80")).toEqual({ mark: "", n: 80 });
    expect(wholeOf("+12")).toEqual({ mark: "+", n: 12 });
    for (const says of ["", "28 +3", "22/25", "3.5", "x", "×"]) expect(wholeOf(says)).toBeNull();
  });

  it("never shows again what stood there, goes one way, and ends on what is so", () => {
    for (const [a, b] of [[80, 62], [0, 25], [7, 5]] as const) {
      const shown = Array.from({ length: 21 }, (_, i) => countAt(a, b, i / 20));
      expect(shown[0]).not.toBe(a);
      expect(shown.at(-1)).toBe(b);
      for (let i = 1; i < shown.length; i++) expect(Math.abs(shown[i]! - b)).toBeLessThanOrEqual(Math.abs(shown[i - 1]! - b));
    }
    expect(countAt(80, 62, -1)).toBe(79);
  });
});
