// Which cards the report calls "nobody should take it". Found by the independent check on the probe game
// (yard/notes/discover-verify.md): a card that cannot be played without its other half was flagged as a pair that
// multiplies and, in the same report, as a card nobody should take. On the planted game the same happened to the card
// whose upgrade is the plant (seeds 2 and 10).

import { describe, expect, it } from "vitest";
import { cardsNobodyTakes, estimate, pairClaims } from "../src/index.ts";
import type { Est, Finding, PairRow } from "../src/index.ts";

const worse: Est = estimate([-8, -6, -7, -9, -5, -7]);
const better: Est = estimate([8, 6, 7, 9, 5, 7]);
const open: Est = estimate([-8, 6, -7, 9, -5, 7]);
const pair = (a: string, b: string, holds: boolean): Finding => ({ kind: "pair", subject: [a, b], claim: "", est: better, confirm: better, holds });

describe("cards nobody should take", () => {
  const weak = [
    { card: "dead", est: worse },
    { card: "half", est: worse },
    { card: "fine", est: better },
    { card: "unsure", est: open },
  ];
  const inBest = (card: string): Est | null => (card === "fine" ? better : worse);

  it("are worse in the shell and in the best build", () => {
    expect(cardsNobodyTakes(weak, inBest, []).map((v) => v.card)).toEqual(["dead", "half"]);
  });

  it("leave out a card whose value in the best build was not read", () => {
    expect(cardsNobodyTakes(weak, (card) => (card === "dead" ? null : inBest(card)), []).map((v) => v.card)).toEqual(["half"]);
  });

  it("leave out the half of a pair that holds: it is worth taking with its other half", () => {
    expect(cardsNobodyTakes(weak, inBest, [pair("key", "half", true)]).map((v) => v.card)).toEqual(["dead"]);
  });

  it("leave out a card whose upgrade holds as worth far more than others: it is worth taking to upgrade", () => {
    const upgrade: Finding = { kind: "upgrade", subject: ["half"], claim: "", est: better, confirm: better, holds: true };
    expect(cardsNobodyTakes(weak, inBest, [upgrade]).map((v) => v.card)).toEqual(["dead"]);
  });

  it("keep the half of a pair that did not hold", () => {
    expect(cardsNobodyTakes(weak, inBest, [pair("key", "half", false)]).map((v) => v.card)).toEqual(["dead", "half"]);
  });
});

// Found by the same check: the probe game's trap was flagged as a pair with the card that gives energy, by damage a
// turn, though the two together were worth 16 HP a fight less than the energy card alone.
describe("pairs claimed as worth more together", () => {
  const flat = (x: number): Est => estimate([x - 0.2, x + 0.2, x - 0.1, x + 0.1, x, x]);
  const row = (a: string, b: string, o: { together: number; beyond: number; dealtBeyond: number; overBetter: number }): PairRow => ({ a, b, together: flat(o.together), beyond: flat(o.beyond), dealtTogether: flat(o.dealtBeyond), dealtBeyond: flat(o.dealtBeyond), overBetter: flat(o.overBetter) });
  const peers: PairRow[] = [0.1, -0.2, 0.3, -0.1, 0.2, -0.3, 0, 0.15].map((x, i) => row(`p${i}`, `q${i}`, { together: 4 + x, beyond: x, dealtBeyond: x / 2, overBetter: 1 }));
  const names = (rows: readonly PairRow[]): string[] => pairClaims(rows).map((c) => `${c.pair.a}+${c.pair.b} by ${c.by}`);

  it("a pair that adds HP far beyond its two cards is claimed by the outcome", () => {
    expect(names([...peers, row("key", "lock", { together: 17, beyond: 17, dealtBeyond: 11, overBetter: 7 })])).toEqual(["key+lock by value"]);
  });

  it("a pair that only deals far more together is claimed by damage a turn", () => {
    expect(names([...peers, row("source", "user", { together: 9, beyond: -1, dealtBeyond: 8, overBetter: 0.1 })])).toEqual(["source+user by dealt"]);
  });

  it("a pair that deals more together and is worth less than its better card alone is not claimed", () => {
    expect(names([...peers, row("key", "trap", { together: -5.6, beyond: 0.5, dealtBeyond: 1.8, overBetter: -16 })])).toEqual([]);
    expect(names([...peers, row("key", "trap", { together: 2, beyond: 0.5, dealtBeyond: 1.8, overBetter: -8 })])).toEqual([]);
  });

  it("a card that only undoes what the other costs is not a pair with it", () => {
    // Beyond their sum by the outcome, and together above zero, yet worth less than the better card alone.
    const wide = (x: number): Est => estimate([x - 6, x + 6, x - 3, x + 3, x - 1, x + 1]);
    const rescue: PairRow = { ...row("wall", "dead", { together: 3, beyond: 12, dealtBeyond: 0.1, overBetter: -4 }), overBetter: wide(-4) };
    expect(rescue.overBetter.hi).toBeGreaterThan(0);
    expect(names([...peers, rescue])).toEqual([]);
  });

  it("two bad cards that are less bad together are not claimed", () => {
    expect(names([...peers, row("bad", "worse", { together: -7, beyond: 6, dealtBeyond: 1.4, overBetter: 3 })])).toEqual([]);
  });
});
