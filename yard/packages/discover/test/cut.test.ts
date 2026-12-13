// A fight cut at the cap is neither won nor lost (HT's "not built" 5): the lab's share of fights won reads it apart.

import { describe, expect, it } from "vitest";
import type { FightOut } from "../src/types.ts";
import { ended, winRate } from "../src/lab.ts";

const out = (won: boolean, cut?: "stalled" | "capped"): FightOut => ({ won, hpLeft: won ? 10 : 0, hpLost: 5, turns: cut === undefined ? 4 : 100, uses: {}, dealt: [], ...(cut === undefined ? {} : { stopped: true as const, cut }) });

describe("a fight cut at the cap", () => {
  it("is counted apart from a loss", () => {
    const outs = [out(true), out(false), out(false, "stalled"), out(false, "capped")];
    expect(ended(outs)).toHaveLength(2);
    expect(winRate(outs)).toBe(0.5);
    expect(winRate([out(false, "stalled")])).toBe(0);
  });
});
