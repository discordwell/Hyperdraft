// Keyed rolls (rule 129). Unit: engine (U1).

import { describe, expect, it } from "vitest";
import { actionId, cardUid, caseId, encounterKey, hash32, rngKeys, rollBelow, rollPick, rollShuffle, seed, shuffled } from "../src/index.ts";
import type { CardUid, RunState } from "../src/index.ts";

const enc = encounterKey(caseId("wine_cellar"), null);
const k = rngKeys.shuffle(enc, 1);
const uids = (...ns: number[]): CardUid[] => ns.map(cardUid);

function run(forced: RunState["forced"]): RunState {
  return {
    seed: seed(7), forced, difficulty: "regular", coldOpen: caseId("wine_cellar"), act: 1, day: 1, hp: 70, maxHp: 70, gold: 99,
    deck: {}, nextCardUid: 1, relics: [], flags: [], leads: [], offered: [], closed: [], offDutyLeft: 4, actLog: { followed: 0, closed: 0, lastOffDuty: 0 }, removals: 0,
    rarePity: -500, fenceVisits: 0, lastEncounter: null,
  };
}

describe("keyed rolls", () => {
  it("are a pure function of seed, key and counter", () => {
    expect(hash32(seed(1), k, 0)).toBe(hash32(seed(1), k, 0));
    expect(hash32(seed(1), k, 0)).not.toBe(hash32(seed(2), k, 0));
    expect(hash32(seed(1), k, 0)).not.toBe(hash32(seed(1), rngKeys.shuffle(enc, 2), 0));
    expect(hash32(seed(1), k, 0)).not.toBe(hash32(seed(1), k, 1));
    const h = hash32(seed(1), k, 0);
    expect(Number.isInteger(h) && h >= 0 && h <= 0xffffffff).toBe(true);
  });

  it("rollBelow stays in range and reaches every value", () => {
    const seen = new Set<number>();
    for (let n = 0; n < 200; n++) {
      const r = rollBelow(seed(3), k, n, 6);
      expect(r >= 0 && r < 6 && Number.isInteger(r)).toBe(true);
      seen.add(r);
    }
    expect(seen.size).toBe(6);
  });

  it("shuffled is a deterministic permutation", () => {
    const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const a = shuffled(seed(9), k, items);
    expect([...a].sort((x, y) => x - y)).toEqual(items);
    expect(shuffled(seed(9), k, items)).toEqual(a);
    expect(items).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it("a forced shuffle wins, and must be a permutation", () => {
    const forced = run({ [k]: { forced: "order", uids: uids(3, 1, 2) } });
    expect(rollShuffle(forced, k, uids(1, 2, 3))).toEqual(uids(3, 1, 2));
    expect(() => rollShuffle(forced, k, uids(1, 2, 4))).toThrow();
  });

  it("a pick honours a forced pick and never repeats a notTwice option", () => {
    const a = actionId("punch");
    const b = actionId("grab");
    const options = [
      { action: a, weight: 1, notTwice: false },
      { action: b, weight: 1, notTwice: true },
    ];
    const key = rngKeys.intent(enc, "scene", 1);
    expect(rollPick(run({ [key]: { forced: "pick", action: b } }), key, options, null)).toBe(b);
    for (let t = 1; t < 50; t++) {
      const kt = rngKeys.intent(enc, "scene", t);
      expect(rollPick(run({}), kt, options, b)).toBe(a);
    }
  });
});
