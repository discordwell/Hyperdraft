// The rooms the tests walk into: any room's fight as a run enters it, the page it pays on, and SCP-3125's two fights by the engine's own steps from the gate's save.

import { type CaseId, caseId, cloneState, createLog, encSim, finishEncounter, type GameState, LAST_STOP, newRun, seed, startEncounter } from "../../../../packages/core/src/index.ts";
import { GATE_DECKS } from "../../content/gate-decks.ts";
import { game } from "../../content/index.ts";
import { CAGE, type CageState } from "../../mechanics/types.ts";
import { edit, putIn } from "../../test/helpers/cage-fixture.ts";
import { BOSSES_LATER } from "../acts.ts";
import { beforeGate } from "../gate.ts";
import client from "../index.tsx";
import type { BeastState } from "../shape.tsx";

export const room = (key: string): CaseId => caseId(`beast_${key}`);
/** A room's fight on its first turn, in the act the room is in; `opens`: the run's first, with the lockers to come. */
export function inRoom(key: string, hp = 40, opens = false): GameState {
  const state = cloneState(newRun(game, { seed: seed(7), difficulty: "regular" })), { act, tier } = game.content.cases[room(key)]!;
  const at = state.run.map!.stops.find((x) => (tier === "boss" ? x.kind === LAST_STOP : x.row === 0))!.id;
  Object.assign(state.run.map!, { at, taken: [at] });
  if (!opens) state.run.closed.push(room("lockers"));
  Object.assign(state.run, { act, hp });
  startEncounter({ game, state, log: createLog(false) }, { caseId: room(key), soured: false, street: { act, day: 1 } });
  return state;
}
/** The page a room's fight pays on, won with everything in it shut behind one door; `opens`: the run's first, with the lockers to come. */
export function wonIn(key: string, hp = 40, opens = false): GameState {
  const state = inRoom(key, hp, opens);
  const es = encSim({ game, state, log: createLog(false) }), kinds = es.enc.enemies.map((e) => e.enemy as string);
  Object.assign(es.enc.mech![CAGE] as unknown as CageState, { cells: [{ heads: kinds.length, kinds, classes: kinds.map(() => "safe"), row: 1, hundred: false }], cornered: {} });
  es.enc.outcome = "victory";
  finishEncounter(es);
  return state;
}

/** The plan after a room's pay is taken: the first way on of every page until it stands there. */
export function onPlan(key: string): BeastState {
  let s = wonIn(key) as BeastState;
  for (let i = 0; i < 9 && s.screen.screen !== "board"; i++) s = press(s, "");
  return s;
}

/** The first way on that begins with `start`, taken. */
export const press = (s: BeastState, start: string): BeastState => {
  const e = client.engine;
  const r = e.step(s, e.legal(e.observe(s)).find((l) => (l.key as string).startsWith(start))!.key);
  if (!r.ok) throw new Error(r.reason);
  return r.state;
};

/** Everybody loose is in the cage, behind bars that hold, and he strong enough to stand through the script whatever hits him. */
export const caught = (s: BeastState): BeastState => edit(s, (es, c) => { es.run.hp = es.run.maxHp = 9999; for (const x of es.enc.enemies) putIn(es, c, x.uid); c.bars = 9999; }, game) as BeastState;

/** The Doorman shut in for good, and he is asked whether he goes on. */
export function asked(): BeastState {
  const s = press(caught(press(beforeGate(11, GATE_DECKS[0]!) as BeastState, "travel:")), "endTurn:press");
  return press(caught(press(s, "endTurn:press")), "endTurn:press");
}

/** SCP-3125 caught in its first fight, the turn that shuts it in still to end. */
export const caughtPart = (): BeastState => caught(press(asked(), "mech:cage:enter"));

/** Every limb still loose is in the cage, behind so many bars. */
const limbsIn = (s: BeastState, bars: number): BeastState => edit(s, (es, c) => { for (const x of es.enc.enemies) if (x.enemy === BOSSES_LATER.enemies.spider) putIn(es, c, x.uid); c.bars = bars; }, game) as BeastState;

/** The script's seventh turn, with every limb in a cage that will not hold them. */
export function cageBursts(from: BeastState): BeastState {
  let s = from;
  for (let turn = 2; turn <= 7; turn++) s = press(s, "endTurn:press");
  return limbsIn(s, 0);
}
