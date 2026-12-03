// Enemy sentences say what the pattern does, and the simulator holds them to it.

import { describe, expect, it } from "vitest";
import type { ActionId, EnemyId, PatternDef } from "@yard/core";
import { actionId } from "@yard/core";
import { BIG_SAL, GOON, MUGGER, noir } from "@yard/content-noir";
import { aboutPercent, describeEnemy, describePattern, longRunShares, plainSentence } from "../src/behaviour.ts";
import type { Track } from "../src/simulate.ts";
import { checkClaim } from "../src/simulate.ts";

const text = (id: EnemyId) => describeEnemy(noir, noir.content.enemies[id]!).sentences.map(plainSentence).join(" ");

describe("enemy sentences", () => {
  it("state fixed behaviour exactly", () => {
    expect(text(MUGGER)).toBe("Always opens with Size Up: gains 1 Grit, then Swing 3 every turn.");
    expect(text(BIG_SAL)).toBe(
      "Always opens with Shakedown 8, then repeats in order: Call the Boys: 1 Goon arrives, up to 2 Goons, then Count the Money: gains 10 Block and 1 Grit, then Shakedown 8.",
    );
  });

  it("state random behaviour as rough odds with its never-twice rule (section 6.4's Goon)", () => {
    expect(text(GOON)).toBe("Each turn it picks at random: Punch 5 (about 65%) or Grab: 2 damage and 2 Exposed on you (about 35%). It never uses Grab twice in a row.");
  });

  it("long-run shares honour never twice in a row", () => {
    const [punch, grab] = longRunShares([
      { action: actionId("punch"), weight: 1, notTwice: false },
      { action: actionId("grab"), weight: 1, notTwice: true },
    ]);
    expect(punch).toBeCloseTo(2 / 3, 6);
    expect(grab).toBeCloseTo(1 / 3, 6);
    expect([aboutPercent(2 / 3), aboutPercent(0.01), aboutPercent(0.996)]).toEqual([65, 1, 100]);
  });
});

describe("claims against simulated tracks", () => {
  const a = actionId("a");
  const b = actionId("b");
  const pattern: PatternDef = {
    actions: [
      { id: a, name: "A", effect: [] },
      { id: b, name: "B", effect: [] },
    ],
    opener: [a],
    then: { kind: "cycle", order: [b, a] },
    swaps: [],
  };
  const track = (...xs: ActionId[]): Track => ({ enemy: "x" as EnemyId, actions: new Map(xs.map((x, i) => [i, x])) });

  it("an always claim fails on one counterexample", () => {
    const [opens, cycle] = describePattern(noir, pattern).claims;
    expect(checkClaim(opens!, [track(a, b, a)]).ok).toBe(true);
    expect(checkClaim(cycle!, [track(a, b, a, b)]).ok).toBe(true);
    expect(checkClaim(cycle!, [track(a, b, a), track(a, b, b)]).ok).toBe(false);
    expect(checkClaim(opens!, [track(b, b)]).ok).toBe(false);
  });

  it("a claim that was never seen does not pass", () => {
    const [opens] = describePattern(noir, pattern).claims;
    expect(checkClaim(opens!, []).ok).toBe(false);
  });
});
