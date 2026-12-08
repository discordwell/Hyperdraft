// The search probe's ways to be wrong without a sound. From yard/:
//   node --test ../docs/yard/delve/research/engine/probe-search.test.ts

import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import type { Game } from "../../../../../yard/packages/core/src/index.ts";
import type { Plan, SearchResult } from "../../../../../yard/packages/sim/src/index.ts";
import { T2_DEFAULTS, searchTurn, seedsOf } from "../../../../../yard/packages/sim/src/index.ts";
import { spread } from "../../../../../yard/tools/art/check/rules.ts";
import type { ProbeDecision } from "./probe-search.ts";
import { expansionsOf, loadPack, measure, parseSeeds, probe, searchDecisions, summarise } from "./probe-search.ts";

const end = { spend: [], optionalFirst: false } as const;
const node = (depth: number): Plan => ({ plays: Array.from({ length: depth }, () => ({ t: "endTurn", spend: [], optionalFirst: false }) as const), end, value: 0, chance: false, kind: "k" });
const chance = (depth: number): Plan => ({ ...node(depth), end: null, chance: true });
const result = (plans: Plan[], capHit: boolean): SearchResult => ({ plans, second: null, greedy: 0, capHit });

describe("expansionsOf", () => {
  test("expands the beam's best of each depth, and counts every valued node as a leaf", () => {
    const plans = [node(0), ...Array.from({ length: 5 }, () => node(1)), ...Array.from({ length: 12 }, () => node(2)), chance(1), chance(2)];
    assert.deepEqual(expansionsOf(result(plans, false), { beam: 10, maxNodes: 120 }), { expansions: 16, leaves: 18, depth: 2 });
  });

  test("stops at the cap", () => {
    const plans = [node(0), node(1), node(1), node(1), node(2), node(2)];
    assert.deepEqual(expansionsOf(result(plans, true), { beam: 2, maxNodes: 3 }), { expansions: 3, leaves: 6, depth: 2 });
  });

  test("a level that fills the cap exactly, with nodes below it, hits the cap", () => {
    const plans = [node(0), node(1), node(1), node(2)];
    assert.doesNotThrow(() => expansionsOf(result(plans, true), { beam: 10, maxNodes: 3 }));
    assert.doesNotThrow(() => expansionsOf(result(plans, false), { beam: 10, maxNodes: 4 }));
  });

  test("throws when the plans and the search's own cap flag disagree", () => {
    const plans = [node(0), ...Array.from({ length: 5 }, () => node(1)), ...Array.from({ length: 12 }, () => node(2))];
    assert.throws(() => expansionsOf(result(plans, true), { beam: 10, maxNodes: 120 }, "seed 9 turn 2"), /^Error: seed 9 turn 2: the plans give 16 expansions and cap false, the search says cap true$/);
    assert.throws(() => expansionsOf(result(plans, false), { beam: 10, maxNodes: 12 }), /the plans give 12 expansions and cap true, the search says cap false/);
  });
});

describe("summarise", () => {
  test("spreads each field of its own, and counts cap hits and searches that met hidden information", () => {
    const d = (i: number): ProbeDecision => ({ seed: 1, turn: i, plays: 10 + i, expansions: 20 + 2 * i, leaves: 40 + 3 * i, ms: 0.5 * i, tier: "normal", depth: 2, chance: i % 2, capHit: i === 3, steps: 100 * i, botMs: 7 + i * i });
    const ds = [0, 1, 2, 3, 4].map(d);
    const of = (f: (x: ProbeDecision) => number) => spread(ds.map(f));
    assert.deepEqual(summarise(ds), { decisions: 5, expansions: of((x) => x.expansions), leaves: of((x) => x.leaves), ms: of((x) => x.ms), plays: of((x) => x.plays), steps: of((x) => x.steps), botMs: of((x) => x.botMs), capHits: 1, withChance: 2 });
  });
});

describe("parseSeeds", () => {
  test("a dev range is the pool's seeds, the end not included", () => {
    assert.deepEqual(parseSeeds("dev:2..5"), { pool: "dev", seeds: seedsOf("dev", 3, 2) });
  });
  test("refuses the frozen seeds, an empty range and a bare list", () => {
    assert.throws(() => parseSeeds("frozen:0..3"), /frozen/);
    assert.throws(() => parseSeeds("dev:3..3"), /no seed/);
    assert.throws(() => parseSeeds("1000003,1000010"), /--seeds takes/);
  });
});

describe("on the first game's runs", () => {
  let game: Game;
  before(async () => {
    game = await loadPack("four-dollars");
  });

  test("the expansions read from the plans are the search's own: at that cap it ends, one fewer and it hits the cap", () => {
    let n = 0;
    for (const x of searchDecisions(game, seedsOf("dev", 1, 0), "hard", T2_DEFAULTS)) {
      const r = searchTurn(game, x.sample, T2_DEFAULTS, { steps: 0 });
      const e = expansionsOf(r, T2_DEFAULTS).expansions;
      if (r.capHit) continue;
      assert.equal(searchTurn(game, x.sample, { ...T2_DEFAULTS, maxNodes: e }, { steps: 0 }).capHit, false, `seed ${x.seed}: ${e} expansions`);
      assert.equal(searchTurn(game, x.sample, { ...T2_DEFAULTS, maxNodes: e - 1 }, { steps: 0 }).capHit, true, `seed ${x.seed}: ${e} expansions`);
      if (++n >= 12) break;
    }
    assert.equal(n, 12);
  });

  test("a re-run that is not the bot's own search is refused", () => {
    const x = searchDecisions(game, seedsOf("dev", 1, 0), "hard", T2_DEFAULTS).next().value!;
    assert.doesNotThrow(() => measure(game, x.seed, x.sample, x.decision, x.botMs, T2_DEFAULTS));
    const other = { ...x.decision, search: { ...x.decision.search!, plans: x.decision.search!.plans + 1 } };
    assert.throws(() => measure(game, x.seed, x.sample, other, x.botMs, T2_DEFAULTS), /the bot's search found/);
    assert.throws(() => measure(game, x.seed, x.sample, { ...x.decision, search: null }, x.botMs, T2_DEFAULTS), /made no search/);
  });

  test("each decision's chance plays and engine steps are its re-run's own", () => {
    let n = 0;
    let chance = 0;
    for (const x of searchDecisions(game, seedsOf("dev", 1, 0), "hard", T2_DEFAULTS)) {
      const d = measure(game, x.seed, x.sample, x.decision, x.botMs, T2_DEFAULTS);
      const counter = { steps: 0 };
      const r = searchTurn(game, x.sample, T2_DEFAULTS, counter);
      assert.deepEqual([d.chance, d.steps], [r.plans.filter((p) => p.chance).length, counter.steps], `seed ${x.seed} turn ${d.turn}`);
      assert.ok(d.steps > 0);
      chance += d.chance;
      if (++n >= 12) break;
    }
    assert.ok(chance > 0, "no chance play in 12 searches: the test needs a seed whose searches meet hidden information");
  });

  test("a wide search at the default beam is the default search: no gap, never worse", () => {
    let n = 0;
    for (const x of searchDecisions(game, seedsOf("dev", 1, 0), "hard", T2_DEFAULTS)) {
      const d = measure(game, x.seed, x.sample, x.decision, x.botMs, T2_DEFAULTS, T2_DEFAULTS.beam);
      assert.deepEqual([d.wide!.gap, d.wide!.worse, d.wide!.cap], [0, false, T2_DEFAULTS.maxNodes]);
      if (++n >= 6) break;
    }
  });

  test("a wide summary counts the searches whose default best is worse, and refuses a mix", () => {
    const { decisions } = probe(game, seedsOf("dev", 1, 0), { decisions: 6, difficulty: "hard", params: T2_DEFAULTS, wide: 30 });
    const s = summarise(decisions);
    assert.equal(s.wide!.beam, 30);
    assert.equal(s.wide!.cap, (T2_DEFAULTS.maxNodes * 30) / T2_DEFAULTS.beam);
    assert.equal(s.wide!.worse, decisions.filter((d) => d.wide!.gap > 1e-9).length);
    const { wide: _gone, ...plain } = decisions[0]!;
    assert.throws(() => summarise([plain, ...decisions.slice(1)]), /some decisions were searched wide/);
  });

  test("stops at the decisions asked, names the seeds it played, and summarises them all", () => {
    const { decisions, played } = probe(game, seedsOf("dev", 3, 0), { decisions: 7, difficulty: "hard", params: T2_DEFAULTS });
    assert.equal(decisions.length, 7);
    assert.deepEqual(played, seedsOf("dev", 1, 0));
    const s = summarise(decisions);
    assert.equal(s.decisions, 7);
    assert.equal(s.withChance, decisions.filter((d) => d.chance > 0).length);
    assert.ok(decisions.every((d) => d.leaves >= d.expansions && d.expansions >= 1 && d.plays >= 0));
  });
});
