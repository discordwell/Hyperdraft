// What the report claims of cards, and what it does not.

import { describe, expect, it } from "vitest";
import { cardsNobodyTakes, estimate, failedBy, pairClaims, passOf, peerBar, verdict } from "../src/index.ts";
import type { Est, Finding, PairRow, Report } from "../src/index.ts";

const worse = estimate([-8, -6, -7, -9, -5, -7]);
const better = estimate([8, 6, 7, 9, 5, 7]);
const finding = (kind: Finding["kind"], subject: string[], holds = true): Finding => ({ kind, subject, claim: "", est: better, bar: null, confirm: better, second: null, holds, failed: holds ? null : "held-out" });

describe("a claim", () => {
  // Bug 2026-12-07: half of a pair was called a card nobody should take.
  it("that nobody should take a card is not made of half a pair that holds", () => {
    const weak = [{ card: "dead", est: worse }, { card: "half", est: worse }, { card: "fine", est: better }];
    expect(cardsNobodyTakes(weak, () => worse, [finding("pair", ["key", "half"])]).map((v) => v.card)).toEqual(["dead"]);
  });

  // Bug 2026-12-07: a trap was called half of a pair, by the damage it dealt.
  it("that two cards are a pair is not made where the better one alone is worth more", () => {
    const flat = (x: number): Est => estimate([x - 0.2, x + 0.2, x - 0.1, x + 0.1, x, x]);
    const row = (a: string, b: string, together: number, beyond: number, dealt: number, over: number): PairRow => ({ a, b, together: flat(together), dealtTogether: flat(dealt), beyond: flat(beyond), dealtBeyond: flat(dealt), overBetter: flat(over) });
    const plain = [0.1, -0.2, 0.3, -0.1, 0.2, -0.3, 0, 0.15].map((x, i) => row(`p${i}`, `q${i}`, 4 + x, x, x / 2, 1));
    const claimed = (r: PairRow): string[] => pairClaims([...plain, r]).map((c) => c.pair.b);
    expect(claimed(row("key", "friend", 12, 8, 1.8, 6))).toEqual(["friend"]);
    expect(claimed(row("key", "trap", -5.6, 0.5, 1.8, -16))).toEqual([]);
  });

  // Bug 2026-12-07: "worth far more" held on a second reading a third the size, by its sign alone.
  it("that a card is worth far more is read again for its size", () => {
    const bar = peerBar([2.7, 0.5, 4.3, 1.1, 3.4, 5.2, -0.4, 2.5, 6.9, 1.4, 3.0, 2.2, -1.1, 4.9, 2.6]);
    const far = { side: 1 as const, bar, per: 1 };
    const about = (mean: number): Est => ({ mean, se: 1, lo: mean - 2, hi: mean + 2, n: 64 });
    expect(verdict(about(2 * bar), far)).toBe("holds");
    expect([verdict(about((2 * bar) / 3), far), failedBy(about((2 * bar) / 3), far)]).toEqual(["fails", "size"]);
  });

  // Bug 2026-12-07: two runs of the lab shared one claim of four, and each told all of its own.
  it("counts only when it holds at every seed", () => {
    const report = (seed: number, findings: Finding[]): Report => ({ game: "g", act: 1, difficulty: "hard", seed, findings, gauntlet: { fights: [], shuffles: 1, seedBase: 1, death: 28 }, cards: [], runs: { actions: [] }, builds: [{ text: "" }], blind: false }) as unknown as Report;
    const two = passOf([
      report(1, [finding("spend", ["a"]), finding("upgrade", ["b"]), finding("pair", ["c", "d"])]),
      report(2, [finding("spend", ["a"]), finding("upgrade", ["b"], false), finding("pair", ["d", "c"]), finding("card-low", ["e"])]),
    ]);
    expect(two.claims.filter((c) => c.status === "finding").map((c) => c.kind).sort()).toEqual(["pair", "spend"]);
    expect(two.claims).toHaveLength(4);
  });
});
