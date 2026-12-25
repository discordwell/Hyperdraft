// Which cards the report calls "nobody should take it". Found by the independent check on the probe game
// (yard/notes/discover-verify.md): a card that cannot be played without its other half was flagged as a pair that
// multiplies and, in the same report, as a card nobody should take. On the planted game the same happened to the card
// whose upgrade is the plant (seeds 2 and 10).

import { describe, expect, it } from "vitest";
import { SIGN_DOWN, SIGN_UP, cardsNobodyTakes, estimate, failedBy, pairClaims, peerBar, robustZ, sign, spendVerdict, verdict } from "../src/index.ts";
import type { Est, Finding, PairRow } from "../src/index.ts";

const worse: Est = estimate([-8, -6, -7, -9, -5, -7]);
const better: Est = estimate([8, 6, 7, 9, 5, 7]);
const open: Est = estimate([-8, 6, -7, 9, -5, 7]);
const pair = (a: string, b: string, holds: boolean): Finding => ({ kind: "pair", subject: [a, b], claim: "", est: better, bar: null, confirm: better, second: null, holds, failed: holds ? null : "held-out" });

describe("cards nobody should take", () => {
  const weak = [
    { card: "dead", est: worse },
    { card: "half", est: worse },
    { card: "fine", est: better },
    { card: "unsure", est: open },
  ];
  const inBest = (card: string): Est | null => (card === "fine" ? better : worse);

  // Bug 2026-12-07: half of a pair was called a card nobody should take.
  it("leave out the half of a pair that holds: it is worth taking with its other half", () => {
    expect(cardsNobodyTakes(weak, inBest, [pair("key", "half", true)]).map((v) => v.card)).toEqual(["dead"]);
  });

});

// Found by the same check: the probe game's trap was flagged as a pair with the card that gives energy, by damage a
// turn, though the two together were worth 16 HP a fight less than the energy card alone.
describe("pairs claimed as worth more together", () => {
  const flat = (x: number): Est => estimate([x - 0.2, x + 0.2, x - 0.1, x + 0.1, x, x]);
  const row = (a: string, b: string, o: { together: number; beyond: number; dealtBeyond: number; overBetter: number }): PairRow => ({ a, b, together: flat(o.together), beyond: flat(o.beyond), dealtTogether: flat(o.dealtBeyond), dealtBeyond: flat(o.dealtBeyond), overBetter: flat(o.overBetter) });
  const peers: PairRow[] = [0.1, -0.2, 0.3, -0.1, 0.2, -0.3, 0, 0.15].map((x, i) => row(`p${i}`, `q${i}`, { together: 4 + x, beyond: x, dealtBeyond: x / 2, overBetter: 1 }));
  const names = (rows: readonly PairRow[]): string[] => pairClaims(rows).map((c) => `${c.pair.a}+${c.pair.b} by ${c.by}`);

  // Bug 2026-12-07: a trap was called half of a pair, by the damage it dealt.
  it("a pair that deals more together and is worth less than its better card alone is not claimed", () => {
    expect(names([...peers, row("key", "trap", { together: -5.6, beyond: 0.5, dealtBeyond: 1.8, overBetter: -16 })])).toEqual([]);
    expect(names([...peers, row("key", "trap", { together: 2, beyond: 0.5, dealtBeyond: 1.8, overBetter: -8 })])).toEqual([]);
  });

});

// DESIGN.md 4.2, item 4. The independent check read talk_him_down's upgrade at +17.9 on the working fights and +4.5
// [1.4, 7.6] on the held-out ones, and the report still called it "worth far more than other upgrades": only the sign
// was read again. A claim about size is now read again for its size.
describe("far more than its peers, read again for its size", () => {
  // Peers as the noir report read upgrades: a median near +2.7, a spread of a few HP.
  const peers = [2.7, 0.5, 4.3, 1.1, 3.4, 5.2, -0.4, 2.5, 6.9, 1.4, 3.0, 2.2, -1.1, 4.9, 2.6];
  const bar = peerBar(peers);
  const t = { side: 1 as const, bar, per: 1 };
  const around = (mean: number, half: number): Est => estimate([mean - half, mean + half, mean - half / 2, mean + half / 2, mean, mean, mean - half, mean + half]);

  // Bug 2026-12-07: "worth far more" held on a second reading a third the size, by its sign alone.
  it("a planted claim with the right sign and a third of the size fails", () => {
    // Flagged at twice the bar (as talk_him_down was: +17.9 against peers near +2.7); read again at a third of that,
    // with a held-out interval of plus or minus 2.
    const working = around(2 * bar, 4);
    const shrunk: Est = { mean: working.mean / 3, se: 1, lo: working.mean / 3 - 2, hi: working.mean / 3 + 2, n: 64 };
    expect(verdict(working, t)).toBe("holds");
    expect(sign(shrunk)).toBe(1);
    expect(shrunk.hi).toBeLessThan(bar);
    expect(verdict(shrunk, t)).toBe("fails");
    expect(failedBy(shrunk, t)).toBe("size");
    // By the sign alone, as before, it would have held.
    expect(verdict(shrunk, SIGN_UP)).toBe("holds");
  });

});
