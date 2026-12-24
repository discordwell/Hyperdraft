// The road's pages as they are drawn: the chart that holds still under an answer, and the beacons that burn only once lit.

import { expect, it } from "vitest";
import { renderState } from "../../../../packages/shell/node/sweep.tsx";
import { cuesOf } from "../../../../packages/shell/src/game.ts";
import type { ActNo, GameState, MapStop } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, legalAction, makeMap, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { choiceAt } from "../../mechanics/road.ts";
import { WICK } from "../../mechanics/kinds.ts";
import { cues } from "../beats.tsx";
import client from "../index.tsx";
import { NAME, OVER_STOP, lightSaid, pointedAt, spotsOf } from "../road/chart.tsx";
import { gotBy } from "../slice.tsx";

const act = (state: GameState, key: string): GameState => {
  const result = step(game, state, legalAction(game, state, key)!.action);
  if (!result.ok) throw new Error(result.rejected.reason);
  return result.state;
};
const draw = (state: GameState): string => renderState(client, state, [1728, 934]);

/** A run on an act's chart, standing on the first stop that answers, over as many seeds as it takes; its lantern out. */
function standing(on: ActNo, find: (stop: MapStop, state: GameState) => boolean): GameState {
  for (let n = 1; n <= 200; n++) {
    const state = act(newRun(game, { seed: seed(n), difficulty: "hard" }), "leaveRelic");
    state.run.act = on;
    state.run.map = makeMap(game, state.run, on);
    const stop = state.run.map.stops.find(s => find(s, state));
    if (stop === undefined) continue;
    const way = [stop.id];
    for (let id = stop.id; ;) { const from = state.run.map.stops.find(s => s.to.includes(id)); if (from === undefined) break; way.unshift(from.id); id = from.id; }
    state.run.map = { ...state.run.map, at: stop.id, taken: way };
    return state;
  }
  throw new Error("no chart has it");
}

it("keeps every stop where it stood when an answer opens the whole next row", () => {
  const spots = (html: string) => [...html.matchAll(/<(?:div|button)[^>]*data-stop="[^"]*"[^>]*>/g)].map(([tag]) => [/data-stop="([^"]*)"/.exec(tag)![1], /left:[^;]*;top:[^;]*/.exec(tag)![0]]);
  const state = standing(2, (s, st) => choiceAt(st.run, s)?.id === "moths" && s.to.length < st.run.map!.stops.filter(x => x.row === s.row + 1).length);
  const there = act(structuredClone(state), "mech:wick:fly");
  // The same stops with nothing opened, as the chart stood before the answer.
  const still = structuredClone(there);
  still.run.map = { ...there.run.map!, stops: state.run.map!.stops };
  const drawn = spots(draw(there));
  expect(drawn).toHaveLength(state.run.map!.stops.length);
  expect(drawn).toEqual(spots(draw(still)));
  expect(observe(game, there).legal.length).toBeGreaterThan(observe(game, still).legal.length);
});

it("is pointed at only once the mouse has moved", () => {
  const target = { closest: () => ({ dataset: { stop: "3b" } }) } as unknown as EventTarget;
  expect(pointedAt({ movementX: 0, movementY: 0, target }, null)).toBeNull();
  expect(pointedAt({ movementX: 2, movementY: 0, target }, null)).toBe("3b");
  expect(pointedAt({ movementX: 0, movementY: 1, target: { closest: () => null } as unknown as EventTarget }, "3b")).toBeNull();
});

/** The run as a fight at a stop has been won. */
function won(find: (stop: MapStop) => boolean): GameState {
  let state = standing(1, find);
  const map = state.run.map!;
  state.run.map = { ...map, at: map.taken.at(-2)!, taken: map.taken.slice(0, -1) };
  state.run.day = map.taken.length;
  state = act(state, `travel:${map.at!}`);
  for (let i = 0; i < 60 && state.screen.screen === "encounter"; i++) {
    state.run.hp = state.run.maxHp;
    for (const foe of state.screen.enc.enemies) { foe.hp = 1; foe.block = 0; }
    const { legal } = observe(game, state);
    state = act(state, (legal.find(l => l.action.t === "play" && l.action.target !== null) ?? legal.find(l => l.action.t === "endTurn") ?? legal[0]!).key);
  }
  expect(state.screen.screen).toBe("reward");
  return state;
}
const reward = (find: (stop: MapStop) => boolean): string => draw(won(find));

it("lights this act's beacon behind a reward only once its keeper is beaten", () => {
  expect(reward(s => s.kind === LAST_STOP)).toContain('class="beacon-beam"');
  expect(reward(s => s.kind === "fight" && s.row >= 6)).not.toContain('class="beacon-beam"');
});

// Filmed 2026-12-23: the last card of an act stood for 400 ms after the press, while "+19" came up over Pip on the page about to go.
it("lets the last card of an act go at the press, and says what the next coast healed on its chart", () => {
  let state = won(s => s.kind === LAST_STOP);
  state.run.hp = 31;
  for (let i = 0; i < 6 && state.run.act === 1; i++) {
    const before = client.engine.observe(state), last = client.engine.legal(before).at(-1)!, result = client.engine.step(state, last.key);
    if (!result.ok) throw new Error(result.reason);
    const after = client.engine.observe(result.state), at = { before, obs: after, view: { encounter: null }, level: "full" } as unknown as Parameters<typeof cues.beats>[1];
    state = result.state;
    if (after.run.act === 1) { expect(gotBy({ before, after })).toBeNull(); continue; }
    expect(after.run.hp).toBeGreaterThan(31);
    expect(gotBy({ before, after })).toBe(`+${after.run.hp - 31} health`);
    expect(cuesOf(result.log).flatMap(cue => cues.beats(cue, at)).filter(b => b.beat === "heal")).toEqual([]);
    return;
  }
  throw new Error("the act does not end");
});

it("the chart says what the dark costs past Act 1, and promises no light to a lantern that never stays lit", () => {
  const at = (act: number, lit: number, dark = false, never = false, short = true) => lightSaid({ act, lit, dark, all: false, road: { reach: 3, never, short } });
  expect([at(1, 0), at(1, 1), at(1, 0, false, true)]).toEqual([null, null, null]);
  const said = (...of: Parameters<typeof at>) => { const told = at(...of)!; return [told.sums.map(([sign, n]) => `${sign} ${n ?? ""}`.trim()).join(", "), `${told.title}. ${told.line}`]; };
  expect(said(1, 0, true)).toEqual(["dark", "Your lantern is out. Win with 1 energy left and it shows what waits in the dark water."]);
  expect(said(2, 0)).toEqual(["dark, foe, flame, draw \u22121", "Your lantern is out. You start with 1 card fewer, foes with Flame. Win with 1 energy left and it is lit."]);
  expect(said(2, 0, false, false, false)).toEqual(["dark, foe, flame", "Your lantern is out. Foes start with Flame. Win with 1 energy left and it is lit."]);
  expect(at(2, 0, true, true)).toBeNull();
  expect(said(3, 2, true)).toEqual(["lantern, ahead 3", "Your lantern. It shows the next 3 rows."]);
});

// From the pictures of a run played by mouse, 2026-12-23: with four ways out of the harbour the first of them stood on the coast's name, and Pip then hid it.
it("lays no stop of a chart, and no Pip on one, over the coast's name, and keeps a row's stops apart", () => {
  const over: string[] = [], close: string[] = [];
  for (const on of [1, 2, 3] as const) for (let n = 1; n <= 60; n++) for (const wide of [1728, 1360]) {
    const state = act(newRun(game, { seed: seed(n), difficulty: "hard" }), "leaveRelic");
    state.run.act = on;
    const map = observe(game, { ...state, run: { ...state.run, map: makeMap(game, state.run, on) } }).run.map!, spots = spotsOf(map, n, wide);
    for (const s of map.stops) {
      const { x, y } = spots[s.id]!;
      if (x - 46 < NAME.right && y - OVER_STOP < NAME.foot) over.push(`${on}:${n} at ${wide}: ${s.id} ${Math.round(x)},${Math.round(y)}`);
      for (const t of map.stops) if (t.row === s.row && t.col === s.col + 1 && spots[t.id]!.y - y < 84) close.push(`${on}:${n}: ${s.id} ${t.id}`);
    }
  }
  expect(over).toEqual([]);
  expect(close).toEqual([]);
});

// Seen 2026-12-23: Pip stood on the chart with his lantern burning, over the words "Your lantern is out".
it("Pip's lantern on the chart burns only while the run's does", () => {
  const state = standing(1, s => s.row === 1 && s.kind === "fight"), lamp = (lit: number): string => /data-region="pip-mark"[^>]*/.exec(draw({ ...state, run: { ...state.run, mech: { ...state.run.mech, [WICK]: { lit, last: lit > 0 ? "lit" : "out" } } } }))![0];
  expect(lamp(0)).toContain('data-lamp="out"');
  expect(lamp(2)).not.toContain("data-lamp");
});

// Regression (a stranger, 2026-12-23): a third board, "A warm bed, −10 buttons, +23", stood beside "Rest, +23" and was read as the same for more.
it("sells the warm bed as the shop sells things, apart from the cove's two answers", () => {
  const state = standing(1, (s) => s.kind === "cove");
  Object.assign(state.run, { hp: 20, maxHp: 64, gold: 100, day: state.run.map!.stops.find((s) => s.id === state.run.map!.at)!.row + 1 });
  const page = (at: GameState) => {
    const html = draw(at), bed = /<button[^>]*data-control="bed".*?<\/button>/s.exec(html)?.[0];
    return { bed, asks: ["rest", "study"].map((what) => html.includes(`data-control="${what}"`)) };
  };
  const before = page(state), after = page(act(state, "mech:wick:bed"));
  expect(before.bed).toMatch(/You still rest or practise after it/);
  expect(before.bed).not.toContain("−");
  expect(before.asks).toEqual([true, true]);
  expect(after).toEqual({ bed: undefined, asks: [true, true] });
});

// The chart is a modelled sea (road/skin/relief), and every kind of stop stands on it as a thing of its own: a kind without
// one would stand there as a fight.
it("has a thing of its own for every kind of stop a map has", async () => {
  const { thingOf } = await import("../road/skin/relief/things.ts"), kinds = Object.keys(game.content.map!.kinds).filter((kind) => kind !== LAST_STOP), fight = thingOf("fight");
  expect(kinds.filter((kind) => kind !== "fight" && thingOf(kind) === fight)).toEqual([]);
});
