// The strength measure at the tiers a run reaches (src/tiers.ts; ask T5-strength-tier), played on the scaffold: a pool
// card ordinary as found and far stronger a tier up (its upgraded face hits for ten times as much), against foes at eight
// times their health, reads in the middle of the pack at the starter's tier and carries the starter raised to the next
// tier, where every card stands at it.

import { describe, expect, it } from "vitest";
import type { ActionCardDef, Game } from "@yard/core";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import type { Gauntlet, Pilot } from "../src/index.ts";
import { Lab, Pool, buildKey, judgeTiers, knownGame, measureTiers, raised, startOf } from "../src/index.ts";

const HEAVY = "scaffold_heavy";
const heavy = scaffold.content.cards[HEAVY as keyof typeof scaffold.content.cards] as ActionCardDef;
// The scaffold's foes at eight times their health, so a fight is not won at full health by any deck.
const enemies = Object.fromEntries(Object.entries(scaffold.content.enemies).map(([id, e]) => [id, { ...e, hp: e.hp * 8 }]));
const game: Game = { ...scaffold, content: { ...scaffold.content, enemies: enemies as Game["content"]["enemies"], cards: { ...scaffold.content.cards, [HEAVY]: { ...heavy, upgraded: { ...heavy.upgraded, effect: [{ op: "damage", amount: 160, times: 1, target: { sel: "chosen" } }] } } } as Game["content"]["cards"] } };
const REF = { module: "tiers-test", export: "game" };
knownGame(REF, game);
const PILOT: Pilot = { bot: { bot: "t2" }, rules: [] };
const LINE = { times: 2, bound: 1.5, share: 0.05, group: 2, work: 0.25 };

describe("the strength measure at the tiers a run reaches", () => {
  // Regression (HT-B, 2026-12-11): the lab keyed a deck by its cards and upgrades alone, so a deck raised to a tier read
  // the cached fights of the same deck as found.
  // Bug 2026-12-11: a deck raised a tier read the kept fights of the same deck as found.
  it("keys a deck raised to a tier apart from the same deck as found", () => {
    expect(buildKey({ deck: [["a", false, 2]], relics: [] })).not.toBe(buildKey({ deck: [["a", false]], relics: [] }));
    expect(buildKey({ deck: [["a", true]], relics: [] })).toBe("a+ | ");
  });

  it("raises the starter's cards to the tier and never its junk", () => {
    const s = startOf(game, "hard").build;
    const r = raised(game, s, 1);
    for (const [c, , t] of r.deck) expect(t).toBe(c === game.content.hardJunk ? undefined : 1);
  });

  // Promise: a card ordinary as found and far stronger a tier up is told as such at its tier (2026-12-11).
  it("finds a card ordinary as found and far stronger a tier up", async () => {
    const start = startOf(game, "hard");
    const cases = Object.keys(game.content.cases);
    const g: Gauntlet = { fights: cases.map((c) => ({ case: c, difficulty: "hard", hp: start.hp })), shuffles: 4, seedBase: 5000, death: 28 };
    const lab = new Lab(new Pool(0), REF, g, PILOT);
    const cards = ["scaffold_strike", "scaffold_guard", "scaffold_look", HEAVY, "scaffold_brace"].map((c) => ({ card: c, name: c, kind: "attack", rarity: "common" }));
    const tiers = await measureTiers({ game, lab, gauntlet: g, starter: { deck: start.build.deck, relics: [] }, dead: game.content.hardJunk, cards, tiers: [0, 1], log: () => {} });
    const m = { tool: "discover:strength-tiers" as const, game: "t", contentHash: "", engineHash: "", difficulty: "hard" as const, starterTier: 0, topTier: 1, from: { from: "top" as const, runs: 0, act: 2 }, hp: start.hp, fights: g.fights.length * g.shuffles, tiers, spent: { fights: 0, threadHours: 0 } };
    const [at0, at1] = judgeTiers(m, LINE);
    expect(at0!.judged.carries).not.toContain(HEAVY);
    expect(at1!.judged.carries).toContain(HEAVY);
  }, 300_000);
});
