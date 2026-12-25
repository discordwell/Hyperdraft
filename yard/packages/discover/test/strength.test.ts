// Which card is far stronger than the rest, as told: the right one, at the tier it is read at, on fights of its own, and
// credited with what it did.

import { describe, expect, it } from "vitest";
import type { ActionCardDef, EncSim, Game, GameState, Mechanic } from "@yard/core";
import { caseId, loseHp } from "@yard/core";
import { makeBot } from "@yard/sim";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { RUMMAGE, herd, herdGame } from "../../sim/test/contract/herd.ts";
import { Lab, Pool, judgeTiers, knownGame, measureTiers, startOf } from "../src/index.ts";
import type { Gauntlet } from "../src/index.ts";
import { fightSeed } from "../src/lab.ts";
import { rng } from "../src/stats.ts";
import { STRENGTH_SHAPE, creditNamedLoss, judgeStrength, starterWork, strengthSeedBase } from "../src/strength.ts";
import type { CardStrength, StarterWork, StrengthMeasured, Worth } from "../src/strength.ts";
import { walkStep } from "../src/walk-step.ts";

const LINE = { times: 2, bound: 1.5, share: 0.05, group: 2, work: 0.25 };

describe("a card far stronger than the rest", () => {
  const fails = (means: readonly number[]): string[] => {
    const worth = (mean: number, seed: number): Worth => ((d) => ({ fights: Array.from({ length: 100 }, () => mean + 6 * (d() + d() + d() - 1.5)), won: 0, dealt: 0 }))(rng(seed));
    const cards = means.map((m, i): CardStrength => ({ card: `c${i}`, name: `Card ${i}`, kind: "attack", rarity: "common", inStarter: false, starter: worth(m, 10 + i), drafts: worth(m, 100 + i) }));
    const m: StrengthMeasured = { tool: "discover:strength", game: "g", contentHash: "", engineHash: "", difficulty: "hard", pilot: "t2", shape: STRENGTH_SHAPE, seed: 1, cases: [], hp: 70, starter: [], pool: [], drafts: [], cards, work: { fights: 0, dealt: [], effort: [], cards: [] }, spent: { fights: 0, threadHours: 0 } };
    return [...new Set(judgeStrength(m, LINE).fails.map((f) => f.card))];
  };

  // Promise: a card far stronger than the rest is told as such, and a pool of equals names none (2026-12-10).
  it("is named, and none is among equals", () => {
    expect(fails([24, 8, 6, 3, 2, 1, 0, -1, -2])).toEqual(["c0"]);
    expect(fails([3, 0.5, 0, 0, -0.5, -1])).toEqual([]);
  });

  // BRIEF 5.28 (2026-12-10): "just much more powerful than the other abilities", a starter's card included.
  it("is named where it does most of the starter's work for its share of the effort, dealt or taken as a reward", () => {
    const work = (dealt: Readonly<Record<string, number>>): StarterWork => ({ fights: 20, dealt: Array(20).fill(dealt), effort: Array(20).fill(Object.fromEntries(Object.keys(dealt).map((c) => [c, 5]))), cards: Object.keys(dealt).map((c) => ({ card: c, name: c, copies: 1 })) });
    const told = (starter: StarterWork, reward: StarterWork): string[] => judgeStrength({ hp: 70, seed: 1, cards: [], work: starter, rewardWork: [{ card: "drive", work: reward }] } as unknown as StrengthMeasured, LINE).workFails.map((c) => c.card);
    const even = { strike: 10, chisel: 9, pick: 11 };
    expect(told(work({ ...even, pick: 60 }), work({ ...even, drive: 60 }))).toEqual(["pick", "drive"]);
    expect(told(work(even), work({ ...even, drive: 10 }))).toEqual([]);
  });

  // Bug 2026-12-11: a deck raised a tier read the kept fights of the same deck as found, so nothing was strong at its tier alone.
  it("is named at the tier where it is, and not at the one where it is not", async () => {
    const HEAVY = "scaffold_heavy";
    const heavy = scaffold.content.cards[HEAVY as never] as ActionCardDef;
    const enemies = Object.fromEntries(Object.entries(scaffold.content.enemies).map(([id, e]) => [id, { ...e, hp: e.hp * 5 }]));
    const game = { ...scaffold, content: { ...scaffold.content, enemies, cards: { ...scaffold.content.cards, [HEAVY]: { ...heavy, upgraded: { ...heavy.upgraded, cost: 1, effect: [{ op: "damage", amount: 100, times: 1, target: { sel: "chosen" } }] } } } } } as Game;
    const ref = { module: "test:tiers", export: "game" };
    knownGame(ref, game);
    const start = startOf(game, "hard");
    const gauntlet: Gauntlet = { fights: Object.keys(game.content.cases).map((c) => ({ case: c, difficulty: "hard", hp: start.hp })), shuffles: 4, seedBase: 5000, death: 28 };
    const cards = ["strike", "guard", "look", "heavy"].map((c) => ({ card: `scaffold_${c}`, name: c, kind: "attack", rarity: "common" }));
    const tiers = await measureTiers({ game, lab: new Lab(new Pool(0), ref, gauntlet, { bot: { bot: "greedy" }, rules: [] }), gauntlet, starter: { deck: start.build.deck, relics: [] }, dead: game.content.hardJunk, cards, tiers: [0, 1], log: () => {} });
    const read = judgeTiers({ tool: "discover:strength-tiers", game: "g", contentHash: "", engineHash: "", difficulty: "hard", starterTier: 0, topTier: 1, from: { from: "top", runs: 0, act: 2 }, hp: start.hp, fights: gauntlet.fights.length * gauntlet.shuffles, tiers, spent: { fights: 0, threadHours: 0 } }, LINE);
    expect(read.map((t) => t.judged.carries.includes(HEAVY))).toEqual([false, true]);
  }, 60_000);
});

describe("a second reading", () => {
  // Bug 2026-12-10: it played 69 of the first one's 99 fights over again.
  it("plays none of the first one's fights", () => {
    for (const cases of [1, 3, 20]) {
      const shuffles = Math.floor(100 / cases);
      const seedsOf = (reading: number): number[] => {
        const g: Gauntlet = { fights: Array.from({ length: cases }, (_, i) => ({ case: `c${i}`, difficulty: "hard", hp: 60 })), shuffles, seedBase: strengthSeedBase(reading, shuffles), death: 24 };
        return g.fights.flatMap((_, i) => Array.from({ length: shuffles }, (_, k) => fightSeed(g, i, k)));
      };
      const all = [1, 2, 3, 4].flatMap(seedsOf);
      expect(new Set(all).size, `${cases} fights`).toBe(all.length);
    }
  });
});

describe("what a card did", () => {
  // Bug 2026-12-11: health lost to a card through a game's own rules was told as no card's.
  it("is the card's where the game's own rules take the health", () => {
    const PROD = "scaffold_prod";
    const face = { cost: 0, keywords: [], effect: [{ op: "mech", id: "herd", ev: "prod", n: 5, target: { sel: "chosen" } }] };
    const card = { id: PROD, name: "Prod", rarity: "common", archetype: "neutral", type: "skill", symbols: [], base: face, upgraded: face };
    const defining: Mechanic = { ...herd, cardOp: { text: (_, n) => `it loses ${n}`, apply: (es: EncSim, _s, _ev, n, at) => void (at.target !== null && loseHp(es, { unit: "enemy", uid: at.target }, n, { src: "card", card: at.card, attack: false })) } };
    const g = herdGame as unknown as Game;
    const game = { ...g, content: { ...g.content, cards: { ...g.content.cards, [PROD]: card } }, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, defining } } } as unknown as Game;
    const work = starterWork({ game, bot: makeBot(game, { bot: "t2" }), starter: { deck: [PROD, PROD, PROD, PROD, RUMMAGE, PROD].map((c) => [c, false] as const), relics: [] }, gauntlet: { fights: [{ case: caseId("scaffold_first"), difficulty: "regular", hp: 60 }], shuffles: 2, seedBase: 4_100_000, death: 24 }, credit: walkStep as never });
    const by = (name: string): number => work.dealt.reduce((a, d) => a + (d[name] ?? 0), 0);
    expect(by("Prod")).toBeGreaterThan(0);
    expect(by("Bleeding")).toBe(0);
  });

  // Bug 2026-12-14: all the damage of a game that lands at the turn's end was told as no card's.
  it("is each card's share where the damage of several lands at once", () => {
    const before = { run: { deck: { 1: { card: "scaffold_strike" }, 2: { card: "scaffold_guard" } } } } as unknown as GameState;
    const landed = { e: "mech", by: "line", ev: "landed", n: 12, about: { shares: [{ card: 1, share: 3 }, { card: 2, share: 1 }] } };
    const dealt: Record<string, number> = {};
    creditNamedLoss(scaffold, before, [landed, { e: "hp", unit: { unit: "enemy", uid: 1 }, delta: -12, after: 0, cause: "damage" }] as never, (card, n) => void (dealt[card] = (dealt[card] ?? 0) + n));
    expect(dealt).toEqual({ "Scaffold Strike": 9, "Scaffold Guard": 3 });
  });
});
