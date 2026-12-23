import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Action, ActionCardDef, Game, Observation, Op } from "@yard/core";
import { actionKey, cardId, indexById, newRun, observe, relicId, seed } from "@yard/core";
import { game as asPlayed } from "../../../games/mothlight/content/index.ts";
import { botOptions, condShare, dot, effectFeatures, loadTable, makeBot, parseFlags, publicModel, runChoice, runFeatures, runPolicyFor, scoreRunActions } from "../src/index.ts";
import { ratesIn, relicFeatures } from "../src/policy.ts";
import { PRIOR_RATES } from "../src/run-policy.ts";
import { testDir } from "../../tmp/src/test.ts";

/** The game as it was before its module said what a deck is worth: this reading is for games whose modules do not. */
const { deckWorth: _deck, relicInDeck: _relic, ...defining } = asPlayed.rules.mechanics.defining;
const mothlight: Game = { ...asPlayed, rules: { ...asPlayed.rules, mechanics: { ...asPlayed.rules.mechanics, defining } } };

const draw = (n: number): Op => ({ op: "draw", n });
const energy: Op = { op: "gainEnergy", n: 1 };
const block = (amount: number): Op => ({ op: "block", amount });
function card(id: string, cost: number, ...effect: Op[]): ActionCardDef {
  const base = { cost, effect, keywords: [] };
  return { id: cardId(id), name: "Same name", type: "skill", rarity: "common", symbols: [], archetype: "neutral", base, upgraded: base };
}
const plain = card("plain", 1, block(6));
const cycle = card("cycle", 0, draw(1));
const dig = card("dig", 0, draw(3));
const fuel = card("fuel", 0, energy);
const engine = card("engine", 0, draw(3), energy);
const payoff = (count: "energy" | "playedThisTurn" | "exhausted") =>
  card(count.toLowerCase(), 1, { op: "block", amount: { base: 1, per: 4, of: { count } } });
const state = newRun(mothlight, { seed: seed(1), difficulty: "regular" });
const start = observe(mothlight, state);
const legal = (action: Action) => ({ action, key: actionKey(action) });

function offer(deck: ActionCardDef[], ...options: ActionCardDef[]) {
  const game: Game = { ...mothlight, content: { ...mothlight.content, name: "renamed", cards: { ...mothlight.content.cards, ...indexById([...deck, ...options]) } } };
  const obs: Observation = {
    ...start,
    run: { ...start.run, day: 6, deck: start.run.deck.map((view, index) => ({ ...view, card: deck[index % deck.length]!.id })) },
    screen: { view: "reward", choice: { choice: "card", take: null, options: options.map(item => ({ ...start.run.deck[0]!, card: item.id })) } },
    legal: [...options.map(item => legal({ t: "takeCard", card: item.id })), legal({ t: "skipCard" })],
  };
  return { game, obs };
}

function score(option: ActionCardDef, ...deck: ActionCardDef[]) {
  const { game, obs } = offer(deck, option);
  return scoreRunActions(game, obs)[0]!.score;
}

describe("strategic run decisions", () => {
  it("sees the extra option in a draw-two refund even with a playable hand", () => {
    const refund = card("refund", 1, draw(2), energy);
    const replacement = card("replacement", 1, draw(1), energy);
    expect(score(refund, plain)).toBeGreaterThan(score(replacement, plain));
    expect(score(refund, plain)).toBeGreaterThan(score(card("guard", 1, block(6)), plain));
    expect(score(refund, plain, payoff("playedThisTurn"))).toBeGreaterThan(score(refund, plain));
  });

  it("takes free net draw and energy over raw output even late, without double counting the replacement draw", () => {
    const { game, obs } = offer([plain], card("large", 1, block(16)), engine, dig, cycle);
    const options = botOptions({ bot: "t2" });
    expect(runChoice(game, obs, options.run)[0]!.legal.action).toEqual({ t: "takeCard", card: engine.id });
    const pick = (...flags: string[]) => makeBot(game, parseFlags(["--bot", "t2", ...flags]).spec).decide(obs, publicModel(game, state)).key;
    expect(pick()).toBe(obs.legal[1]!.key);
    expect(pick("--run", "draw=0")).toBe(obs.legal[0]!.key);
    // A table the player names is played by its own prices: this one pays for neither draw nor energy.
    const prior = loadTable("prior");
    const flat = join(testDir("yard-deck-policy-"), "flat.json");
    writeFileSync(flat, JSON.stringify({ ...prior, weights: { ...prior.weights, draw: 0, energy: 0 } }));
    expect(pick("--policy", flat)).toBe(obs.legal[0]!.key);
    expect(score(cycle, plain)).toBeCloseTo(0);
    expect(score(dig, plain)).toBeGreaterThan(score(cycle, plain));
    expect(score(plain, card("better", 1, block(14)))).toBeLessThan(0);
  });

  it("values draw with better options or more energy, and energy with more draw", () => {
    expect(score(dig, card("strong", 1, block(12)))).toBeGreaterThan(score(dig, plain));
    expect(score(dig, plain, fuel)).toBeGreaterThan(score(dig, plain));
    expect(score(fuel, plain, card("more", 1, draw(2)))).toBeGreaterThan(score(fuel, plain));
  });

  it("prices count payoffs and the cards that enable them", () => {
    const burn = { ...cycle, base: { ...cycle.base, keywords: ["exhaust"] as const } };
    expect(score(payoff("exhausted"), burn)).toBeGreaterThan(score(payoff("exhausted"), cycle));
    expect(score(payoff("playedThisTurn"), plain, cycle)).toBeGreaterThan(score(payoff("playedThisTurn"), plain));
    expect(score(cycle, payoff("playedThisTurn"))).toBeGreaterThan(score(cycle, plain));
    expect(score(fuel, payoff("energy"))).toBeGreaterThan(score(fuel, plain));
  });

  it("projects Block made earlier in the same card into a follow-up hit", () => {
    const combo: Op[] = [block(8), { op: "damage", amount: { base: 0, per: 1, of: { count: "block" } }, times: 1, target: { sel: "chosen" } }];
    const x: Record<string, number> = {};
    effectFeatures(combo, 1, PRIOR_RATES, x);
    expect(x["block"]).toBe(8);
    expect(x["dmg"]).toBeGreaterThan(8);
  });

  it("prices every hit of a multi-hit card with projected Grit", () => {
    const x: Record<string, number> = {};
    effectFeatures([{ op: "damage", amount: 3, times: 3, target: { sel: "chosen" } }], 1,
      { ...PRIOR_RATES, counts: { ...PRIOR_RATES.counts, "statusStacks.grit.player": 2 } }, x);
    expect(x["dmg"]).toBe(15);
  });

  it("keeps exact setups valuable and distinguishes player Grit stacks", () => {
    expect(condShare({ cond: "compare", of: { count: "energy" }, exactly: 1 }, PRIOR_RATES)).toBeGreaterThan(0.5);
    expect(condShare({ cond: "compare", of: { count: "energy" }, exactly: 0 }, PRIOR_RATES)).toBeGreaterThan(0.2);
    const rates = { ...PRIOR_RATES, counts: { ...PRIOR_RATES.counts, "statusStacks.grit.player": 3 } };
    expect(rates.counts["statusStacks.grit.player"]).toBe(3);
  });

  it("leaves other games and explicitly supplied tables on their fitted scores", () => {
    const { game, obs } = offer([plain], engine, dig);
    const other = { ...game, content: { ...game.content, cards: indexById([plain, engine, dig]) } };
    const { weights, rates } = runPolicyFor(other);
    const fitted = runFeatures(other, obs).map(row => dot(weights, row.x));
    expect(scoreRunActions(other, obs).map(row => row.score)).toEqual(fitted);
    expect(scoreRunActions(game, obs, { weights, rates }).map(row => row.score)).toEqual(fitted);
  });
});

describe("a module that says what a deck is worth", () => {
  // The deck's worth in points a card: a plain card is worth 1, and 3 more beside its partner.
  const worth = (names: readonly string[]): number => names.length + (names.includes("plain") && names.includes("cycle") ? 3 : 0);
  const priced: Game = {
    ...mothlight,
    rules: { ...mothlight.rules, mechanics: { ...mothlight.rules.mechanics, defining: {
      ...defining,
      deckWorth: (_game, deck) => worth(deck.map((c) => c.card)),
      relicInDeck: (_game, relic, deck) => (relic === "moth_storm" && deck.some((c) => c.card === plain.id) ? 5 : 1),
    } } },
  };
  const offered = (deck: ActionCardDef[], ...options: ActionCardDef[]) => {
    const { game, obs } = offer(deck, ...options);
    return { obs, game: { ...priced, content: game.content } };
  };

  it("has a card taken by what the deck it joins makes of it, not by its face", () => {
    const big = card("big", 1, block(40));
    const alone = offered([dig], big, cycle);
    expect(scoreRunActions(alone.game, alone.obs)[0]!.score).toBe(scoreRunActions(alone.game, alone.obs)[1]!.score);
    const beside = offered([plain], big, cycle);
    expect(scoreRunActions(beside.game, beside.obs)[1]!.score).toBeGreaterThan(scoreRunActions(beside.game, beside.obs)[0]!.score);
  });

  it("has a relic taken by what the deck makes of it", () => {
    const pick = (deck: ActionCardDef[]) => {
      const { game, obs } = offered(deck);
      const relic = (id: string) => ({ relic: relicId(id), name: id, rarity: "rare", text: "" }) as never;
      const at: Observation = { ...obs, screen: { view: "reward", choice: { choice: "relic", take: null, options: [relic("moth_jar"), relic("moth_storm")] } } as never, legal: ["moth_jar", "moth_storm"].map((id) => legal({ t: "takeRelic", relic: relicId(id) })) };
      return scoreRunActions(game, at).map((s) => s.score);
    };
    const [jar, storm] = pick([plain]);
    expect(storm).toBeGreaterThan(jar!);
    const [same, other] = pick([dig]);
    expect(other).toBe(same);
  });

  it("has a relic read in the deck where that is all the module says, and the cards by their faces still", () => {
    const { deckWorth: _all, ...relics } = priced.rules.mechanics.defining!;
    const { game, obs } = offered([plain], dig);
    const only: Game = { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: relics } } };
    const bare: Game = { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining } } };
    const p = { rates: PRIOR_RATES };
    const storm = (g: Game, deck: ActionCardDef[]) => relicFeatures(g.content.relics[relicId("moth_storm")]!, 10, ratesIn(g, p, deck.map((c) => ({ card: c.id, upgraded: false })), []), 0, g);
    expect(storm(only, [plain])["misc"]!).toBeCloseTo(5 * storm(only, [dig])["misc"]!);
    expect(scoreRunActions(only, obs).map((s) => s.score)).toEqual(scoreRunActions(bare, obs).map((s) => s.score));
  });
});
