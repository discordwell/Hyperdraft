// The run policy (blind spot 4, 2026-12-03). The scorer it replaced priced
// every relic the same, studied whenever a card could be upgraded, went to the
// Fence only above a fixed 150 gold and refused an elite under 91.4% HP by a
// fixed line. Each test here shows a decision the policy now makes from what
// the content's data says a thing does, and the refit (src/fit.ts) that sets
// its weights from lookahead labels.

import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { actionKey, newRun, observe, seed, step } from "@yard/core";
import type { Action, Game, GameState, LegalAction, Observation, RelicId } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { FitLabel, RunPolicy } from "../src/index.ts";
import {
  BOT_DEFAULTS, FightLog, PRIOR_WEIGHTS, RUN_POLICY, SearchBot, applyOverrides, botOptions, decisionsOf, fitWeights, makeBot, newStats, parseFlags,
  playMeasuredRun, publicModel, rollout, runChoice, runFeatures, scoreRunActions, seedsOf, splitFlags,
} from "../src/index.ts";

/** Plays greedy (G1) from a dev seed and returns every state on which `want` holds. */
function statesWhere(s: number, want: (obs: Observation) => boolean, game: Game = noir): GameState[] {
  const bot = new SearchBot(game, BOT_DEFAULTS, true);
  let state: GameState = newRun(game, { seed: seed(s), difficulty: "regular" });
  const out: GameState[] = [];
  for (let i = 0; i < 20_000 && state.screen.screen !== "over"; i++) {
    const obs = observe(game, state);
    if (want(obs)) out.push(state);
    const d = bot.decide(obs, publicModel(game, state));
    const r = step(game, state, obs.legal.find((l) => l.key === d.key)!.action, { events: false });
    if (!r.ok) throw new Error("rejected");
    state = r.state;
  }
  return out;
}

const SEED = seedsOf("dev", 1, 4000)[0]!;
const offDutyBoard = (obs: Observation) => obs.screen.view === "board" && obs.screen.offDutyLeft > 0 && obs.screen.mustFollow === null;
const board = statesWhere(SEED, offDutyBoard)[0]!;
const boardObs = observe(noir, board);

function scoreOf(game: Game, obs: Observation, a: Action, p: RunPolicy = RUN_POLICY): number {
  const key = actionKey(a);
  const s = scoreRunActions(game, obs, p).find((x) => x.legal.key === key);
  if (s === undefined) throw new Error(`${key} is not scored`);
  return s.score;
}

/** The board as it would be with other HP, gold or deck (the observation only; the policy reads nothing else). */
function withRun(obs: Observation, run: Partial<Observation["run"]>): Observation {
  return { ...obs, run: { ...obs.run, ...run } };
}

const relicBuy = (relic: string): LegalAction => {
  const action: Action = { t: "buyRelic", relic: relic as RelicId };
  return { key: actionKey(action), action };
};

/** A Fence screen showing exactly these relics at one price. */
function fenceWith(relics: readonly string[], game: Game): Observation {
  const view = { view: "fence" as const, cards: [], relics: relics.map((r) => ({ relic: r as RelicId, name: r, text: "", price: 150, sold: false })), removalPrice: 75, removalUsed: false };
  const leave: Action = { t: "leaveFence" };
  return { ...withRun(observe(game, board), { gold: 500 }), screen: view, legal: [...relics.map(relicBuy), { key: actionKey(leave), action: leave }] };
}

describe("the run policy reads what things do", () => {
  it("buys a relic by what it does: never one that does nothing over Umbrella, and a stronger Umbrella over the real one", () => {
    const dead = applyOverrides(noir, { tuning: [], content: [{ path: ["relics", "pawn_ticket", "passives"], value: { triggers: [], statics: [] } }] });
    for (const order of [["umbrella", "pawn_ticket"], ["pawn_ticket", "umbrella"]]) {
      const pick = runChoice(dead, fenceWith(order, dead))[0]!.legal.action;
      expect(pick, order.join(" then ")).toEqual({ t: "buyRelic", relic: "umbrella" });
    }
    const strong = applyOverrides(noir, { tuning: [], content: [{ path: ["relics", "umbrella", "passives", "triggers", "0", "effect", "0", "amount"], value: 16 }] });
    const buy = { t: "buyRelic", relic: "umbrella" } as Action;
    expect(scoreOf(strong, fenceWith(["umbrella"], strong), buy)).toBeGreaterThan(scoreOf(noir, fenceWith(["umbrella"], noir), buy));
  });

  it("prices a card from what it does, so a card nobody fitted on gets a score: a Jab that hits three times as hard is taken over Haymaker", () => {
    const reward = statesWhere(SEED, (o) => o.screen.view === "reward" && o.screen.choice.choice === "card")[0]!;
    const obs = observe(noir, reward);
    const offer = (cards: readonly string[]): Observation => ({
      ...obs,
      screen: { view: "reward", choice: { choice: "card", options: cards.map((c) => ({ card: c as never, name: c, type: "attack", cost: 1, symbols: [], upgraded: false, text: "" })) } },
      legal: cards.map((c) => ({ t: "takeCard", card: c }) as Action).map((action) => ({ key: actionKey(action), action })),
    });
    const hard = applyOverrides(noir, { tuning: [], content: [{ path: ["cards", "jab", "base", "effect", "0", "amount"], value: 18 }] });
    expect(runChoice(noir, offer(["jab", "haymaker"]))[0]!.legal.action).toEqual({ t: "takeCard", card: "haymaker" });
    expect(runChoice(hard, offer(["jab", "haymaker"]))[0]!.legal.action).toEqual({ t: "takeCard", card: "jab" });
  });

  it("values Study by the upgrades it would make: less once most of the deck is upgraded, never when nothing can be", () => {
    const study: Action = { t: "offDuty", what: "study" };
    const fresh = scoreOf(noir, boardObs, study);
    const deck = boardObs.run.deck;
    const mostly = withRun(boardObs, { deck: deck.map((c, i) => ({ ...c, upgraded: i > 0 })) });
    const all = withRun(boardObs, { deck: deck.map((c) => ({ ...c, upgraded: true })) });
    expect(scoreOf(noir, mostly, study)).toBeLessThan(fresh);
    expect(runChoice(noir, all)[0]!.legal.action).not.toEqual(study);
  });

  it("values the Fence by what the gold buys, with no gold line: with nothing worth buying it is the bare day, and it grows with gold when buying pays", () => {
    const fence: Action = { t: "offDuty", what: "fence" };
    // A table under which every card is worth buying for what it does (damage), so more gold buys more of the shelf's best.
    const buying: RunPolicy = { weights: { ...PRIOR_WEIGHTS, dmg: 2, buyCard: 0, price: -1, fence: 0 }, rates: RUN_POLICY.rates };
    const at = (gold: number, p: RunPolicy) => scoreOf(noir, withRun(boardObs, { gold }), fence, p);
    expect(at(0, buying)).toBe(0);
    expect(at(60, buying)).toBeGreaterThan(0);
    expect(at(160, buying)).toBeGreaterThan(at(60, buying));
    // A table under which nothing is worth buying: the Fence is worth only its own term at any gold.
    const never: RunPolicy = { weights: { ...PRIOR_WEIGHTS, buyCard: -1000, buyRelic: -1000, removeCard: -1000, fence: 0 }, rates: RUN_POLICY.rates };
    expect(at(1000, never)).toBe(0);
  });

  it("has no fixed HP line for an elite: an elite lead's score moves by the same amount for each HP", () => {
    const elite = boardObs.screen.view === "board" ? boardObs.screen.leads.find((l) => l.redPencil) : undefined;
    const obs: Observation =
      elite !== undefined || boardObs.screen.view !== "board"
        ? boardObs
        : { ...boardObs, screen: { ...boardObs.screen, leads: boardObs.screen.leads.map((l, i) => (i === 0 ? { ...l, redPencil: true } : l)) } };
    const lead = obs.screen.view === "board" ? obs.screen.leads.find((l) => l.redPencil)! : null;
    const follow = obs.legal.find((l) => l.action.t === "follow" && l.action.lead === lead!.lead)!.action;
    const steps: number[] = [];
    for (let hp = 70; hp > 30; hp--) steps.push(scoreOf(noir, withRun(obs, { hp }), follow) - scoreOf(noir, withRun(obs, { hp: hp - 1 }), follow));
    for (const s of steps) expect(s).toBeCloseTo(steps[0]!, 9);
  });
});

describe("sim:fit", () => {
  it("fits to its labels: where the labels say only Block matters, the fitted policy takes the option with the most Block", () => {
    // Five runs: today's T2 dies in Big Sal's office on two of the first three (it will not fill Talk terms, which calls
    // Sal; encounter v2 B1, 2026-12-04), so three gave 10 card rewards, too few to fit on, and four 17.
    const rewards = [...seedsOf("dev", 5, 4100)].flatMap((s) => statesWhere(s, (o) => o.screen.view === "reward" && o.screen.choice.choice === "card"));
    const labels: FitLabel[] = rewards.map((state, i) => {
      const obs = observe(noir, state);
      const block = new Map(runFeatures(noir, obs).map(({ key, x }) => [key, x["block"] ?? 0]));
      // The truth: a card's value is its Block less 6, a skip 0; two samples with noise either way.
      return { seed: i, act: 1, day: obs.run.day, kind: "card", obs, options: obs.legal.map((l) => {
        const v = l.action.t === "skipCard" ? 0 : block.get(l.key)! - 6;
        return { key: l.key, values: [v + 1, v - 1], deaths: 0 };
      }) };
    });
    expect(labels.length).toBeGreaterThan(15);
    const fit = fitWeights(noir, labels, RUN_POLICY, PRIOR_WEIGHTS, (s) => s % 5 === 0, { lambdas: [0.01], passes: 1, minPresent: 0 });
    const fitted: RunPolicy = { weights: fit.weights, rates: RUN_POLICY.rates };
    let right = 0;
    for (const l of labels) {
      const best = l.options.reduce((a, b) => (b.values[0]! > a.values[0]! ? b : a)).key;
      if (runChoice(noir, l.obs, fitted)[0]!.legal.key === best) right++;
    }
    expect(right / labels.length).toBeGreaterThan(0.9);
    // And the fit says how well it predicts the decisions it held out.
    expect(fit.heldOut["all"]!.fitted.lost).toBeLessThan(fit.heldOut["all"]!.start.lost);
  });

  it("counts what an act leaves: with carry, an option whose act ended holding a relic outranks one with the same act damage and none", () => {
    // Act 1 is the run's last act, so a policy fitted to act damage alone left both elites to go cold (they cost HP and pay in relics).
    const deck = boardObs.run.deck.map((c) => [c.card, c.upgraded] as const);
    const ends = (relics: string[]) => [0, 1].map(() => ({ deck, relics, gold: 0 }));
    const [a, b] = boardObs.legal;
    const label: FitLabel = {
      seed: 1, act: 1, day: boardObs.run.day, kind: "board", obs: boardObs,
      options: [{ key: a!.key, values: [-5, -5], deaths: 0, ends: ends([]) }, { key: b!.key, values: [-5, -5], deaths: 0, ends: ends(["matchbook"]) }],
    };
    const [carried] = decisionsOf(noir, [label], RUN_POLICY, 1);
    expect(carried!.rows[1]!.y).toBeGreaterThan(carried!.rows[0]!.y);
    const [plain] = decisionsOf(noir, [label], RUN_POLICY, 0);
    expect(plain!.rows[1]!.y).toBe(plain!.rows[0]!.y);
  });

  it("scores a rollout by the fight log's act damage: HP lost over the act's fights, a death counting the HP going in", () => {
    const game = noir;
    const s = seedsOf("dev", 1, 4200)[0]!;
    const spec = parseFlags(splitFlags("--bot greedy")).spec;
    const start = newRun(game, { seed: seed(s), difficulty: "regular" });
    const bot = makeBot(game, spec);
    const first = observe(game, start);
    const firstKey = bot.decide(first, publicModel(game, start)).key;
    const r = rollout(game, start, first.legal.find((l) => l.key === firstKey)!.action, makeBot(game, spec));
    const log = new FightLog(game);
    log.begin();
    const row = log.finish(playMeasuredRun(game, s, makeBot(game, spec), newStats(), { difficulty: "regular", cap: 20_000, tier0: "off", onStep: log.onStep }));
    expect(r.lost).toBe(row.fights.reduce((a, f) => a + Math.max(0, f.hpStart - f.hpEnd), 0));
    expect(r.died).toBe(row.result === "lost");
    // And it keeps the build the act left, for the fit's carry.
    expect(r.end === null).toBe(r.died);
  }, 30_000);

  it("plays by a table given with --policy", () => {
    const dir = mkdtempSync(join(tmpdir(), "policy-"));
    const path = join(dir, "never-takes.json");
    writeFileSync(path, JSON.stringify({ version: 1, about: {}, weights: { ...RUN_POLICY.weights, take: -1000 }, rates: RUN_POLICY.rates }));
    const spec = parseFlags(["--bot", "greedy", "--policy", path]).spec;
    expect(botOptions(spec).run.weights["take"]).toBe(-1000);
    // A name reads a table in policy/: the prior table the newcomer plays by.
    expect(botOptions(parseFlags(["--policy", "prior"]).spec).run.weights).toEqual(PRIOR_WEIGHTS);
    let takes = 0;
    playMeasuredRun(noir, seedsOf("dev", 1, 4300)[0]!, makeBot(noir, spec), newStats(), {
      difficulty: "regular", cap: 20_000, tier0: "off", onStep: (st) => void (takes += st.action.t === "takeCard" ? 1 : 0),
    });
    expect(takes).toBe(0);
  }, 30_000);
});
