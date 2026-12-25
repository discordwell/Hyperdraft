// The strength measure's judgement (src/strength.ts `judgeStrength`), on readings made here: a card far stronger than
// the rest carries its deck, a pair of them carry it together, two strong cards close together do not, a flat pool
// does not, and a card worth little more than the median is never a fault however the rest fall. The measure's own
// readings, by play, are in strength.soak.test.ts.

import { describe, expect, it } from "vitest";
import type { CardStrength, StrengthLine, StrengthMeasured, Worth } from "../src/strength.ts";
import { STRENGTH_SHAPE, draftGauntlet, draftsRead, judgeStrength, pairOf } from "../src/strength.ts";
import { rng } from "../src/stats.ts";

const LINE: StrengthLine = { times: 2, bound: 1.5, share: 0.05, group: 2, work: 0.25 };
const HP = 70;

function worth(mean: number, seed: number, spread = 6): Worth {
  const draw = rng(seed);
  return { fights: Array.from({ length: 100 }, () => mean + spread * (draw() + draw() + draw() - 1.5)), won: 0, dealt: 0 };
}

function result(means: readonly number[], starter: readonly number[] = []): StrengthMeasured {
  const cards: CardStrength[] = means.map((m, i) => ({ card: `c${i}`, name: `Card ${i}`, kind: "attack", rarity: "common", inStarter: starter.includes(i), starter: worth(m, 10 + i), drafts: worth(m, 100 + i) }));
  return { tool: "discover:strength", game: "test", contentHash: "", engineHash: "", difficulty: "hard", pilot: "t2", shape: STRENGTH_SHAPE, seed: 1, cases: [], hp: HP, starter: [], pool: [], drafts: [], cards, work: { fights: 0, dealt: [], effort: [], cards: [] }, spent: { fights: 0, threadHours: 0 } };
}

const failing = (m: StrengthMeasured): string[] => [...new Set(judgeStrength(m, LINE).fails.map((f) => f.card))].sort();

describe("the strength measure's judgement", () => {
  // Promise: a card far stronger than the rest is told as such (2026-12-10).
  it("fails a card far stronger than the rest, in the starter's own deck as well", () => {
    expect(failing(result([24, 8, 6, 3, 2, 1, 0, -1, -2]))).toEqual(["c0"]);
    const starter = judgeStrength(result([24, 8, 6, 3, 2, 1, 0, -1, -2], [0]), LINE).fails[0]!;
    expect(starter.inStarter).toBe(true);
    expect(starter.next).toBe("Card 1");
    expect(starter.times).toBeGreaterThan(2);
  });

  it("fails two cards that carry a deck together, each far above the third", () => {
    expect(failing(result([24, 22, 6, 3, 2, 1, 0, -1, -2]))).toEqual(["c0", "c1"]);
  });

  it("passes strong cards whose rivals climb to them: more than one way to break the game", () => {
    expect(failing(result([14, 11, 8, 6, 3, 2, 1, 0, -1, -2]))).toEqual([]);
  });

  // Promise: and a pool of equals names none (2026-12-10).
  it("passes a flat pool, and a lone lead under the share of health that matters", () => {
    expect(failing(result([1, 0.5, 0, 0, -0.5, -1]))).toEqual([]);
    expect(failing(result([3, 0.5, 0, 0, -0.5, -1]))).toEqual([]);
  });

  it("passes a lead the noise does not show: the ratio's resampled bound under the line", () => {
    expect(failing(result([16, 7, 2, 1, 0, -1].map((x) => x), []))).toEqual(["c0"]);
    const noisy = result([16, 7, 2, 1, 0, -1]);
    const wide = { ...noisy, cards: noisy.cards.map((c, i) => ({ ...c, starter: worth([16, 7, 2, 1, 0, -1][i]!, 10 + i, 120), drafts: worth([16, 7, 2, 1, 0, -1][i]!, 100 + i, 120) })) };
    expect(failing(wide)).toEqual([]);
  });

  it("keeps the slot: a card out is the game's dead card in its place, never a thinner deck", () => {
    const deck = { deck: [["a", true], ["b", true], ["b", false]] as const, relics: [] };
    expect(pairOf(deck, "b", "junk").without.deck).toEqual([["a", true], ["b", true], ["junk", false]]);
    expect(pairOf(deck, "c", "junk")).toEqual({ with: { deck: [...deck.deck, ["c", false]], relics: [] }, without: { deck: [...deck.deck, ["junk", false]], relics: [] } });
  });

  it("splits the cases among the drafts, and reads a large pool's drafts on its strongest, the starter's and an even spread", () => {
    const g = { fights: [0, 1, 2, 3, 4].map((i) => ({ case: `k${i}`, difficulty: "hard" as const, hp: 70 })), shuffles: 2, seedBase: 1, death: 28 };
    expect(draftGauntlet(g, 1, 2).fights.map((f) => f.case)).toEqual(["k1", "k3"]);
    const order = Array.from({ length: 60 }, (_, i) => `c${i}`);
    const read = draftsRead(order, ["c59"], 16);
    expect(read.slice(0, 16)).toEqual(order.slice(0, 16));
    expect(read).toContain("c59");
    expect(read.length).toBeLessThanOrEqual(33);
    expect(draftsRead(order.slice(0, 40), [], 16)).toHaveLength(40);
  });
});
