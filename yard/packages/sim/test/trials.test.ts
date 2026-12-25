// Trials (player-agent paper 5.3, unit U2): a deck's worth in fights, played on samples every candidate shares. The
// plan's three checks (a strictly stronger copy scores higher over 32 paired samples; a cache hit returns identical
// numbers; every candidate meets the same case and seed at sample k), and what the trials claim beyond them: the set
// reads only what the player sees, HP lost is read before the case's heal, and the deck a decision takes starts the
// next decision cached.

import { describe, expect, it } from "vitest";
import type { Action, FlagId, Game, GameState, RelicId } from "@yard/core";
import { LAST_STOP, legalAction, newRun, observe, seed, step } from "@yard/core";
import { BOT_DEFAULTS, makeBot, publicModel } from "../src/index.ts";
import type { TrialResult } from "../src/trials.ts";
import { TrialCache, meanScore, runTrials, sumPlays, t2Pilot, trialSet, trialStart, trialsOf } from "../src/trials.ts";
import { game as stub } from "../../../games/stub-map/content/index.ts";
import { game as beast } from "../../../games/beast/content/index.ts";
import { game as plan } from "../../../games/stub-map/content/plan.ts";

/**
 * The map's fixture with one foe a case, at 48 health. The scaffold's harder fight and last fight hold two and three
 * of the one Defeat goal's enemy, against rule 35 (the enemy a Defeat goal names appears once in its case): the goal
 * fills at the first kill while the turn search's leaf counts every one of them, so T2 spreads its hits, and there a
 * 9-damage Strike scored lower than a 6-damage one (0.886 against 0.910 over the same 32 samples).
 */
const game: Game = {
  ...stub,
  content: {
    ...stub.content,
    enemies: Object.fromEntries(Object.entries(stub.content.enemies).map(([id, e]) => [id, { ...e, hp: 48 }])) as Game["content"]["enemies"],
    cases: Object.fromEntries(Object.entries(stub.content.cases).map(([id, c]) => [id, { ...c, enemies: c.enemies.slice(0, 1) }])) as Game["content"]["cases"],
  },
};

const pilot = (g: Game = game) => t2Pilot(g, BOT_DEFAULTS);

/** A fresh run's first board: the act's map made, no stop taken. */
const board = (g: Game = game): GameState => newRun(g, { seed: seed(7), difficulty: "regular" });

/** The first card reward a greedy run meets; with `between`, the first whose take leaves the run between fights. */
function reward(s0: number, between = false): GameState {
  const bot = makeBot(game, { bot: "greedy" });
  let s = newRun(game, { seed: seed(s0), difficulty: "regular" });
  for (let i = 0; i < 5000; i++) {
    const obs = observe(game, s);
    const take = obs.legal.find((l) => l.action.t === "takeCard");
    const next = take === undefined ? null : step(game, s, take.action, { events: false });
    if (take !== undefined && (!between || (next?.ok === true && next.state.screen.screen !== "encounter" && next.state.screen.screen !== "over"))) return s;
    const legal = legalAction(game, s, bot.decide(obs, publicModel(game, s)).key);
    if (legal === null) throw new Error("the greedy bot chose an action that is not legal");
    const r = step(game, s, legal.action, { events: false });
    if (!r.ok) throw new Error("a legal action was rejected");
    s = r.state;
  }
  throw new Error(`seed ${s0} met no card reward`);
}

/** The state with its first starter Strike upgraded: the same card at the same place, strictly stronger (9 damage for 6). */
function strongerStrike(s: GameState): GameState {
  const [uid, card] = Object.entries(s.run.deck).find(([, c]) => c.card.endsWith("strike") && c.tier === 0)!;
  return { ...s, run: { ...s.run, deck: { ...s.run.deck, [uid]: { ...card, tier: 1 } } } };
}

const meanOver = (rows: readonly (readonly TrialResult[])[]): number => rows.reduce((a, r) => a + meanScore(r), 0) / rows.length;

describe("trials", () => {
  it("score a deck with a strictly stronger copy of a card higher over 32 paired samples", () => {
    const base = board();
    const t = trialsOf(game, trialSet(game, base), pilot());
    expect(t.set.trials.map((x) => x.role)).toEqual(["plain", "plain", "hard", "boss"]);
    const ks = Array.from({ length: 32 }, (_, k) => k);
    const plain = ks.map((k) => runTrials(t, base, null, k));
    const strong = ks.map((k) => runTrials(t, strongerStrike(base), null, k));
    expect(meanOver(strong)).toBeGreaterThan(meanOver(plain));
    const strike = Object.values(base.run.deck).find((c) => c.card.endsWith("strike"))!.card;
    expect(sumPlays(strong.flat()).get(strike) ?? 0).toBeGreaterThan(0);
  });

  it("return identical numbers from the cache, and the same as trials played afresh", () => {
    const s = reward(3);
    const option = observe(game, s).legal[0]!.action;
    const cache = new TrialCache();
    const t = trialsOf(game, trialSet(game, s), pilot(), { cache });
    const first = [0, 1, 2].map((k) => runTrials(t, s, option, k));
    const played = cache.misses;
    expect(played).toBe(3 * t.set.trials.length);
    const again = [0, 1, 2].map((k) => runTrials(t, s, option, k));
    expect(cache.misses).toBe(played);
    expect(cache.hits).toBe(played);
    expect(again).toEqual(first);
    const fresh = trialsOf(game, t.set, pilot(), { cache: null });
    expect([0, 1, 2].map((k) => runTrials(fresh, s, option, k))).toEqual(first);
  });

  it("meet every candidate of a decision with the same case, seed and enemy rolls at sample k", () => {
    const s = reward(3);
    const options: Action[] = observe(game, s).legal.map((l) => l.action);
    expect(options.length).toBeGreaterThanOrEqual(3);
    const t = trialsOf(game, trialSet(game, s), pilot());
    const common = new Set(Object.keys(s.run.deck).map(Number));
    for (const k of [0, 5]) {
      for (const trial of t.set.trials) {
        const starts = options.map((o) => trialStart(t, s, o, k, trial));
        const met = starts.map((x) => {
          if (x.screen.screen !== "encounter") throw new Error("a trial's fight ended as it began");
          const enc = x.screen.enc;
          // The order the deck was dealt in, read off the hand and the draw pile, kept to the cards every candidate holds.
          const dealt = [...enc.piles.hand.map((h) => h.uid), ...enc.piles.window, ...enc.piles.unseen].filter((u) => common.has(u));
          return { caseId: enc.caseId, seed: x.run.seed, hp: x.run.hp, enemies: enc.enemies.map((e) => [e.enemy, e.hp, e.intent]), dealt };
        });
        for (const m of met) expect(m).toEqual(met[0]);
      }
    }
    const seedAt = (k: number) => trialStart(t, s, null, k, t.set.trials[0]!).run.seed;
    expect(seedAt(0)).not.toBe(seedAt(1));
  });

  it("start the next decision cached with the deck the last one took", () => {
    const s = reward(3, true);
    const take = observe(game, s).legal.find((l) => l.action.t === "takeCard")!.action;
    const cache = new TrialCache();
    const t = trialsOf(game, trialSet(game, s), pilot(), { cache });
    const asCandidate = runTrials(t, s, take, 0);
    const r = step(game, s, take, { events: false });
    if (!r.ok) throw new Error("the take was rejected");
    expect(["encounter", "over"]).not.toContain(r.state.screen.screen);
    expect(trialSet(game, r.state)).toEqual(t.set);
    const hits = cache.hits;
    expect(runTrials(t, r.state, null, 0)).toEqual(asCandidate);
    expect(cache.hits).toBe(hits + t.set.trials.length);
  });

  it("draw every sample from the sampler they are given, the option's and the pilot's", () => {
    const s = reward(3);
    let asked = 0;
    const counting = (g: Game, x: GameState) => {
      asked++;
      return publicModel(g, x);
    };
    const t = trialsOf(game, trialSet(game, s), pilot(), { sampler: counting, cache: null });
    const r = runTrials(t, s, null, 0);
    expect(asked).toBeGreaterThan(1 + t.set.trials.length);
    expect(r).toEqual(runTrials(trialsOf(game, t.set, pilot(), { cache: null }), s, null, 0));
  });

  it("read only what the player sees: an unnamed stop's bound case changes no trial", () => {
    const s = board();
    const map = s.run.map!;
    const pool = ["scaffold_first", "scaffold_second", "scaffold_third", "scaffold_brawl"];
    const i = map.stops.findIndex((x) => x.kind === "fight" && x.row > 0);
    const stop = map.stops[i]!;
    const other = pool.find((c) => c !== stop.case)! as typeof stop.case;
    const swapped: GameState = { ...s, run: { ...s.run, map: { ...map, stops: map.stops.map((x, j) => (j === i ? { ...x, case: other } : x)) } } };
    expect(trialSet(game, swapped)).toEqual(trialSet(game, s));
  });

  it("read the HP a fight cost before the case's heal", () => {
    const healed: Game = { ...game, content: { ...game.content, economy: { ...game.content.economy, healAfterCase: { regular: 1000, hard: 1000 } } } };
    const s = board(healed);
    // The last act's boss pays no heal (rule 102): the fights before it are the ones a heal would hide.
    const set = trialSet(healed, s);
    const t = trialsOf(healed, { ...set, trials: set.trials.filter((x) => x.role !== "boss") }, pilot(healed));
    const won = [0, 1, 2, 3, 4, 5].flatMap((k) => runTrials(t, s, null, k)).filter((r) => r.end === "won");
    expect(won.length).toBeGreaterThan(0);
    expect(won.some((r) => r.hpLost > 0)).toBe(true);
  });

  it("hold readiness trials for the acts ahead: the last act's boss, and from the second act the next act's first hard case", () => {
    const s = board(beast);
    const acts = beast.content.acts;
    const first = trialSet(beast, s);
    expect(first.trials.filter((x) => x.role === "ready").map((x) => x.caseId)).toEqual([acts[2]!.boss.fallback]);
    expect(first.trials.some((x) => x.role === "plain")).toBe(true);
    expect(first.trials.filter((x) => x.role === "boss")).toHaveLength(1);
    const second = trialSet(beast, { ...s, run: { ...s.run, act: 2 } });
    const ready = second.trials.filter((x) => x.role === "ready").map((x) => x.caseId);
    expect(ready[0]).toBe(acts[2]!.boss.fallback);
    expect(ready).toHaveLength(2);
    expect(beast.content.cases[ready[1]!]!.act).toBe(3);
    expect(beast.content.cases[ready[1]!]!.tier).toBe("elite");
    expect(s.run.map!.stops.at(-1)!.kind).toBe(LAST_STOP);
  });

  // Stays: Pelagic: a road had nothing to price it by, 21 December 2026.
  it("hold a map's stops ahead whose cases the run has met before: a map binds its cases as the act starts", () => {
    // Pelagic, act 2 day 7 (dev seed 1000003, run search): every plain stop ahead showed the marks of a case fought
    // already, the set held no plain trial, and the route chain met a fight with nothing to price it by.
    const s = board(plan);
    const met = { ...s, run: { ...s.run, closed: Object.keys(plan.content.cases) as typeof s.run.closed } };
    const roles = (st: GameState) => trialSet(plan, st).trials.map((x) => x.role);
    expect(roles(s).filter((r) => r === "plain" || r === "hard").length).toBeGreaterThan(0);
    expect(roles(met)).toEqual(roles(s));
  });

  it("take a gain the route ahead would give, as the run would hold it, and key it apart in the cache", () => {
    const s = board(plan);
    const set = trialSet(plan, s);
    const trial = set.trials.find((x) => x.role === "boss")!;
    const t = trialsOf(plan, set, pilot(plan));
    const relic = Object.keys(plan.content.relics)[0]! as RelicId;
    const card = Object.values(s.run.deck).find((c) => c.tier === 0)!;
    const uid = card.uid;
    const flag = Object.keys(plan.content.flags)[0]! as FlagId;
    const run = trialStart(t, s, { t: "gain", relics: [relic], tiers: [uid], flags: [flag] }, 0, trial).run;
    expect(run.relics).toContain(relic);
    expect(run.deck[uid]).toEqual({ ...card, tier: 1 });
    expect(run.flags).toContain(flag);
    // A gain held already, or a card at its top tier, is held once and stays as it is.
    const again = trialStart(t, { ...s, run: run }, { t: "gain", relics: [relic], tiers: [uid], flags: [flag] }, 0, trial).run;
    expect(again.relics.filter((r) => r === relic)).toHaveLength(1);
    expect(again.deck[uid]!.tier).toBe(1);
    expect(again.flags.filter((f) => f === flag)).toHaveLength(1);
    runTrials(t, s, null, 0, [trial]);
    runTrials(t, s, { t: "gain", flags: [flag] }, 0, [trial]);
    expect(t.cache!.misses).toBe(2);
  });
});
