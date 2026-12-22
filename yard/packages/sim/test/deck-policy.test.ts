import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Action, ActionCardDef, Game, Observation, Op } from "@yard/core";
import { actionKey, cardId, indexById, newRun, observe, seed } from "@yard/core";
import { game as mothlight } from "../../../games/mothlight/content/index.ts";
import { botOptions, dot, loadTable, makeBot, parseFlags, publicModel, runChoice, runFeatures, runPolicyFor, scoreRunActions } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";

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

  it("leaves other games and explicitly supplied tables on their fitted scores", () => {
    const { game, obs } = offer([plain], engine, dig);
    const other = { ...game, content: { ...game.content, cards: indexById([plain, engine, dig]) } };
    const { weights, rates } = runPolicyFor(other);
    const fitted = runFeatures(other, obs).map(row => dot(weights, row.x));
    expect(scoreRunActions(other, obs).map(row => row.score)).toEqual(fitted);
    expect(scoreRunActions(game, obs, { weights, rates }).map(row => row.score)).toEqual(fitted);
  });
});
