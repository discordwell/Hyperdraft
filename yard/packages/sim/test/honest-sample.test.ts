// A test player decides only from what a person at the page can see. The map binds the case of every stop as an act starts
// and names it only where its kind is named or the player has been. 2026-12-21: every sample a player thought with held the
// true case of each unnamed stop ahead, so it chose its way by fights nobody could know of.

import { expect, it } from "vitest";
import type { CaseDef, CaseId, Game, GameState, MapRules, MapStop } from "@yard/core";
import { LAST_STOP, caseId, legalAction, mapFaults, mapView, newRun, observe, seed, step } from "@yard/core";
import type { Decision } from "../src/index.ts";
import { BOT_DEFAULTS, LOOKAHEAD_DEFAULTS, LookaheadBot, SearchBot, optionValues, publicModel, rolloutBot, unnamedStops } from "../src/index.ts";
import { SCAFFOLD_PREFIX, game as base } from "../../../games/stub-map/content/index.ts";
import { game as plan } from "../../../games/stub-map/content/plan.ts";
import { game as delve } from "../../../games/delve/content/index.ts";

const id = (key: string): CaseId => caseId(`${SCAFFOLD_PREFIX}${key}`);
const pair = base.content.cases[id("pair")]!;
const fight = (key: string, foes: number, marks?: readonly string[]): CaseDef => ({ ...pair, id: id(key), name: key, enemies: Array.from({ length: foes }, () => pair.enemies[0]!), ...(marks === undefined ? {} : { marks }) }) as CaseDef;

/** The map's fixture with these fights behind its hard stops, and a plain one of three. */
function gameOf(hard: readonly CaseDef[]): Game {
  const trio = fight("trio", 3);
  const kinds: MapRules["kinds"] = {
    hard: { does: { does: "fight", tier: "elite", cases: hard.map((c) => c.id) }, word: "Hard fight", weight: 1 },
    plain: { does: { does: "fight", tier: "normal", cases: [trio.id] }, word: "Fight", weight: 1 },
  };
  return { ...base, content: { ...base.content, cases: { ...base.content.cases, ...Object.fromEntries([...hard, trio].map((c) => [c.id, c])) }, map: { kinds, last: { word: "Last fight" }, rows: 1, width: [2, 2] } } };
}
/** A run on the board before two stops, 1a and 1b, with these cases behind them, and then the last fight. */
function forkOf(game: Game, a: CaseDef, b: CaseDef | null): GameState {
  const stop = (sid: string, col: number, c: CaseDef | null): MapStop => ({ id: sid, row: 0, col, kind: c === null ? "plain" : "hard", case: c?.id ?? id("trio"), to: ["2a"] });
  const s = newRun(game, { seed: seed(7), difficulty: "regular" });
  return { ...s, run: { ...s.run, map: { act: 1, stops: [stop("1a", 0, a), stop("1b", 1, b), { id: "2a", row: 1, col: 0, kind: LAST_STOP, case: null, to: [] }], at: null, taken: [], passed: [] } } };
}
const caseAt = (s: GameState, sid: string): CaseId | null => s.run.map!.stops.find((x) => x.id === sid)!.case;

it("two runs that differ only in the case of an unnamed stop look the same, give the same samples, and are played the same", () => {
  // Two hard fights that look alike on the map, one a dummy alone and one six of them.
  const [soft, gang] = [fight("soft", 1), fight("gang", 6)];
  const game = gameOf([soft, gang]);
  const [a, b] = [forkOf(game, gang, null), forkOf(game, soft, null)];
  expect(observe(game, a)).toEqual(observe(game, b));
  for (let k = 0; k < 8; k++) expect(publicModel(game, b).sample(k), `sample ${k}`).toEqual(publicModel(game, a).sample(k));
  const p = { ...LOOKAHEAD_DEFAULTS, kinds: ["board" as const] };
  const options = observe(game, a).legal.filter((l) => l.action.t === "travel").map((l) => l.action);
  const [ofA, ofB] = [a, b].map((s) => ({
    values: optionValues(game, publicModel(game, s), options, rolloutBot(game, BOT_DEFAULTS, p), p).map((v) => v.values),
    key: new LookaheadBot(game, BOT_DEFAULTS, p).decide(observe(game, s), publicModel(game, s)).key,
  }));
  expect(options).toHaveLength(2);
  expect(ofB).toEqual(ofA);
});

it("a sample deals a stop only a case that shows the same marks as the true one", () => {
  const [clawsA, clawsB, teeth] = [fight("claws_a", 2, ["claws"]), fight("claws_b", 2, ["claws"]), fight("teeth", 2, ["teeth"])];
  const game = gameOf([clawsA, clawsB, teeth]);
  const truth = forkOf(game, teeth, clawsA);
  const samples = Array.from({ length: 16 }, (_, k) => publicModel(game, truth).sample(k));
  for (const s of samples) expect([mapView(game, s.run), caseAt(s, "1a")]).toEqual([mapView(game, truth.run), teeth.id]);
  expect(new Set(samples.map((s) => caseAt(s, "1b")))).toEqual(new Set([clawsA.id, clawsB.id]));
});

/** Plays a run by the greedy player as long as `see` says to, and shows it each state. */
function walk(game: Game, runSeed: number, see: (s: GameState) => boolean): void {
  const player = new SearchBot(game, BOT_DEFAULTS, true);
  let s = newRun(game, { seed: seed(runSeed), difficulty: "hard" });
  for (let i = 0; i < 4000 && s.screen.screen !== "over" && see(s); i++) {
    const d: Decision = player.decide(observe(game, s), publicModel(game, s));
    const r = step(game, s, legalAction(game, s, d.key)!.action, { events: false });
    if (!r.ok) throw new Error("refused");
    s = r.state;
  }
}
const dealtAgain = (sample: GameState, truth: GameState): boolean => sample.run.map!.stops.some((x, j) => x.case !== truth.run.map!.stops[j]!.case);

it("on a whole map every sample shows the map the run shows, and keeps the promises the map was made by", () => {
  let again = 0;
  for (const runSeed of [1, 2, 3, 4]) {
    walk(plan, runSeed, (truth) => {
      if (truth.screen.screen === "board") {
        const sample = publicModel(plan, truth).sample(0);
        expect(mapView(plan, sample.run)).toEqual(mapView(plan, truth.run));
        expect(mapFaults(plan, sample.run.map!)).toEqual(mapFaults(plan, truth.run.map!));
        if (dealtAgain(sample, truth)) again++;
      }
      return truth.run.act === 1;
    });
  }
  expect(again).toBeGreaterThan(5);
});

// 2026-12-21: Delve! draws the event at a stop from the whole map, its unnamed cases among them, so a sample that dealt those
// again stood before another event, and the player chose what the run did not offer.
it("at an event drawn from the map, every sample looks as the run does and lists every way the run lists", () => {
  let checked = false;
  for (let runSeed = 1000773; runSeed <= 1000780 && !checked; runSeed++) {
    walk(delve, runSeed, (truth) => {
      const obs = observe(delve, truth), map = truth.run.map;
      const here = map?.stops.find((x) => x.id === map.at);
      if (truth.screen.screen !== "board" || here === undefined || delve.content.map!.kinds[here.kind]?.does.does !== "event" || !obs.legal.some((l) => l.action.t === "mech") || unnamedStops(delve, truth.run).length === 0) return true;
      const samples = Array.from({ length: 8 }, (_, k) => publicModel(delve, truth).sample(k));
      for (const s of samples) {
        expect(observe(delve, s)).toEqual(obs);
        for (const l of obs.legal) expect(legalAction(delve, s, l.key), l.key).not.toBeNull();
      }
      expect(samples.some((s) => dealtAgain(s, truth))).toBe(true);
      checked = true;
      return false;
    });
  }
  expect(checked).toBe(true);
});
