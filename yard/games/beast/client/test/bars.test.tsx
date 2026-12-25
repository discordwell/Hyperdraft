// The open cage's bars, each a rod (the people who filmed the steel cage, 2026-12-23): it looked alike with 0 and with 12 up,
// the number jumped only once the card was over, and the guard's pole hung in the air with nobody at its end.

import { describe, expect, it } from "vitest";
import { rodHeard } from "../door.tsx";

describe("the open cage's bars", () => {
  // Regression (the last fight, 2026-12-23): 862 bars went up at one scare, and each was heard, all inside 0.64 s.
  it("lets each of a few be heard, a step higher than the last, and of hundreds no more than sixteen", () => {
    const heard = (many: number): number[] => Array.from({ length: many }, (_, k) => rodHeard(k, many)).filter((x) => x !== null);
    expect(heard(6)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(heard(16)).toHaveLength(16);
    expect(heard(17).length).toBeLessThanOrEqual(16);
    expect(heard(862)).toEqual(Array.from({ length: 16 }, (_, k) => k));
  });
});
