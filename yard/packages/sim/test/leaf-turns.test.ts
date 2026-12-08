// Q4a, the leaf's horizon (DESIGN.md 4.1: "a status is worth its stacks times the hits still to come times the turns
// left"; BRIEF 5.10 and 5.11, the owner: the card spent for Grit "is incredibly powerful (because tossing it can be done
// without spending it and you simply have to draw)"). The tag's leaf priced Grit at 2 a stack, this turn's damage, so
// with energy to spare it played Spit on Your Hands for 5 and never held it to spend for the Grit. Each test shows the
// expert one position, through observe and step as a run plays it, and the fight test plays the fight out from both
// choices, the rest of it by the new leaf, so the two differ only by what turn 1 did.

import { describe, expect, it } from "vitest";
import type { Action, EnemyDef, Game, GameState } from "@yard/core";
import { legalAction, observe, seed, statusTableOf, step } from "@yard/core";
import { caseOf, edit, enc, gameWith, start } from "../../content-noir/test/verify/helpers.ts";
import type { EvalWeights } from "../src/index.ts";
import { BOT_DEFAULTS, EVAL_WEIGHTS, LEAF_AT_THE_TAG, SearchBot, T2_DEFAULTS, evaluate, nodeKey, outcomeKey, publicModel, simIn, stackTurns, withNumbers } from "../src/index.ts";

/** The state after `action`, which must be taken. */
function after(game: Game, s: GameState, action: Action): GameState {
  const r = step(game, s, action, { events: false });
  if (!r.ok) throw new Error(`rejected ${action.t}`);
  return r.state;
}

const TAG: EvalWeights = withNumbers(EVAL_WEIGHTS, LEAF_AT_THE_TAG);

/** One man to put down, who swings twice a turn: a case whose only step is his Defeat, so the fight is the case. */
function longFight(hp: number, hit: number): Game {
  const swing = { id: "swing", name: "Swing", effect: [{ op: "attack", amount: hit, times: 2 }] };
  const brute = { id: "q4a_brute", name: "Brute", acts: [1], role: "test", hp, pattern: { actions: [swing], opener: [], then: { kind: "cycle", order: ["swing"] }, swaps: [] }, triggers: [] } as unknown as EnemyDef;
  const kase = caseOf("q4a_long_fight", { enemies: [brute.id], steps: [{ key: "put_him_down", goals: [{ goal: "defeat", enemy: brute.id }] }] });
  return gameWith({ enemies: [brute], cases: [kase] });
}

/** The first hand: the Grit card, two Ducks for the swings and two Hangovers, so one energy is left with nothing else to spend it on. */
const HAND = ["spit_on_your_hands", "duck", "duck", "hangover", "hangover"];
/** The rest of the deck: multi-hit attacks, which a stack of Grit adds to on every hit. */
const REST = ["flurry", "sucker_punch", "jab", "rough_up", "flurry", "sucker_punch", "gumshoe", "jab", "duck", "jab"];

const botOf = (game: Game, w: EvalWeights) => new SearchBot(game, { ...BOT_DEFAULTS, t2: { ...T2_DEFAULTS, weights: w } });

/** What the bot does on turn 1 of `s`, as names: a play names its card, the end names what it spends. */
function turnOne(game: Game, s0: GameState, w: EvalWeights): string[] {
  const bot = botOf(game, w);
  const out: string[] = [];
  let s = s0;
  for (let guard = 0; guard < 40 && s.screen.screen === "encounter" && enc(s).turn === 1; guard++) {
    const action: Action = legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!.action;
    out.push(action.t === "play" ? `play ${s.run.deck[action.card]!.card}` : action.t === "endTurn" ? `spend ${action.spend.map((u) => s.run.deck[u]!.card).join("+")}` : action.t);
    s = after(game, s, action);
  }
  return out;
}

/** A shuffle of `xs` keyed by `k`. */
function shuffled<T>(xs: readonly T[], k: number): T[] {
  let x = (k * 2654435761 + 1) >>> 0;
  const next = () => ((x = (Math.imul(x ^ (x >>> 15), 0x2c1b3c6d) + 0x6d2b79f5) >>> 0) / 2 ** 32);
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** The fight from the hand above on order `k` of the rest: turn 1 by `first`, every later turn by the new leaf. */
function fight(game: Game, first: EvalWeights, k: number): { readonly won: boolean; readonly hp: number } {
  const s0 = start(game, { case: "q4a_long_fight", deck: [...HAND, ...shuffled(REST, k)] });
  let s: GameState = { ...s0, run: { ...s0.run, seed: seed(77 + k) } };
  const one = botOf(game, first);
  const later = botOf(game, EVAL_WEIGHTS);
  for (let guard = 0; guard < 3000 && s.screen.screen === "encounter"; guard++) {
    const bot = enc(s).turn === 1 ? one : later;
    s = after(game, s, legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!.action);
  }
  const won = s.run.lastEncounter?.result === "victory";
  return { won, hp: won ? s.run.hp : 0 };
}

describe("a status is worth its stacks over the turns it has left", () => {
  it("counts a lasting status every turn and a ticking one a stack fewer each turn", () => {
    expect(stackTurns(2, "never", 5)).toBe(10);
    expect(stackTurns(3, "sideEnd", 2)).toBe(5);
    expect(stackTurns(3, "afterHurt", 10)).toBe(6);
    expect(stackTurns(0, "never", 5)).toBe(0);
  });
});

describe("the Grit card is spent for Grit when that is plainly right", () => {
  const game = longFight(260, 6);
  const s = start(game, { case: "q4a_long_fight", deck: [...HAND, ...REST] });

  it("on turn 1 of a long fight with an energy to spare, the expert holds Spit on Your Hands and spends it for the Grit", () => {
    const line = turnOne(game, s, EVAL_WEIGHTS);
    expect(line).not.toContain("play spit_on_your_hands");
    expect(line.at(-1)).toContain("spit_on_your_hands");
  });

  it("the tag's leaf, which priced a stack of Grit at 2, played it for its 5 damage", () => {
    const line = turnOne(game, s, TAG);
    expect(line).toContain("play spit_on_your_hands");
  });

  it("holding it for the Grit wins more of the fight: more fights won and more HP left over the same 24 shuffles", () => {
    const n = 24;
    const held = Array.from({ length: n }, (_, k) => fight(game, EVAL_WEIGHTS, k));
    const played = Array.from({ length: n }, (_, k) => fight(game, TAG, k));
    const wins = (xs: readonly { won: boolean }[]) => xs.filter((x) => x.won).length;
    expect(wins(held)).toBeGreaterThan(wins(played));
    const diff = held.map((x, k) => x.hp - played[k]!.hp);
    const mean = diff.reduce((a, b) => a + b, 0) / n;
    const sd = Math.sqrt(diff.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1));
    // The paired interval is above zero (measured at 40 shuffles: +8.9 [6.5, 11.4] HP, 26 against 9 fights won).
    expect(mean - 1.96 * (sd / Math.sqrt(n))).toBeGreaterThan(0);
  });
});

describe("the leaf reads statuses from the game's table, by what they do", () => {
  it("prices a Grit stack on the player by the deck's hits a turn over the fight's turns, far above the tag's flat 2", () => {
    const game = longFight(260, 6);
    const s = start(game, { case: "q4a_long_fight", deck: [...HAND, ...REST] });
    const at = (grit: number, w: EvalWeights) => evaluate(simIn(game, edit(s, (c) => void (enc(c).player.statuses.grit = grit))), w);
    const tagWorth = at(1, TAG) - at(0, TAG);
    expect(tagWorth).toBeCloseTo(2, 6);
    expect(at(1, EVAL_WEIGHTS) - at(0, EVAL_WEIGHTS)).toBeGreaterThan(3 * tagWorth);
  });

  // Wave 4b's plant: the leaf read a status only under its classic id (a game's fifth status, and the four under its
  // own ids, worth nothing), and every test above stayed green, since Four Dollars keeps the classic ids.
  const game = longFight(260, 6);
  const s = start(game, { case: "q4a_long_fight", deck: [...HAND, ...REST] });
  const worth = (g: Game, who: "player" | "enemy", id: string, n: number): number => {
    const set = edit(s, (c) => {
      const e = enc(c);
      const statuses = (who === "player" ? e.player.statuses : e.enemies[0]!.statuses) as unknown as Record<string, number>;
      statuses[id] = n;
    });
    return evaluate(simIn(g, set), EVAL_WEIGHTS) - evaluate(simIn(g, s), EVAL_WEIGHTS);
  };

  it("prices a fifth status of the game's own, a bonus to hits that fades each turn, above nothing and below the lasting one", () => {
    const withRush: Game = { ...game, statuses: [...statusTableOf(game), { id: "rush", behaviour: "hitBonus", ticks: "sideEnd", cap: 9, name: "Rush" }] };
    const rush = worth(withRush, "player", "rush", 3);
    expect(rush).toBeGreaterThan(0);
    expect(rush).toBeLessThan(worth(withRush, "player", "grit", 3));
  });

  it("prices a status under the game's own id as the classic one of the same behaviour, on the player and on an enemy", () => {
    const renamed: Game = { ...game, statuses: statusTableOf(game).map((d) => (d.behaviour === "hitBonus" ? { ...d, id: "might" } : d)) };
    expect(worth(game, "player", "grit", 2)).toBeGreaterThan(0);
    expect(worth(renamed, "player", "might", 2)).toBeCloseTo(worth(game, "player", "grit", 2), 6);
    expect(worth(game, "enemy", "grit", 2)).toBeLessThan(0);
    expect(worth(renamed, "enemy", "might", 2)).toBeCloseTo(worth(game, "enemy", "grit", 2), 6);
  });

  // Wave 4b: the search's keys (model.ts nodeKey, outcomeKey) read the classic four alone, so the search took a state
  // with a game's own status for the same state without it and pruned it as seen.
  it("keys a search state by every status of the table, so two states that differ only in a game's own status are two", () => {
    const withRush: Game = { ...game, statuses: [...statusTableOf(game), { id: "rush", behaviour: "hitBonus", ticks: "sideEnd", cap: 9, name: "Rush" }] };
    for (const who of ["player", "enemy"] as const) {
      const set = edit(s, (c) => {
        const e = enc(c);
        ((who === "player" ? e.player.statuses : e.enemies[0]!.statuses) as unknown as Record<string, number>)["rush"] = 3;
      });
      expect(nodeKey(simIn(withRush, set))).not.toBe(nodeKey(simIn(withRush, s)));
      expect(outcomeKey(simIn(withRush, set))).not.toBe(outcomeKey(simIn(withRush, s)));
    }
  });
});
