// The rooms' optional steps, judged, shown and paid by the cage (A4 r1, the fixer, 2026-12-19; ask A1-optional-steps;
// mechanics/cage/steps.ts). Regression: every Act's steps were data only (content/act{1,2,3}/steps.ts): every case's
// `optional` was null and nothing read the steps, so no step was on any page and none paid (B5.14-optional-pays: "an
// optional objective pays something small"). Each test here fails on the build before the fix: the cases carried no step.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState, LegalAction, RunState } from "../../../packages/core/src/index.ts";
import { caseId, cloneState, createLog, encSim, finishEncounter, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { seedsOf } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { caseDataOf } from "../mechanics/cage/data.ts";
import type { CageState, CageStep } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";

const [DEV] = seedsOf("dev", 1);
const CASE = (key: string): CaseId => caseId(`beast_${key}`);
const stepIn = (key: string): CageStep => caseDataOf(game, CASE(key)).step!;

/** A fight of the case on the plan's first row, at `hp`, with a fight already won (so no run's first choice follows it). */
function fightIn(key: string, hp = 40): GameState {
  const state = cloneState(newRun(game, { seed: seed(DEV!), difficulty: "regular" }));
  const map = state.run.map!;
  const first = map.stops.find((x) => x.row === 0)!;
  map.at = first.id;
  map.taken.push(first.id);
  state.run.hp = hp;
  state.run.closed.push(CASE("lockers"));
  state.run.act = game.content.cases[CASE(key)]!.act;
  startEncounter({ game, state, log: createLog(false) }, { caseId: CASE(key), soured: false, street: { act: state.run.act, day: 1 } });
  return state;
}

/** The fight's cage, set to these cells (each a list of enemy ids) and how many got out; `won` marks the fight won. */
function judged(state: GameState, cells: readonly (readonly string[])[], escaped = 0, won = true): GameState {
  const es = encSim({ game, state, log: createLog(false) });
  const s = es.enc.mech![CAGE] as unknown as CageState;
  s.cells = cells.map((kinds) => ({ heads: kinds.length, kinds, classes: kinds.map(() => "safe" as const), row: 1, hundred: false }));
  s.escaped = escaped;
  if (won) es.enc.outcome = "victory";
  return state;
}

/** The fight judged as `judged` sets it, won and closed: its rewards follow. */
function paid(state: GameState, cells: readonly (readonly string[])[], escaped = 0): GameState {
  judged(state, cells, escaped);
  finishEncounter(encSim({ game, state, log: createLog(false) }));
  return state;
}

/** How many of the cards on the reward page are his to take. */
const picksOf = (state: GameState): number => {
  const o = observe(game, state);
  return o.screen.view === "reward" && o.screen.choice.choice === "card" ? (o.screen.choice.picks ?? 1) : 0;
};
const took = (state: GameState, l: LegalAction): GameState => {
  const r = step(game, state, l.action);
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
};
const choicesOf = (state: GameState): number => (state.screen.screen === "reward" ? state.screen.queue.length + state.screen.later.length : 0);
const blockOf = (run: RunState) => run.mech![CAGE] as unknown as { readonly owed?: { readonly prize: number } };

describe("paying a step as the fight is won", () => {

  // The coordinator, 2026-12-22: choices that come one after another, the earlier ones gone, feel bad. It was a page of other
  // cards, dealt once he had taken one of the first.
  it("a step that pays a card has him take two of the same cards, and none after them", () => {
    const j = stepIn("crates").judge as { readonly thing: string };
    const others = game.content.cases[CASE("crates")]!.enemies.map((x) => x.enemy as string).filter((e) => e !== j.thing);
    const [met, lost] = [paid(fightIn("crates"), [others, [j.thing]]), paid(fightIn("crates"), [[j.thing], others])];
    expect([picksOf(met), picksOf(lost)]).toEqual([2, 1]);
    expect(choicesOf(met)).toBe(choicesOf(lost));
    const cards = Object.keys(met.run.deck).length;
    let s = met;
    for (const left of [1, 0]) {
      const offered = legalActions(game, s).filter((l) => l.action.t === "takeCard");
      s = took(s, offered[0]!);
      expect(legalActions(game, s).filter((l) => l.action.t === "takeCard")).toHaveLength(left === 0 ? 0 : offered.length - 1);
    }
    expect(Object.keys(s.run.deck).length).toBe(cards + 2);
  });
});

describe("a step taken in place of the prize money", () => {
  // Regression (a player, 2026-12-22): the Padded Cell offered 7 health for its 1 prize money, which nobody weighs.
  it("stands in no room of one thing, whose prize money is 1 whatever he does", () => {
    const swaps = Object.values(game.content.cases).filter((c) => caseDataOf(game, c.id).step?.judge.judge === "or-prize");
    expect(swaps.length).toBeGreaterThan(0);
    for (const c of swaps) expect(c.enemies.length + c.waves.reduce((n, w) => n + w.enemies.length, 0), c.name).toBeGreaterThan(1);
  });

  const won = (): GameState => {
    const room = game.content.cases[CASE("barricade")]!.enemies.map((x) => x.enemy as string);
    return paid(fightIn("barricade"), [room]);
  };

  // Regression (read in the code, 2026-12-23): taking it kept the cells and the money alone. Under Same Again Porridge the
  // cards already gone made no starter better in the next fight, and under Shush Storage nobody shut in was asleep in it.
  it("taking it leaves all the fight carries on to the next one as it was", () => {
    const state = won();
    const carried = { last: ["beast_moth"], better: 2 };
    Object.assign(state.run.mech![CAGE] as object, carried);
    const before = blockOf(state.run) as { readonly cells?: unknown };
    const offer = legalActions(game, state).find((l) => l.action.t === "mech")!;
    const r = step(game, state, offer.action);
    if (!r.ok) throw new Error("refused");
    expect(blockOf(r.state.run)).toMatchObject({ ...carried, cells: before.cells });
    expect(blockOf(r.state.run).owed).toBeUndefined();
  });
});

// Regression for core's map (run/map.ts travel): a stop of a kind dealt as it is entered dealt its case again on entry,
// over one a module had dealt there before, so the Fight a tip named was not the fight met there.
describe("a Fight named on the plan before it is entered", () => {
  it("is the fight met there", () => {
    const state = cloneState(newRun(game, { seed: seed(DEV!), difficulty: "regular" }));
    const map = state.run.map!;
    const first = map.stops.find((x) => x.kind === "fight" && x.case === null && x.row > 0);
    const from = first === undefined ? undefined : map.stops.find((x) => x.row === first.row - 1 && x.to.includes(first.id));
    if (first === undefined || from === undefined) throw new Error("the seed's plan has no Fight past its first row");
    map.at = from.id;
    map.taken.push(from.id);
    const named = game.content.cases[CASE("prizes")]!.id;
    map.dealt = { [first.id]: named };
    state.screen = { screen: "board" };
    const go = legalActions(game, state).find((l) => l.action.t === "travel" && l.action.stop === first.id)!;
    const r = step(game, state, go.action);
    if (!r.ok || r.state.screen.screen !== "encounter") throw new Error("no fight");
    expect(r.state.screen.enc.caseId).toBe(named);
  });
});
