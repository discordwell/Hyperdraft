// Rule 65-66: the one damage function. Unit: engine (U1).

import { describe, expect, it } from "vitest";
import { computeHit, noStatuses } from "../src/index.ts";
import type { Statuses } from "../src/index.ts";

const st = (s: Partial<Statuses>): Statuses => ({ ...noStatuses(), ...s });

describe("computeHit (rules 65-66)", () => {
  it.each([
    ["plain attack", 6, st({}), st({}), 6],
    ["Grit adds per stack", 3, st({ grit: 2 }), st({}), 5],
    ["Exposed target takes 50% more, rounded down", 9, st({}), st({ exposed: 1 }), 13],
    ["Shaken attacker deals 25% less: the cellar's Bite 2 becomes 1", 2, st({ shaken: 1 }), st({}), 1],
    ["Grit is added before Exposed", 9, st({ grit: 1 }), st({ exposed: 1 }), 15],
    ["rounded down once, not after each multiply", 1, st({ shaken: 1 }), st({ exposed: 1 }), 1],
    ["stacks of Exposed do not multiply twice", 4, st({}), st({ exposed: 3 }), 6],
  ])("%s", (_name, base, attacker, target, expected) => {
    expect(computeHit(base, attacker, target, true)).toBe(expected);
  });

  it("damage that is not an attack is changed by no status (rule 66)", () => {
    expect(computeHit(3, st({ grit: 2, shaken: 1 }), st({ exposed: 1 }), false)).toBe(3);
    expect(computeHit(3, null, st({ exposed: 2 }), false)).toBe(3);
  });
});
