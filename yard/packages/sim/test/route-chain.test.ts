// The route chain (player-agents PAPER 5.4, build unit U3), on given loss distributions: its exact walk agrees with a
// Monte Carlo of the same chain, it refuses a harder fight at low HP and takes it at high HP, and rest flips to study
// where their W gains cross; on a map and on Harrow's lead board, each read from a real observation.

import { describe, expect, it } from "vitest";
import { noir } from "./fixtures/first-game.ts";
import type { CaseId, Game, GameState, LeadId, MapState, MapStop, MechanicId, Observation, RelicId, RngKey } from "@yard/core";
import { LAST_STOP, caseDef, dealtAct, leadDef, newRun, observe, rollBelow, seed } from "@yard/core";
import type { Along, ChainInputs, Choice, FightAt, Leave, LossDist, RouteChain, Walk } from "../src/route-chain.ts";
import { boardWalk, chainEconomy, lossDist, mapWalk, routeChain, startAt } from "../src/route-chain.ts";
import { game as stubMap } from "../../../games/stub-map/content/index.ts";
import { HARD, game as plan } from "../../../games/stub-map/content/plan.ts";

const range = (from: number, to: number, step = 1): number[] => Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

const asChoice = (w: Walk | null): Choice => {
  if (w === null || w.t !== "choose") throw new Error(`the walk starts with ${w === null ? "nothing" : w.t}, not a choice`);
  return w;
};

const valueOf = (chain: RouteChain, root: Choice, at: Along, key: string): number => {
  const p = chain.ways(root, at).find((x) => x.way.key === key);
  if (p === undefined) throw new Error(`no way ${key} among ${root.ways.map((w) => w.key).join(", ")}`);
  return p.w;
};

// ---------------------------------------------------------------------------
// The Monte Carlo of the same chain: the chain's own choices, every chance and every fight's cost drawn.

function draw(d: LossDist, u: number): number | "lost" {
  if (u < d.lost) return "lost";
  let acc = d.lost;
  for (const [cost, p] of d.costs) {
    acc += p;
    if (u < acc) return cost;
  }
  return d.costs.at(-1)![0];
}

function playOnce(chain: RouteChain, inputs: ChainInputs, root: Walk, start: Along, u: () => number): number {
  let walk = root;
  let at = start;
  let extra = 0;
  const heal = (hp: number) => Math.min(inputs.maxHp, hp + inputs.healAfterFight);
  for (;;) {
    if (walk.t === "boss") {
      const c = draw(inputs.loss({ tier: "boss", passed: at.passed }), u());
      return extra + (c === "lost" || c >= at.hp ? 0 : inputs.after({ hp: heal(at.hp - c), gains: at.gains }));
    }
    if (walk.t === "chance") {
      const x = u();
      let acc = 0;
      walk = walk.of.find((b) => (acc += b.p) > x)?.walk ?? walk.of.at(-1)!.walk;
      continue;
    }
    const way = chain.best(walk, at).way;
    if (way.passes !== undefined) at = { ...at, passed: [...at.passed, ...way.passes] };
    const s = way.step;
    const g = at.gains;
    if (s.t === "fight") {
      const c = draw(inputs.loss(s.fight), u());
      if (c === "lost" || c >= at.hp) return extra;
      at = { ...at, hp: heal(at.hp - c), gains: { ...g, relics: g.relics + s.pays.relics, cards: g.cards + s.pays.cards, gold: g.gold + s.pays.gold } };
    } else if (s.t === "rest") at = { ...at, hp: Math.min(inputs.maxHp, at.hp + inputs.restHeal) };
    else if (s.t === "study") at = { ...at, gains: { ...g, studies: g.studies + 1 } };
    else if (s.t === "fence") at = { ...at, gains: { ...g, shops: g.shops + 1 } };
    else if (s.t === "prize") at = { ...at, gains: { ...g, relics: g.relics + s.pays.relics, cards: g.cards + s.pays.cards, gold: g.gold + s.pays.gold } };
    else if (s.t === "event") extra += inputs.eventWorth?.(s.kind) ?? 0;
    walk = way.then;
  }
}

/** The mean and standard error of `n` walks of the chain, its draws on core's keyed rolls. */
function monteCarlo(chain: RouteChain, inputs: ChainInputs, root: Walk, start: Along, n: number): { mean: number; se: number } {
  let k = 0;
  const u = () => rollBelow(seed(20261221), "route-chain-mc" as RngKey, k++, 1_000_000) / 1_000_000;
  let sum = 0;
  let sq = 0;
  for (let i = 0; i < n; i++) {
    const w = playOnce(chain, inputs, root, start, u);
    sum += w;
    sq += w * w;
  }
  const mean = sum / n;
  return { mean, se: Math.sqrt(Math.max(0, sq / n - mean * mean) / n) };
}

/** Losses spread wide enough that most fights matter, with a chance of a fight lost; the boss harder for each flagged stop walked past. */
function spreadLoss(f: FightAt): LossDist {
  if (f.tier === "boss") return lossDist([...[18, 22, 26, 30, 34, 38, 44].map((c) => c + 4 * f.passed.length), "lost"]);
  if (f.tier === "elite") return lossDist([8, 12, 15, 18, 21, 25, 30, "lost"]);
  return lossDist(f.kind === "street" ? [2, 4, 6] : [1, 3, 5, 6, 8, 10, 13, 17]);
}

/** F with something of everything the act's end carries, HP among it. */
const spreadAfter = (l: Leave): number =>
  Math.min(1, 0.25 + 0.09 * l.gains.relics + 0.03 * l.gains.studies + 0.01 * l.gains.cards + 0.02 * l.gains.shops + 0.0004 * l.gains.gold + 0.002 * l.hp);

// ---------------------------------------------------------------------------
// Fixtures: real observations of crafted states

function mapState(game: Game, hp: number, stops: readonly MapStop[], at: string | null = null): GameState {
  const base = newRun(game, { seed: seed(1), difficulty: "regular" });
  const map: MapState = { act: 1, stops: [...stops].sort((a, b) => a.row - b.row || a.col - b.col), at, taken: at === null ? [] : [at], passed: [] };
  return { ...base, screen: { screen: "board" }, run: { ...base.run, hp, day: at === null ? 1 : stops.find((s) => s.id === at)!.row + 1, map } };
}

const stopOf = (id: string, row: number, col: number, kind: string, to: string[], kase: CaseId | null = null): MapStop => ({ id, row, col, kind, case: kase, to });

/** The settled plan with its hard fights paying a relic, and named on the map. */
const relicPlan: Game = {
  ...plan,
  content: {
    ...plan.content,
    economy: { ...plan.content.economy, eliteRelicOffer: 2 },
    map: { ...plan.content.map!, kinds: { ...plan.content.map!.kinds, hard: { ...plan.content.map!.kinds["hard"]!, named: true } } },
  },
};

const leadOfTier = (tier: "normal" | "elite"): LeadId => {
  const act = noir.content.acts[0];
  const ids = tier === "elite" ? act.elites.slice(1) : act.pool;
  return ids.find((l) => {
    const t = leadDef(noir.content, l).target;
    return t.kind === "case" && caseDef(noir.content, t.case).tier === tier;
  })!;
};

/** Harrow on day `day` of Act 1, a lead followed already, with these leads open (each until `lastDay`) and days off left. */
function boardState(hp: number, leads: readonly LeadId[], offDutyLeft: number, day = 3, lastDay = day): GameState {
  const base = newRun(noir, { seed: seed(1), difficulty: "regular" });
  return {
    ...base,
    screen: { screen: "board" },
    run: { ...base.run, hp, day, leads: leads.map((lead) => ({ lead, lastDay, soured: false })), offDutyLeft, actLog: { followed: 1, lastOffDuty: 0 } },
  };
}

const inputsFor = (game: Game, obs: Observation, loss: (f: FightAt) => LossDist, after: (l: Leave) => number): ChainInputs => ({ ...chainEconomy(game, obs), loss, after });

// ---------------------------------------------------------------------------

describe("the chain agrees with a Monte Carlo of the same chain within 1 point", () => {
  it("on the settled plan's map: hidden stops, a prize, a shop and the hard fights' flags", () => {
    const state = newRun(plan, { seed: seed(3), difficulty: "regular" });
    const obs = observe(plan, state);
    const root = mapWalk(plan, obs)!;
    const inputs = { ...inputsFor(plan, obs, spreadLoss, spreadAfter), eventWorth: () => 0.01 };
    const chain = routeChain(inputs);
    for (const hp of [obs.run.maxHp, Math.round(obs.run.maxHp * 0.5)]) {
      const exact = chain.value(root, startAt(hp));
      const mc = monteCarlo(chain, inputs, root, startAt(hp), 40_000);
      expect(exact, `hp ${hp}`).toBeGreaterThan(0.02);
      expect(Math.abs(mc.mean - exact), `hp ${hp}: exact ${exact}, Monte Carlo ${mc.mean} ± ${mc.se}`).toBeLessThan(0.01);
    }
  });

  it("on Harrow's lead board: today's leads, later days' menu and days off", () => {
    const state = boardState(45, [leadOfTier("normal"), leadOfTier("elite")], 2, 3, 6);
    const obs = observe(noir, state);
    const root = boardWalk(noir, obs, { hardShare: 0.3 })!;
    const inputs = inputsFor(noir, obs, spreadLoss, spreadAfter);
    const chain = routeChain(inputs);
    const exact = chain.value(root, startAt(obs.run.hp));
    const mc = monteCarlo(chain, inputs, root, startAt(obs.run.hp), 40_000);
    expect(exact).toBeGreaterThan(0.02);
    expect(Math.abs(mc.mean - exact), `exact ${exact}, Monte Carlo ${mc.mean} ± ${mc.se}`).toBeLessThan(0.01);
  });
});

describe("the chain refuses a hard fight at low HP and takes it at high HP", () => {
  // The hard fight costs 15 to 30 and pays a relic, worth 0.2 of F; the plain one 5 to 8; then a plain fight and the boss.
  const loss = (f: FightAt): LossDist =>
    lossDist(f.tier === "boss" ? [20, 24, 28, 32, 36] : f.tier === "elite" ? [15, 18, 21, 24, 27, 30] : [5, 6, 7, 8]);
  const after = (l: Leave) => 0.4 + 0.2 * l.gains.relics;

  it("on a map", () => {
    const stops = [stopOf("1a", 0, 0, "hard", ["2a"], HARD[0]), stopOf("1b", 0, 1, "fight", ["2a"]), stopOf("2a", 1, 0, "fight", ["3a"]), stopOf("3a", 2, 0, LAST_STOP, [])];
    const pick = (hp: number) => {
      const obs = observe(relicPlan, mapState(relicPlan, hp, stops));
      expect(obs.legal.map((l) => l.key).sort()).toEqual(["travel:1a", "travel:1b"]);
      expect(obs.run.map!.stops.find((s) => s.id === "1a")!.pays!.relic).toBe(true);
      const root = asChoice(mapWalk(relicPlan, obs));
      return routeChain(inputsFor(relicPlan, obs, loss, after)).best(root, startAt(hp)).way.key;
    };
    expect(pick(relicPlan.content.economy.maxHp)).toBe("travel:1a");
    expect(pick(45)).toBe("travel:1b");
    expect(pick(30)).toBe("travel:1b");
  });

  it("on Harrow's lead board", () => {
    const pick = (hp: number) => {
      const obs = observe(noir, boardState(hp, [leadOfTier("normal"), leadOfTier("elite")], 0));
      const root = asChoice(boardWalk(noir, obs, { hardShare: 0 }));
      expect(root.ways.map((w) => w.key).sort()).toEqual(obs.legal.map((l) => l.key).sort());
      return routeChain(inputsFor(noir, obs, loss, after)).best(root, startAt(hp)).way.key;
    };
    expect(pick(70)).toBe(`follow:${leadOfTier("elite")}`);
    expect(pick(40)).toBe(`follow:${leadOfTier("normal")}`);
  });
});

describe("rest flips to study where their W gains cross", () => {
  // The boss costs 10 to 50 evenly; a Study adds 0.1 to F; rest heals the economy's share of max HP.
  const bossCosts = range(10, 50, 2);
  const loss = (f: FightAt): LossDist => lossDist(f.tier === "boss" ? bossCosts : [4, 6, 8]);
  const after = (l: Leave) => 0.5 + 0.1 * l.gains.studies;

  it("at a stop of one thing or another on a map, against the arithmetic done apart", () => {
    const either: Game = {
      ...stubMap,
      content: { ...stubMap.content, map: { ...stubMap.content.map!, kinds: { ...stubMap.content.map!.kinds, bunk: { does: { does: "either", of: ["rest", "study"] }, word: "Rest", weight: 0 } } } },
    };
    const stops = [stopOf("1a", 0, 0, "bunk", ["2a"]), stopOf("2a", 1, 0, LAST_STOP, [])];
    const first = observe(either, mapState(either, 1, stops, "1a"));
    expect(first.legal.map((l) => l.key).sort()).toEqual(["offDuty:rest", "offDuty:study"]);
    const { maxHp, restHeal, healAfterFight } = chainEconomy(either, first);
    // P(the boss costs less than hp), worked out apart from the chain.
    const lives = (hp: number) => bossCosts.filter((c) => c < hp).length / bossCosts.length;
    const choices = range(1, maxHp).map((hp) => {
      const obs = observe(either, mapState(either, hp, stops, "1a"));
      const root = asChoice(mapWalk(either, obs));
      const chain = routeChain(inputsFor(either, obs, loss, after));
      const rest = valueOf(chain, root, startAt(hp), "offDuty:rest");
      const study = valueOf(chain, root, startAt(hp), "offDuty:study");
      expect(rest).toBeCloseTo(lives(Math.min(maxHp, hp + restHeal)) * 0.5, 12);
      expect(study).toBeCloseTo(lives(hp) * 0.6, 12);
      return { hp, gain: study - rest, best: chain.best(root, startAt(hp)).way.key };
    });
    expect(healAfterFight).toBeGreaterThanOrEqual(0);
    const cross = choices.findIndex((c) => c.gain > 0);
    expect(cross).toBeGreaterThan(0);
    for (const c of choices.slice(0, cross)) expect(c.best, `hp ${c.hp}`).toBe("offDuty:rest");
    for (const c of choices.slice(cross)) {
      expect(c.gain, `hp ${c.hp}: one crossing`).toBeGreaterThan(0);
      expect(c.best, `hp ${c.hp}`).toBe("offDuty:study");
    }
  });

  it("on a day off on Harrow's lead board", () => {
    const flips = range(5, 70, 5).map((hp) => {
      const obs = observe(noir, boardState(hp, [leadOfTier("normal")], 1, 9));
      const root = asChoice(boardWalk(noir, obs, { hardShare: 0 }));
      const chain = routeChain(inputsFor(noir, obs, loss, after));
      const gain = valueOf(chain, root, startAt(hp), "offDuty:study") - valueOf(chain, root, startAt(hp), "offDuty:rest");
      const best = chain.best({ ...root, ways: root.ways.filter((w) => w.key === "offDuty:rest" || w.key === "offDuty:study") }, startAt(hp)).way.key;
      return { hp, gain, best };
    });
    expect(flips[0]!.best).toBe("offDuty:rest");
    expect(flips.at(-1)!.best).toBe("offDuty:study");
    const cross = flips.findIndex((f) => f.gain > 0);
    for (const f of flips) expect(f.best, `hp ${f.hp}`).toBe(f.hp < flips[cross]!.hp ? "offDuty:rest" : "offDuty:study");
  });
});

describe("the lead board's rules hold on its later days", () => {
  const mild = (f: FightAt, lethal: CaseId | null): LossDist =>
    f.tier !== "boss" && f.case !== undefined && f.case === lethal ? lossDist(["lost"]) : lossDist(f.tier === "boss" ? [20, 28, 36] : [4, 6, 8]);

  it("a lead that must be followed is followed by its last day, so a lethal one leaves no way to live", () => {
    // The run's own midpoint: an act has more than one for the place, and the run is dealt which (core run/deal.ts).
    const act = dealtAct(noir.content.acts[0], newRun(noir, { seed: seed(1), difficulty: "regular" }).run);
    const caseOf = (lead: LeadId): CaseId => {
      const t = leadDef(noir.content, lead).target;
      return t.kind === "case" ? t.case : t.routes[0]!.case;
    };
    const other = act.pool.find((l) => caseOf(l) !== caseOf(leadOfTier("normal")) && caseDef(noir.content, caseOf(l)).tier === "normal")!;
    const w = (lethalLead: LeadId) => {
      const obs = observe(noir, boardState(60, [lethalLead, other], 0, 3, 11));
      const must = obs.screen.view === "board" && obs.screen.leads.find((l) => l.lead === lethalLead)!.goesCold.cold === "never";
      expect(must).toBe(lethalLead === act.midpoint);
      const chain = routeChain(inputsFor(noir, obs, (f) => mild(f, caseOf(lethalLead)), () => 1));
      return chain.value(boardWalk(noir, obs, { hardShare: 0 })!, startAt(60));
    };
    expect(w(act.midpoint)).toBe(0);
    expect(w(leadOfTier("normal"))).toBeGreaterThan(0.5);
  });

  it("no day off two days running where the rules say so", () => {
    // Day 10 of 12 at 10 HP: two days off would rest twice, but a day off after a day off is barred.
    const w = (game: Game, off: number) => {
      const obs = observe(game, boardState(10, [leadOfTier("normal")], off, 10));
      return routeChain(inputsFor(game, obs, (f) => mild(f, null), () => 1)).value(boardWalk(game, obs, { hardShare: 0 })!, startAt(10));
    };
    const any: Game = { ...noir, content: { ...noir.content, economy: { ...noir.content.economy, offDutyWhen: "any" } } };
    expect(noir.content.economy.offDutyWhen).toBe("afterLead");
    expect(w(noir, 2)).toBe(w(noir, 1));
    expect(w(any, 2)).toBeGreaterThan(w(any, 1));
  });
});

describe("the map is read from the observation and the content alone", () => {
  // A hidden stop, a named hard fight whose case sets a flag when walked past, and a fight dealt as it is entered, which
  // holds no case when walked past and so sets none.
  const stops = [stopOf("1a", 0, 0, "odd", ["2a"]), stopOf("1b", 0, 1, "hard", ["2a"], HARD[0]), stopOf("1c", 0, 2, "fight", ["2a"]), stopOf("2a", 1, 0, LAST_STOP, [])];

  it("prices a hidden stop as the content's hidden kind, and carries a named hard fight walked past to the boss", () => {
    const obs = observe(relicPlan, mapState(relicPlan, 60, stops));
    expect(obs.run.map!.stops.find((s) => s.id === "1a")!.kind).not.toBe("odd");
    const root = asChoice(mapWalk(relicPlan, obs));
    expect(root.ways.map((w) => w.key)).toEqual(["travel:1a", "travel:1b", "travel:1c"]);
    const asked = (key: string): FightAt[] => {
      const out: FightAt[] = [];
      routeChain(inputsFor(relicPlan, obs, (f) => (out.push(f), lossDist([5])), () => 1)).value({ ...root, ways: root.ways.filter((w) => w.key === key) }, startAt(60));
      return out;
    };
    expect(asked("travel:1a")).toEqual([{ tier: "normal", kind: "odd" }, { tier: "boss", passed: [{ kind: "hard", case: HARD[0] }] }]);
    expect(asked("travel:1b")).toEqual([{ tier: "elite", kind: "hard", case: HARD[0] }, { tier: "boss", passed: [] }]);
    expect(asked("travel:1c")).toEqual([{ tier: "normal", kind: "fight" }, { tier: "boss", passed: [{ kind: "hard", case: HARD[0] }] }]);
  });

  // Last Train's Pick-up and Offer are a module's own acts at a stop (core StopDoes "mech"): the walk knew no such stop,
  // and with one on the act ahead no road of that game could be priced (2026-12-22).
  // Stays: Last Train: no road could be priced, 22 December 2026.
  it("goes through a stop of a module's own act as through an event, its kind told to what such a stop is worth", () => {
    const rules = relicPlan.content.map!;
    const pickUp = { does: { does: "mech", id: "train" as MechanicId, act: "pick-up" }, word: "Pick-up", weight: 0 } as const;
    const game: Game = { ...relicPlan, content: { ...relicPlan.content, map: { ...rules, kinds: { ...rules.kinds, pickup: pickUp } } } };
    const obs = observe(game, mapState(game, 60, [stopOf("1a", 0, 0, "pickup", ["2a"]), stopOf("1b", 0, 1, "shop", ["2a"]), stopOf("2a", 1, 0, LAST_STOP, [])]));
    const root = asChoice(mapWalk(game, obs));
    expect(root.ways.map((w) => [w.key, w.step])).toEqual([["travel:1a", { t: "event", kind: "pickup" }], ["travel:1b", { t: "fence" }]]);
    const worth = (one: number): readonly number[] => {
      const chain = routeChain({ ...inputsFor(game, obs, () => lossDist([10, 10, 10, "lost"]), () => 0.5), eventWorth: (kind) => (kind === "pickup" ? one : 0) });
      return ["travel:1a", "travel:1b"].map((key) => valueOf(chain, root, startAt(60), key));
    };
    expect(worth(0)).toEqual([0.375, 0.375]);
    expect(worth(0.125)).toEqual([0.5, 0.375]);
  });

  it("reads the heal after a fight with the relics held: one that stops it stops it in the chain", () => {
    const state = boardState(40, [leadOfTier("normal")], 0);
    expect(chainEconomy(noir, observe(noir, state)).healAfterFight).toBe(noir.content.economy.healAfterCase.regular);
    const float = { ...state, run: { ...state.run, relics: [...state.run.relics, "float" as RelicId] } };
    expect(chainEconomy(noir, observe(noir, float)).healAfterFight).toBe(0);
  });

  it("prices every legal travel on the settled plan's maps, in W", () => {
    for (const s of [1, 2, 3, 4, 5]) {
      const obs = observe(plan, newRun(plan, { seed: seed(s), difficulty: "hard" }));
      const root = mapWalk(plan, obs)!;
      const chain = routeChain(inputsFor(plan, obs, spreadLoss, spreadAfter));
      const t0 = performance.now();
      const w = chain.value(root, startAt(obs.run.hp));
      const ms = performance.now() - t0;
      expect(w).toBeGreaterThan(0);
      expect(w).toBeLessThanOrEqual(1);
      expect(ms, `seed ${s}: ${ms.toFixed(0)} ms for the whole act`).toBeLessThan(10_000);
      const slope = chain.slope(root, startAt(Math.round(obs.run.hp / 2)));
      expect(slope, `seed ${s}`).toBeGreaterThanOrEqual(0);
    }
  });
});
