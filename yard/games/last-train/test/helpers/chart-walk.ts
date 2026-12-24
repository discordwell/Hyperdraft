// A run of the pack walked along its chart through the engine's own `step` (test/chart.test.ts): every fight won by
// setting each foe to 1 health and playing an attack at it, every reward, shop, stop and station left as it is (the
// first rest), and at each switch the line that leads on to the stop wanted. Each helper returns the state after its
// last step and the events of every step it took.

import type { GameEvent, GameState, LogEntry, MapStop, StopId } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, legalAction, observe, step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { TrainRun, TrainState } from "../../mechanics/types.ts";
import { TRAIN } from "../../mechanics/types.ts";

/** Every event of a step's log, the blocks opened. */
export function eventsOf(entries: readonly LogEntry[]): GameEvent[] {
  return entries.flatMap((x) => ("block" in x ? eventsOf(x.children) : [x]));
}

/** Takes one action by its key: the state after it and its events. Throws when the key is not legal or is refused. */
export function take(s: GameState, key: string): { readonly state: GameState; readonly events: readonly GameEvent[] } {
  const l = legalAction(game, s, key);
  if (l === null) throw new Error(`${key} is not legal on ${s.screen.screen}: ${observe(game, s).legal.map((x) => x.key).join(" ")}`);
  const r = step(game, s, l.action, { events: true });
  if (!r.ok) throw new Error(`${key} was refused: ${r.rejected.reason}`);
  return { state: r.state, events: eventsOf(r.events) };
}

/** The train in the run, as it is carried between fights. */
export const runTrain = (s: GameState): TrainRun => s.run.mech![TRAIN] as unknown as TrainRun;

/** The train in the fight on screen. */
export function fightTrain(s: GameState): TrainState {
  if (s.screen.screen !== "encounter") throw new Error(`no fight on ${s.screen.screen}`);
  return s.screen.enc.mech![TRAIN] as unknown as TrainState;
}

/** A new run at its first fight, Buck's cards left by the switch. */
export const firstFight = (s: GameState): GameState => (s.screen.screen === "encounter" ? s : take(s, observe(game, s).legal.find((l) => l.key.endsWith(":pass"))!.key).state);

/** The fight on screen won: each foe at 1 health, then an attack played at it, or the turn ended when the hand holds none. */
export function winFight(s: GameState): { readonly state: GameState; readonly events: readonly GameEvent[] } {
  let state = s;
  const events: GameEvent[] = [];
  for (let i = 0; i < 200 && state.screen.screen === "encounter"; i++) {
    state = cloneState(state);
    for (const e of encSim({ game, state, log: createLog(false) }).enc.enemies) e.hp = 1;
    const legal = observe(game, state).legal;
    const key = (legal.find((l) => l.action.t === "play" && /:e\d+$/.test(l.key)) ?? legal.find((l) => l.action.t === "endTurn") ?? legal[0]!).key;
    const r = take(state, key);
    state = r.state;
    events.push(...r.events);
  }
  if (state.screen.screen === "encounter") throw new Error("the fight did not end");
  return { state, events };
}

/** Whether a stop of the map leads on, by its paths, to the stop wanted (itself included). */
function leadsTo(byId: ReadonlyMap<StopId, MapStop>, from: MapStop, to: StopId): boolean {
  if (from.id === to) return true;
  return from.to.some((t) => leadsTo(byId, byId.get(t)!, to));
}

/** What the walk takes on a screen that is not a fight and not a switch: the leaving of it, never a module's act but the leaving of one that must be answered (Buck's cards; a stop of the road). */
function leaving(s: GameState): string {
  const all = observe(game, s).legal;
  const legal = all.filter((l) => l.action.t !== "mech");
  const leave = legal.find((l) => /^(skip|leave|done|finish|continue|offDuty:rest)/.test(l.key)) ?? legal[0] ?? all.find((l) => /:(pass|on)$/.test(l.key));
  if (leave === undefined) throw new Error(`nothing to take on ${s.screen.screen} but a module's act`);
  return leave.key;
}

/**
 * Walks the run on until it stands on `to` in the act's map, entered: each fight on the way won, each other screen
 * left, each switch thrown toward `to`. Stops before the step that would leave `to`'s act. Returns the state and the
 * events of every step, the step that entered `to` last of all as `entered`.
 */
export function walkTo(s: GameState, to: StopId): { readonly state: GameState; readonly events: readonly GameEvent[]; readonly entered: readonly GameEvent[] } {
  let state = s;
  const events: GameEvent[] = [];
  let entered: readonly GameEvent[] = [];
  for (let i = 0; i < 400; i++) {
    const map = state.run.map;
    if (map?.taken.includes(to) === true) return { state, events, entered };
    if (state.screen.screen === "encounter") {
      const r = winFight(state);
      state = r.state;
      events.push(...r.events);
      continue;
    }
    const byId = new Map((map?.stops ?? []).map((x) => [x.id, x]));
    const ways = observe(game, state).legal.filter((l) => l.action.t === "travel");
    const way = ways.find((l) => l.action.t === "travel" && leadsTo(byId, byId.get(l.action.stop)!, to));
    if (ways.length > 0 && way === undefined) throw new Error(`no way on leads to ${to}`);
    const r = take(state, way?.key ?? leaving(state));
    state = r.state;
    events.push(...r.events);
    if (way !== undefined && way.action.t === "travel" && way.action.stop === to) entered = r.events;
  }
  throw new Error(`the walk did not reach ${to}`);
}

/** Walks on to the act's last stop, its boss, and wins the fight there: the state on the screen after it. */
export function beatBoss(s: GameState): { readonly state: GameState; readonly events: readonly GameEvent[] } {
  const last = s.run.map!.stops.find((x) => x.to.length === 0)!;
  const there = walkTo(s, last.id);
  const won = winFight(there.state);
  return { state: won.state, events: [...there.events, ...won.events] };
}

/** Leaves every screen until the board of the next act's map stands, or the run is over. */
export function toNextAct(s: GameState): GameState {
  const act = s.run.act;
  let state = s;
  for (let i = 0; i < 100 && !(state.run.act > act && state.screen.screen === "board") && state.screen.screen !== "over"; i++) {
    state = state.screen.screen === "encounter" ? winFight(state).state : take(state, leaving(state)).state;
  }
  return state;
}
