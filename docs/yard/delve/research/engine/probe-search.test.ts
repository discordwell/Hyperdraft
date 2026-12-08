// The search probe's ways to be wrong without a sound. From yard/:
//   node --test ../docs/yard/delve/research/engine/probe-search.test.ts

import assert from "node:assert/strict";
import { before, describe, test } from "node:test";
import type { Game } from "../../../../../yard/packages/core/src/index.ts";
import type { Plan, SearchResult } from "../../../../../yard/packages/sim/src/index.ts";
import { T2_DEFAULTS, searchTurn, seedsOf } from "../../../../../yard/packages/sim/src/index.ts";
import { spread } from "../../../../../yard/tools/art/check/rules.ts";
import type { ProbeDecision, Wide } from "./probe-search.ts";
import { expansionsOf, loadPack, measure, parseSeeds, probe, searchDecisions, summarise, widen } from "./probe-search.ts";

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
  const d = (i: number): ProbeDecision => ({ seed: 1, turn: i, plays: 10 + i, expansions: 20 + 2 * i, leaves: 40 + 3 * i, ms: 0.5 * i, tier: "normal", depth: 2, chance: i % 2, capHit: i === 3, steps: 100 * i, botMs: 7 + i * i });

  test("spreads each field of its own, and counts cap hits and searches that met hidden information", () => {
    const ds = [0, 1, 2, 3, 4].map(d);
    const of = (f: (x: ProbeDecision) => number) => spread(ds.map(f));
    assert.deepEqual(summarise(ds), { decisions: 5, expansions: of((x) => x.expansions), leaves: of((x) => x.leaves), ms: of((x) => x.ms), plays: of((x) => x.plays), steps: of((x) => x.steps), botMs: of((x) => x.botMs), capHits: 1, withChance: 2 });
  });

  test("the wide block counts and spreads each wide field of its own, and refuses a mix", () => {
    // Every count differs from every other (2 worse, 1 below, 3 cap hits), and the worse gaps' spread differs from
    // the spread of all gaps, so a field read from the wrong place shows.
    const w = (gap: number, capHit: boolean, ms: number): Wide => ({ beam: 50, cap: 600, gap, worse: gap > 1e-9, capHit, ms });
    const wides = [w(2.5, false, 10), w(0, true, 40), w(-1, true, 3), w(0.25, true, 7), w(0, false, 90)];
    const ds = wides.map((wide, i) => ({ ...d(i), wide }));
    assert.deepEqual(summarise(ds).wide, { beam: 50, cap: 600, worse: 2, share: 0.4, gapWhenWorse: spread([2.5, 0.25]), below: 1, capHits: 3, ms: spread([10, 40, 3, 7, 90]) });
    assert.throws(() => summarise([d(9), ...ds]), /some decisions were searched wide and some were not/);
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

  test("a re-run that is not the bot's own search is refused: another plan count, best value or cap flag", () => {
    const x = searchDecisions(game, seedsOf("dev", 1, 0), "hard", T2_DEFAULTS).next().value!;
    assert.doesNotThrow(() => measure(game, x.seed, x.sample, x.decision, x.botMs, T2_DEFAULTS));
    const s = x.decision.search!;
    for (const other of [{ ...s, plans: s.plans + 1 }, { ...s, best: s.best + 1 }, { ...s, capHit: !s.capHit }])
      assert.throws(() => measure(game, x.seed, x.sample, { ...x.decision, search: other }, x.botMs, T2_DEFAULTS), /the bot's search found/);
    assert.throws(() => measure(game, x.seed, x.sample, { ...x.decision, search: null }, x.botMs, T2_DEFAULTS), /made no search/);
  });

  test("a decision's time is its re-run's own, and the bot's time is kept apart", () => {
    const x = searchDecisions(game, seedsOf("dev", 1, 0), "hard", T2_DEFAULTS).next().value!;
    const d = measure(game, x.seed, x.sample, x.decision, 987654.32, T2_DEFAULTS);
    assert.equal(d.botMs, 987654.32);
    assert.ok(d.ms >= 0 && d.ms < 987654.32, `ms ${d.ms}`);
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

  test("widen: the gap is the wide best less the default's, and any gap above zero is worse", () => {
    const x = searchDecisions(game, seedsOf("dev", 1, 0), "hard", T2_DEFAULTS).next().value!;
    const cap = (T2_DEFAULTS.maxNodes * 50) / T2_DEFAULTS.beam;
    const wideBest = searchTurn(game, x.sample, { ...T2_DEFAULTS, beam: 50, maxNodes: cap }, { steps: 0 }).plans[0]!.value;
    const at = (best: number): [number, boolean] => {
      const w = widen(game, x.sample, T2_DEFAULTS, 50, best);
      return [w.gap, w.worse];
    };
    assert.deepEqual(at(wideBest - 0.5), [0.5, true]);
    assert.deepEqual(at(wideBest + 0.5), [-0.5, false]);
    assert.deepEqual(at(wideBest), [0, false]);
  });

  test("a wider beam that finds a better plan: the probe reports that beam's gap and calls the default worse", () => {
    // The default search must end below its cap, so the gap comes from the beam alone: raising the cap at the
    // default beam finds nothing better there.
    const beam = 50;
    const wideParams = { ...T2_DEFAULTS, beam, maxNodes: (T2_DEFAULTS.maxNodes * beam) / T2_DEFAULTS.beam };
    let n = 0;
    for (const x of searchDecisions(game, seedsOf("dev", 1, 0), "hard", T2_DEFAULTS)) {
      if (++n > 200) break;
      const narrow = searchTurn(game, x.sample, T2_DEFAULTS, { steps: 0 });
      if (narrow.capHit) continue;
      const wide = searchTurn(game, x.sample, wideParams, { steps: 0 });
      const gap = wide.plans[0]!.value - narrow.plans[0]!.value;
      if (gap <= 1e-9) continue;
      const raised = searchTurn(game, x.sample, { ...T2_DEFAULTS, maxNodes: wideParams.maxNodes }, { steps: 0 });
      assert.equal(raised.plans[0]!.value, narrow.plans[0]!.value, `seed ${x.seed}: the cap alone changed the best plan`);
      const d = measure(game, x.seed, x.sample, x.decision, x.botMs, T2_DEFAULTS, beam);
      assert.deepEqual({ ...d.wide!, ms: 0 }, { beam, cap: wideParams.maxNodes, gap: Math.round(gap * 1e4) / 1e4, worse: true, capHit: wide.capHit, ms: 0 });
      assert.ok(d.wide!.gap > 0);
      return;
    }
    assert.fail("no search among the first 200 of dev seed 0 where beam 50 finds a better plan than the default");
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
