// Honest samples (player agents, unit U1): a map binds every stop's case as the act starts and names it only where its
// kind is named or the player has been, so a sample must not carry the case of an unnamed stop ahead. Before U1 every
// sample kept them (core publicSample redraws only what a fight hides), and P4's lookahead and the fit's labels fought
// the true case at every such stop. Here two runs that differ only in such a case must give the same samples and the
// same decision, and a sample's map must look just as the true one does.

import { describe, expect, it } from "vitest";
import type { CaseDef, CaseId, Game, GameState, MapRules, MapState, MapStop } from "@yard/core";
import { LAST_STOP, caseId, legalAction, mapFaults, mapView, newRun, observe, publicSample, seed, step } from "@yard/core";
import type { PublicModel } from "../src/index.ts";
import { BOT_DEFAULTS, LOOKAHEAD_DEFAULTS, LookaheadBot, SearchBot, determinize, honestSample, mix, optionValues, publicKey, publicModel, rolloutBot, unnamedStops } from "../src/index.ts";
import { SCAFFOLD_PREFIX, game as base } from "../../../games/stub-map/content/index.ts";
import { game as plan } from "../../../games/stub-map/content/plan.ts";
import { game as delve } from "../../../games/delve/content/index.ts";
import { noir } from "@yard/content-noir";

const id = (key: string): CaseId => caseId(`${SCAFFOLD_PREFIX}${key}`);
const pair = base.content.cases[id("pair")]!;
const first = base.content.cases[id("first")]!;

/** A fight like `from` under a new id, against `foes` of the scaffold's dummy. */
const fight = (from: CaseDef, key: string, foes: number, over: Partial<CaseDef> = {}): CaseDef => ({ ...from, id: id(key), name: key, enemies: Array.from({ length: foes }, () => from.enemies[0]!), ...over });

/** The map's fixture pack with these cases added and these kinds of stop, one row of stops before the last fight. */
function gameOf(cases: readonly CaseDef[], kinds: MapRules["kinds"], rules: Partial<MapRules> = {}): Game {
  const map: MapRules = { kinds, last: { word: "Last fight" }, rows: 1, width: [2, 2], ...rules };
  return { ...base, content: { ...base.content, cases: { ...base.content.cases, ...Object.fromEntries(cases.map((c) => [c.id, c])) }, map } };
}

const stop = (sid: string, row: number, col: number, kind: string, kase: CaseId | null, to: string[]): MapStop => ({ id: sid, row, col, kind, case: kase, to });
const last = (row: number): MapStop => stop(`${row + 1}a`, row, 0, LAST_STOP, null, []);

/** A run of `game` on the board before the first row of this hand-made map. */
function board(game: Game, stops: readonly MapStop[], over: Partial<MapState> = {}): GameState {
  const s = newRun(game, { seed: seed(7), difficulty: "regular" });
  expect(s.screen.screen).toBe("board");
  return { ...s, run: { ...s.run, map: { act: 1, stops, at: null, taken: [], passed: [], ...over } } };
}

/** The samples publicModel handed out before U1: core's publicSample alone, the map's cases as they were made. */
function asBefore(game: Game, truth: GameState): PublicModel {
  const key = publicKey(truth);
  return { game, key, sample: (k) => determinize(game, truth, mix(key, k)) };
}

const caseAt = (s: GameState, sid: string): CaseId | null => s.run.map!.stops.find((x) => x.id === sid)!.case;

// Two harder fights that look alike on the map, one a dummy alone and one six of them, and a plain fight of three.
const soft = fight(pair, "soft", 1);
const gang = fight(pair, "gang", 6);
const trio = fight(first, "trio", 3);
const fork = gameOf([soft, gang, trio], {
  hard: { does: { does: "fight", tier: "elite", cases: [soft.id, gang.id] }, word: "Hard fight", weight: 1 },
  plain: { does: { does: "fight", tier: "normal", cases: [trio.id] }, word: "Fight", weight: 1 },
});
/** The fork with `hard` behind 1a: the hard fight or the plain one, then the last fight. */
const forkAt = (hard: CaseDef): GameState => board(fork, [stop("1a", 0, 0, "hard", hard.id, ["2a"]), stop("1b", 0, 1, "plain", trio.id, ["2a"]), last(1)]);

describe("an unnamed stop's case is not in the samples", () => {
  const a = forkAt(gang);
  const b = forkAt(soft);

  it("two runs that differ only in the case of an unnamed stop look the same and give the same samples", () => {
    expect(JSON.stringify(observe(fork, a))).toBe(JSON.stringify(observe(fork, b)));
    for (let k = 0; k < 8; k++) expect(JSON.stringify(publicModel(fork, b).sample(k)), `sample ${k}`).toBe(JSON.stringify(publicModel(fork, a).sample(k)));
    // Before U1 they did not: each sample held its run's own case at 1a.
    expect(caseAt(asBefore(fork, a).sample(0), "1a")).toBe(gang.id);
    expect(caseAt(asBefore(fork, b).sample(0), "1a")).toBe(soft.id);
  });

  it("P4 weighs the fork the same on both, where the case behind 1a decided it before", () => {
    const p = { ...LOOKAHEAD_DEFAULTS, kinds: ["board" as const] };
    const options = observe(fork, a).legal.filter((l) => l.action.t === "travel").map((l) => l.action);
    expect(options).toHaveLength(2);
    const values = (s: GameState, model: (g: Game, s: GameState) => PublicModel) => optionValues(fork, model(fork, s), options, rolloutBot(fork, BOT_DEFAULTS, p), p).map((v) => v.values);
    const decide = (s: GameState, model: (g: Game, s: GameState) => PublicModel) => new LookaheadBot(fork, BOT_DEFAULTS, p).decide(observe(fork, s), model(fork, s)).key;
    expect(values(b, publicModel)).toEqual(values(a, publicModel));
    expect(decide(b, publicModel)).toBe(decide(a, publicModel));
    // The fixture has teeth: on the samples as they were, six dummies behind 1a sent P4 the other way.
    expect(decide(a, asBefore)).toBe("travel:1b");
    expect(decide(b, asBefore)).toBe("travel:1a");
  });

  it("each sample draws the case again: the stop holds either look-alike, the same one for the same sample", () => {
    const held = new Set(Array.from({ length: 16 }, (_, k) => caseAt(publicModel(fork, a).sample(k), "1a")));
    expect(held).toEqual(new Set([soft.id, gang.id]));
    expect(JSON.stringify(publicModel(fork, a).sample(3))).toBe(JSON.stringify(publicModel(fork, a).sample(3)));
    // The plain fight's pool holds one case: it stays.
    for (let k = 0; k < 8; k++) expect(caseAt(publicModel(fork, a).sample(k), "1b")).toBe(trio.id);
  });
});

describe("a sample's map looks as the true one does", () => {
  const marked = (key: string, mark: string) => fight(pair, key, 2, { marks: [mark] });
  const [clawsA, clawsB, teeth] = [marked("claws_a", "claws"), marked("claws_b", "claws"), marked("teeth", "teeth")];
  const kinds = (named: boolean): MapRules["kinds"] => ({
    hard: { does: { does: "fight", tier: "elite", cases: [clawsA.id, clawsB.id, teeth.id] }, word: "Hard fight", weight: 1 },
    plain: { does: { does: "fight", tier: "normal", cases: [first.id, trio.id] }, word: "Fight", weight: 1, ...(named ? { named: true as const } : {}) },
  });

  it("deals a case only in place of one that shows the same marks", () => {
    const g = gameOf([clawsA, clawsB, teeth, trio], kinds(false), { rows: 2 });
    const truth = board(g, [stop("1a", 0, 0, "hard", teeth.id, ["2a"]), stop("1b", 0, 1, "hard", clawsA.id, ["2a"]), stop("2a", 1, 0, "plain", trio.id, ["3a"]), last(2)]);
    const seen = new Set<CaseId | null>();
    for (let k = 0; k < 16; k++) {
      const s = publicModel(g, truth).sample(k);
      expect(JSON.stringify(mapView(g, s.run))).toBe(JSON.stringify(mapView(g, truth.run)));
      expect(caseAt(s, "1a")).toBe(teeth.id);
      seen.add(caseAt(s, "1b"));
    }
    expect(seen).toEqual(new Set([clawsA.id, clawsB.id]));
  });

  it("keeps the case of a stop its kind names, and of every stop behind the player", () => {
    const g = gameOf([clawsA, clawsB, teeth, trio], kinds(true), { rows: 2 });
    const stops = [stop("1a", 0, 0, "hard", clawsA.id, ["2a"]), stop("1b", 0, 1, "hard", clawsB.id, ["2a"]), stop("2a", 1, 0, "plain", trio.id, ["3a"]), last(2)];
    const truth = board(g, stops, { at: "1a", taken: ["1a"], passed: ["1b"] });
    expect(unnamedStops(g, truth.run)).toEqual([]);
    for (let k = 0; k < 8; k++) expect(publicModel(g, truth).sample(k).run.map!.stops).toEqual(stops);
  });

  it("deals each case once a round, as the map does, and never below its own row", () => {
    const [x, y, low] = [fight(pair, "x", 2), fight(pair, "y", 2), fight(pair, "low", 2)];
    const g = gameOf([x, y, low], { hard: { does: { does: "fight", tier: "elite", cases: [x.id, y.id, low.id] }, word: "Hard fight", weight: 1 } }, { rows: 3, caseRows: { [low.id]: 2 } });
    const truth = board(g, [stop("1a", 0, 0, "hard", x.id, ["2a"]), stop("1b", 0, 1, "hard", y.id, ["2a"]), stop("2a", 1, 0, "hard", x.id, ["3a"]), stop("3a", 2, 0, "hard", low.id, ["4a"]), last(3)]);
    const atThree = new Set<CaseId | null>();
    for (let k = 0; k < 16; k++) {
      const s = publicModel(g, truth).sample(k);
      expect(caseAt(s, "1a")).not.toBe(caseAt(s, "1b"));
      expect([caseAt(s, "1a"), caseAt(s, "1b"), caseAt(s, "2a")]).not.toContain(low.id);
      atThree.add(caseAt(s, "3a"));
    }
    expect(atThree.size).toBeGreaterThan(1);
  });

  it("keeps a road from meeting one case twice where the game asks it", () => {
    const [x, y] = [fight(pair, "x", 2), fight(pair, "y", 2)];
    const g = gameOf([x, y], { hard: { does: { does: "fight", tier: "elite", cases: [x.id, y.id] }, word: "Hard fight", weight: 1 } }, { rows: 2, once: true });
    // Dealt round by round alone, 2a could take the case 1a took, and 2b the one 1b took: one road would meet it twice.
    const truth = board(g, [stop("1a", 0, 0, "hard", x.id, ["2a"]), stop("1b", 0, 1, "hard", y.id, ["2b"]), stop("2a", 1, 0, "hard", y.id, ["3a"]), stop("2b", 1, 1, "hard", x.id, ["3a"]), last(2)]);
    for (let k = 0; k < 16; k++) {
      const s = publicModel(g, truth).sample(k);
      expect(caseAt(s, "1a")).not.toBe(caseAt(s, "2a"));
      expect(caseAt(s, "1b")).not.toBe(caseAt(s, "2b"));
    }
  });

  it("on the map's settled plan, every sample of a run shows the same map and keeps the generator's promises", () => {
    let redrawn = 0;
    for (let s = 1; s <= 12; s++) {
      let truth = newRun(plan, { seed: seed(s), difficulty: "hard" });
      const walker = new SearchBot(plan, BOT_DEFAULTS, true);
      for (let i = 0; i < 200 && truth.screen.screen !== "over" && truth.run.act === 1; i++) {
        if (truth.screen.screen === "board") {
          const shown = JSON.stringify(mapView(plan, truth.run));
          for (let k = 0; k < 2; k++) {
            const sample = publicModel(plan, truth).sample(k);
            expect(JSON.stringify(mapView(plan, sample.run)), `seed ${s} step ${i}`).toBe(shown);
            expect(mapFaults(plan, sample.run.map!)).toEqual(mapFaults(plan, truth.run.map!));
            if (sample.run.map!.stops.some((x, j) => x.case !== truth.run.map!.stops[j]!.case)) redrawn++;
          }
        }
        const d = walker.decide(observe(plan, truth), publicModel(plan, truth));
        const r = step(plan, truth, legalAction(plan, truth, d.key)!.action, { events: false });
        if (!r.ok) throw new Error("refused");
        truth = r.state;
      }
    }
    // The plan's three hard fights look alike: the samples deal them again.
    expect(redrawn).toBeGreaterThan(20);
  });
});

describe("a deal keeps what a module draws from the map", () => {
  // Delve draws the event at a stop from a hash of the whole map, its unnamed cases among them (games/delve/mechanics/
  // course/events.ts `mapSeed`). A deal that changed the hash changed the event on the screen, and P4's lookahead met an
  // option the sample did not list (delve's room-waves test: "lookahead option mech was rejected").
  it("at delve's event stop, every sample looks as the run does and lists every option the run lists", () => {
    let checked = 0;
    for (let s = 1000773; s <= 1000780 && checked === 0; s++) {
      let truth = newRun(delve, { seed: seed(s), difficulty: "hard" });
      const walker = new SearchBot(delve, BOT_DEFAULTS, true);
      for (let i = 0; i < 4000 && truth.screen.screen !== "over" && checked === 0; i++) {
        const obs = observe(delve, truth);
        const here = truth.run.map?.stops.find((x) => x.id === truth.run.map?.at);
        if (truth.screen.screen === "board" && here !== undefined && delve.content.map!.kinds[here.kind]?.does.does === "event" && obs.legal.some((l) => l.action.t === "mech") && unnamedStops(delve, truth.run).length > 0) {
          const samples = Array.from({ length: 8 }, (_, k) => publicModel(delve, truth).sample(k));
          for (const sample of samples) {
            expect(JSON.stringify(observe(delve, sample))).toBe(JSON.stringify(obs));
            for (const l of obs.legal) expect(legalAction(delve, sample, l.key), l.key).not.toBeNull();
          }
          expect(samples.some((x) => x.run.map!.stops.some((st, j) => st.case !== truth.run.map!.stops[j]!.case))).toBe(true);
          checked++;
        }
        const d = walker.decide(obs, publicModel(delve, truth));
        const r = step(delve, truth, legalAction(delve, truth, d.key)!.action, { events: false });
        if (!r.ok) throw new Error("refused");
        truth = r.state;
      }
    }
    expect(checked).toBe(1);
  });
});

describe("where the map names every case it holds, or there is no map", () => {
  it("a sample is core's public sample, unchanged", () => {
    const g = gameOf([trio], { plain: { does: { does: "fight", tier: "normal", cases: [first.id, trio.id] }, word: "Fight", weight: 1, named: true } });
    const named = board(g, [stop("1a", 0, 0, "plain", trio.id, ["2a"]), stop("1b", 0, 1, "plain", first.id, ["2a"]), last(1)]);
    const lead = newRun(noir, { seed: seed(11), difficulty: "regular" });
    for (const [game, s] of [[g, named], [noir, lead]] as const) {
      for (let k = 0; k < 4; k++) expect(JSON.stringify(honestSample(game, s, seed(k + 1)))).toBe(JSON.stringify(publicSample(game, s, seed(k + 1))));
    }
  });
});
