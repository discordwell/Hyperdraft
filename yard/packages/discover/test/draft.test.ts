// The lab's drafter (src/draft.ts): a card's worth a copy from the lab's reports, and the run policy's card weights set from it.

import { describe, expect, it } from "vitest";
import type { Est, Report } from "../src/index.ts";
import { cardWorths, draftWeights } from "../src/index.ts";

const est = (mean: number): Est => ({ mean, se: 1, lo: mean - 2, hi: mean + 2, n: 48 });
const row = (card: string, weak: number, best: { in?: number; out?: number }, first?: number) => ({
  card,
  tags: [],
  weak: est(weak),
  strongIn: best.in === undefined ? null : est(best.in),
  strongOut: best.out === undefined ? null : est(best.out),
  upgrade: null,
  mode: null,
  copies: first === undefined ? null : { card, at: [est(first)], marginal: [est(first)] },
});
const report = (seed: number, cards: ReturnType<typeof row>[]): Report => ({ seed, act: 1, difficulty: "hard", cards }) as unknown as Report;

describe("the lab's drafter", () => {
  it("prices a copy at the mean of its shell and best-build worths, over the seeds", () => {
    const w = cardWorths([report(1, [row("a", 8, { in: 6 }), row("b", 4, {}, 3)]), report(2, [row("a", 12, { out: 10 }), row("b", 6, {}, 5)])]);
    const a = w.find((x) => x.card === "a")!;
    const b = w.find((x) => x.card === "b")!;
    // a: shell (4 + 6) / 2 = 5 a copy (two copies read), best (6 + 10) / 2 = 8; b: its first copy 4, no best build reading.
    expect(a).toEqual({ card: "a", shell: 5, best: 8, worth: 6.5, seeds: 2 });
    expect(b).toEqual({ card: "b", shell: 4, best: null, worth: 4, seeds: 2 });
  });

  it("leaves out the best build's reading where the search was blind at the top", () => {
    const blind = { ...report(1, [row("a", 8, { in: 0 })]), blind: true } as Report;
    expect(cardWorths([blind])[0]).toEqual({ card: "a", shell: 4, best: null, worth: 4, seeds: 1 });
  });

  it("sets each card's own weight and keeps every other weight", () => {
    const out = draftWeights({ take: -12, "card.a": 30, "card.c": 7 }, [{ card: "a", shell: 5, best: 8, worth: 6.5, seeds: 2 }], 2);
    expect(out).toEqual({ take: -12, "card.a": 13, "card.c": 7 });
  });

  it("adds to each card's own weight when asked, and starts a card with none at nothing", () => {
    const worths = [{ card: "a", shell: 5, best: 8, worth: 6.5, seeds: 2 }, { card: "d", shell: 1, best: null, worth: 1, seeds: 2 }];
    expect(draftWeights({ take: -12, "card.a": 30 }, worths, 2, true)).toEqual({ take: -12, "card.a": 43, "card.d": 2 });
  });
});

describe("the strategy file", () => {
  it("holds a use for each card worth more than nothing, and the parser of people's runs reads it", async () => {
    const { strategyOf } = await import("../src/index.ts");
    const { parseStrategy } = await import("@yard/sim");
    const base = { act: 1, difficulty: "hard", game: "g", pilot: { bot: { bot: "t2" }, rules: [] }, gauntlet: { fights: [{ case: "c", hp: 70 }] }, startUpgrades: [], pairs: [], builds: [], blind: false };
    const reports = [
      { ...base, seed: 1, cards: [row("a", 8, { in: 6 }), row("b", -4, {})], startUpgrades: [{ card: "a", est: est(4), copies: 2 }] },
      { ...base, seed: 2, cards: [row("a", 12, { out: 10 }), row("b", -6, {})], startUpgrades: [{ card: "a", est: est(2), copies: 2 }] },
    ] as unknown as Report[];
    const pass = { claims: [{ kind: "card-high", subject: ["a"], claim: "x", bySeed: ["holds", "holds"], status: "finding" }, { kind: "card-low", subject: ["b"], claim: "y", bySeed: ["holds", "absent"], status: "did not repeat" }] };
    const s = strategyOf(reports, pass as never);
    expect(s.uses).toEqual([{ card: "a", use: "play", worth: 6.5 }]);
    expect(s.upgrades).toEqual([{ card: "a", per: 1.5 }]);
    expect(s.claims).toEqual([{ kind: "card-high", subject: ["a"], claim: "x", rule: "take a when it is offered" }]);
    const read = parseStrategy(JSON.parse(JSON.stringify(s)));
    expect(read.faults).toEqual([]);
    expect(read.held).toEqual({ uses: [{ card: "a", use: "play" }], upgrades: ["a"] });
  });
});
