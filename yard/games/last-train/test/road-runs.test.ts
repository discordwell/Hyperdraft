// The road over whole runs (mechanics/road/): a hundred runs played to their end by a quick player, who answers every stop by a
// roll and wins every fight at once; what stands at the Unknown stops of a chart; and the lines a run could make false.

import { describe, expect, it } from "vitest";
import type { Action, CardUid, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, encSim, createLog, legalActions, mapView, newRun, seed, standOnStop, step } from "../../../packages/core/src/index.ts";
import { rand } from "../../../packages/sim/src/index.ts";
import { story } from "../bible/story.ts";
import { card } from "../content/keys.ts";
import { EVENT_KEYS } from "../content/events/index.ts";
import { MOST_DEALS } from "../content/events/offers.ts";
import { game } from "../content/index.ts";
import type { StartId } from "../content/starts.ts";
import { STARTS, starts } from "../content/starts.ts";
import type { Standing } from "../mechanics/road/chart.ts";
import { rowOfScene } from "../mechanics/road/chart.ts";
import { stopNow, stopsAhead } from "../mechanics/road/index.ts";
import { TRAIN } from "../mechanics/types.ts";
import { fightTrain, runTrain } from "./helpers/chart-walk.ts";
import { between } from "./helpers/road-stops.ts";

const act = (s: GameState, a: Action): GameState => {
  const r = step(game, s, a, { events: false });
  if (!r.ok) throw new Error(`${JSON.stringify(a)} was refused: ${r.rejected.reason}`);
  return r.state;
};

/** The quick player's next act: in a fight every foe at 1 health, a card at it if one can be aimed, or the turn's end; anywhere else, a roll. */
function next(s: GameState, below: (n: number) => number): { readonly state: GameState; readonly action: Action } {
  if (s.screen.screen !== "encounter") {
    const legal = legalActions(game, s).map((l) => l.action);
    if (legal.length === 0) throw new Error(`nothing to do on ${s.screen.screen}, act ${s.run.act} day ${s.run.day}`);
    return { state: s, action: legal[below(legal.length)]! };
  }
  const state = cloneState(s);
  for (const e of encSim({ game, state, log: createLog(false) }).enc.enemies) [e.hp, e.block] = [1, 0];
  state.run.hp = Math.max(state.run.hp, Math.ceil(state.run.maxHp * 0.7));
  const legal = legalActions(game, state).map((l) => l.action);
  return { state, action: legal.find((a) => a.t === "play" && a.target !== null) ?? legal.find((a) => a.t === "endTurn") ?? legal[0]! };
}

/** The name the chart gives the stop she is about to go to, where Ezra sees it. */
const seenAt = (s: GameState, stop: string): string | undefined => mapView(game, s.run)?.stops.find((x) => x.id === stop)?.name;

/** Plays a run to its end. Throws where it stops, goes round, or is not plain JSON. */
function playOut(runSeed: number): { readonly state: GameState; readonly met: readonly string[]; readonly kinds: ReadonlySet<string> } {
  const { below } = rand(runSeed);
  let s = newRun(game, { seed: seed(runSeed), difficulty: runSeed % 2 === 0 ? "hard" : "regular" });
  const kinds = new Set<string>();
  for (let i = 0; i < 4000; i++) {
    if (s.screen.screen === "over") return { state: s, met: runTrain(s).road?.met ?? [], kinds };
    const now = s.screen.screen === "board" ? stopNow(game, s.run) : null;
    if (now !== null) kinds.add(now.key ?? now.kind);
    const { state, action } = next(s, below);
    const knows = (runTrain(s).riders ?? []).includes("ezra");
    const seen = action.t === "travel" && knows ? seenAt(s, action.stop) : undefined;
    const ahead = stopsAhead(game, s.run);
    if (!knows) expect(ahead).toBeNull();
    s = act(state, action);
    // What Ezra said stands there is what stands there.
    const there = seen === undefined ? null : stopNow(game, s.run);
    if (there?.key != null && there.key !== "deal") expect([runSeed, action, seen]).toEqual([runSeed, action, story.scenes.find((x) => x.key === there.key)!.title]);
    // And each choice she was told of is the one she has there, word for word.
    if (there !== null && action.t === "travel") expect([runSeed, action, ahead?.[action.stop]]).toEqual([runSeed, action, { kind: there.kind, key: there.key, ways: there.ways.slice(0, -1).map(({ payload: _p, worth: _w, ...words }) => words) }]);
    if (s.screen.screen !== "encounter") expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  }
  throw new Error(`seed ${runSeed} did not end: act ${s.run.act}, day ${s.run.day}, ${s.screen.screen}`);
}

describe("a hundred whole runs by a quick player", () => {
  it("each ends, no Unknown stop twice in one, and every stop is met in some", { timeout: 240_000 }, () => {
    const met = new Set<string>();
    let won = 0;
    for (let n = 1; n <= 100; n++) {
      const run = playOut(n);
      won += run.state.screen.screen === "over" && run.state.screen.result === "won" ? 1 : 0;
      const keys = run.met.map((m) => m.split("/")[0]!).filter((k) => k !== "deal");
      expect([n, new Set(keys).size]).toEqual([n, keys.length]);
      expect(runTrain(run.state).road?.deals ?? 0).toBeLessThanOrEqual(MOST_DEALS);
      for (const k of run.kinds) met.add(k);
    }
    // The most of them see all three acts to the end of the line, so every stop of them is played.
    expect(won).toBeGreaterThan(90);
    expect([...met].sort()).toEqual([...EVENT_KEYS, "deal", "pickup", "wreck"].sort());
  });
});

// A start that throws, or opens on another hand, is a dead end behind the title's button.
it.each(Object.keys(STARTS) as StartId[])("%s, a fight the title opens by itself, opens on turn 1 with its cards", (id) => {
  for (const difficulty of ["regular", "hard"] as const) {
    const s = starts[id](game, 7, difficulty);
    if (s.screen.screen !== "encounter") throw new Error(`no fight on ${s.screen.screen}`);
    const { turn, piles } = s.screen.enc;
    // Carry On has coupled the first of them.
    const out = [...piles.hand.map((h) => h.uid), ...Object.values(fightTrain(s).cars)].map((uid) => s.run.deck[uid as CardUid]!.card);
    expect([turn, STARTS[id].hand.map(card).filter((c) => !out.includes(c))]).toEqual([1, []]);
  }
});

// The stop kept only what it was dealt, so once she had answered the Sorry Steer the page of his gift stood under the name
// of the stop he had come in place of ("The Offer").
describe("a stop she has answered keeps the name of what stood there", () => {
  /** At an Unknown stop of Act 1's line far enough on for the Sorry Steer, dealt `stands`, with `met` behind her. */
  const lateOn = (stands: Standing, met: string): GameState => {
    const s = between({ act: 1 });
    const map = s.run.map!;
    const late = map.stops.find((x) => x.row === rowOfScene("a1-sorry"))!.id;
    s.run.map = { ...map, stops: map.stops.map((x) => (x.id === late ? { ...x, kind: "unknown" as const, case: null } : x.kind === "unknown" ? { ...x, kind: "water" as const } : x)) };
    s.run.mech = { ...s.run.mech, [TRAIN]: { ...runTrain(s), road: { met: [met], act: 1, stands: { [late]: stands } } } };
    standOnStop({ game, state: s, log: createLog(false) }, "unknown");
    return s;
  };
  const nameOf = (s: GameState): string | undefined => mapView(game, s.run)!.stops.find((x) => x.id === s.run.map!.at)?.name;

  it("whatever it was dealt, and however she answered", () => {
    const stops = [
      { stands: "deal", met: "a1-points/trust", is: "a1-sorry" },
      { stands: "a1-yard", met: "a1-points/on", is: "a1-sorry" },
      // Dealt what she has met already, and so another.
      { stands: "a1-yard", met: "a1-yard/on", is: null },
    ] as const;
    for (const { stands, met, is } of stops) {
      const s = lateOn(stands, met);
      const now = stopNow(game, s.run)!;
      if (is !== null) expect(now.key).toBe(is);
      const { title } = story.scenes.find((x) => x.key === now.key)!;
      expect(nameOf(s)).toBe(title);
      for (const l of legalActions(game, s).filter((x) => x.action.t === "mech" && x.action.payload.startsWith("road:"))) expect([l.key, nameOf(act(s, l.action))]).toEqual([l.key, title]);
    }
  });
});
