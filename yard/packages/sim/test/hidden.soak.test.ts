// A bot never reads the seed or hidden state (bible part 3 section 4: "Bots
// see only what a player sees"). Bots get an Observation and a PublicModel,
// whose samples re-draw every hidden part from public information. Here every
// state gets a twin that differs only in what a player cannot see (another run
// seed, no forced rolls, the unseen pile in another order); the twin must look
// the same (equal observations) and every bot must decide the same on both. The slow tier (loops-game, 2026-12-05):
// each test searches many states twice; a sample's hidden Goon intents are hidden-intents.test.ts.

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { cloneState, enemyDef, legalAction, newRun, observe, relicId, seed, shuffled, step } from "@yard/core";
import { vocabGame } from "../../content-noir/test/verify/vocab-content.ts";
import type { RngKey } from "@yard/core";
import { noir as noirAsWritten } from "@yard/content-noir";
import type { Bot } from "../src/index.ts";
import {
  BOT_DEFAULTS,
  C3_DEFAULTS,
  EncounterSearchBot,
  LOOKAHEAD_DEFAULTS,
  LookaheadBot,
  RandomBot,
  SearchBot,
  encounterState,
  gameFromEnv,
  publicModel,
  rand,
  randomEncounterSetup,
  runKind,
} from "../src/index.ts";

/** The game under YARD_TUNING's tuning (`pnpm game:soak --tuning NAME`), the default without it. */
const noir = gameFromEnv(noirAsWritten);

function twin(state: GameState, k: number): GameState {
  const s = cloneState(state);
  s.run = { ...s.run, seed: seed((state.run.seed ^ (0x9e3779b9 + k)) >>> 0), forced: {} };
  if (s.screen.screen === "encounter") {
    const piles = s.screen.enc.piles;
    const order = shuffled(seed(k + 5), "test/twin" as RngKey, piles.unseen);
    // A short pile can shuffle back into its own order; rotate it then, so the twin always differs.
    piles.unseen = order.every((u, i) => u === piles.unseen[i]) ? [...order.slice(1), ...order.slice(0, 1)] : order;
  }
  return s;
}

const bots = (): Bot[] => [
  new RandomBot(),
  new SearchBot(noir, BOT_DEFAULTS, true),
  new SearchBot(noir),
  new EncounterSearchBot(noir, BOT_DEFAULTS, { ...C3_DEFAULTS(BOT_DEFAULTS.t2), rollouts: 2, width: 2, horizon: 3 }),
];

function sameDecision(bot: Bot, a: GameState, b: GameState): void {
  bot.reset();
  const da = bot.decide(observe(noir, a), publicModel(noir, a));
  bot.reset();
  const db = bot.decide(observe(noir, b), publicModel(noir, b));
  expect(db.key, `${bot.name}`).toBe(da.key);
}

describe("bots read only public information", () => {
  // Stays: the promise that a player goes by what the page shows, 3 December 2026.
  it("decide the same on encounter states that differ only in hidden parts", () => {
    let checked = 0;
    for (let i = 0; i < 40; i++) {
      const r = rand(52_000_000 + i);
      let state = encounterState(noir, randomEncounterSetup(noir, r), 52_000_000 + i);
      // A few greedy-bot moves in, so windows, discards and pending scries show up.
      const g = new SearchBot(noir, BOT_DEFAULTS, true);
      for (let m = r.below(6); m > 0 && state.screen.screen === "encounter"; m--) {
        const d = g.decide(observe(noir, state), publicModel(noir, state));
        const res = step(noir, state, legalAction(noir, state, d.key)!.action, { events: false });
        if (!res.ok) throw new Error("rejected");
        state = res.state;
      }
      if (state.screen.screen !== "encounter") continue;
      const other = twin(state, i);
      if (state.screen.enc.piles.unseen.length > 1) expect(other.screen.screen === "encounter" && other.screen.enc.piles.unseen).not.toEqual(state.screen.enc.piles.unseen);
      expect(JSON.stringify(observe(noir, other))).toBe(JSON.stringify(observe(noir, state)));
      for (const bot of bots()) sameDecision(bot, state, other);
      checked++;
    }
    expect(checked).toBeGreaterThan(20);
  }, 600_000);

  it("decide the same when enemy intents are hidden (V34f) and differ", () => {
    let checked = 0;
    let changed = 0;
    for (let i = 0; i < 60; i++) {
      const r = rand(53_000_000 + i);
      const setup = randomEncounterSetup(vocabGame, r);
      const state = encounterState(vocabGame, { ...setup, relics: [...setup.relics, relicId("x_glasses")] }, 53_000_000 + i);
      if (state.screen.screen !== "encounter" || state.screen.enc.pending !== null) continue;
      const other = twin(state, i);
      if (other.screen.screen !== "encounter") continue;
      for (const e of other.screen.enc.enemies) {
        const actions = enemyDef(vocabGame.content, e.enemy).pattern.actions.map((a) => a.id);
        const alt = actions.find((a) => a !== e.intent?.action);
        if (e.intent !== null && alt !== undefined) {
          e.intent = { ...e.intent, action: alt };
          changed++;
        }
      }
      expect(JSON.stringify(observe(vocabGame, other))).toBe(JSON.stringify(observe(vocabGame, state)));
      for (const bot of [new SearchBot(vocabGame), new SearchBot(vocabGame, BOT_DEFAULTS, true)]) {
        bot.reset();
        const da = bot.decide(observe(vocabGame, state), publicModel(vocabGame, state));
        bot.reset();
        const db = bot.decide(observe(vocabGame, other), publicModel(vocabGame, other));
        expect(db.key, bot.name).toBe(da.key);
      }
      checked++;
    }
    expect(checked).toBeGreaterThan(20);
    expect(changed).toBeGreaterThan(10);
  }, 600_000);

  // Stays: the same promise, of the choices between fights.
  it("P4's lookahead decides the same on twins, on the board, rewards and the Fence", () => {
    // Small numbers keep it quick; the samples, not their count, are what could leak.
    const p = { ...LOOKAHEAD_DEFAULTS, samples: 2, horizon: 0, rollout: { beam: 2, maxNodes: 4, chanceSamples: 0 } };
    const walker = new SearchBot(noir);
    let state: GameState = newRun(noir, { seed: seed(515151), difficulty: "regular" });
    let checked = 0;
    for (let i = 0; i < 600 && state.screen.screen !== "over" && checked < 6; i++) {
      const obs = observe(noir, state);
      if (runKind(obs) !== null && obs.legal.length > 1) {
        const other = twin(state, i);
        expect(JSON.stringify(observe(noir, other))).toBe(JSON.stringify(obs));
        const a = new LookaheadBot(noir, BOT_DEFAULTS, p).decide(obs, publicModel(noir, state));
        const b = new LookaheadBot(noir, BOT_DEFAULTS, p).decide(observe(noir, other), publicModel(noir, other));
        expect(b.key, `decision ${i} on ${state.screen.screen}`).toBe(a.key);
        checked++;
      }
      const d = walker.decide(obs, publicModel(noir, state));
      const res = step(noir, state, legalAction(noir, state, d.key)!.action, { events: false });
      if (!res.ok) throw new Error("rejected");
      state = res.state;
    }
    expect(checked).toBe(6);
  }, 600_000);

  it("decide the same through a whole run when the seed is swapped at every decision", () => {
    const t2 = new SearchBot(noir);
    const shadow = new SearchBot(noir);
    // A whole run, so the board, rewards and the Fence are covered too.
    let state: GameState = newRun(noir, { seed: seed(424242), difficulty: "regular" });
    let decisions = 0;
    for (let i = 0; i < 400 && state.screen.screen !== "over"; i++) {
      const obs = observe(noir, state);
      const d = t2.decide(obs, publicModel(noir, state));
      const other = twin(state, i);
      const ds = shadow.decide(observe(noir, other), publicModel(noir, other));
      expect(ds.key, `decision ${i} on ${state.screen.screen}`).toBe(d.key);
      const res = step(noir, state, legalAction(noir, state, d.key)!.action, { events: false });
      if (!res.ok) throw new Error("rejected");
      state = res.state;
      decisions++;
    }
    expect(decisions).toBeGreaterThan(100);
  }, 600_000);
});
