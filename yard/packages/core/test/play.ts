// How the engine's tests play: a press by its key, a run walked to a page, a game with one thing of it changed.

import type { Economy, Game, GameEvent, GameState, LogEntry, MapRules, Mechanic, RewardChoice, RunState } from "../src/index.ts";
import { cloneState, legalActions, newRun, seed, step } from "../src/index.ts";

export const start = (g: Game, n: number, difficulty: RunState["difficulty"] = "regular"): GameState => newRun(g, { seed: seed(n), difficulty });

/** The keys of what can be pressed now. */
export const keys = (g: Game, s: GameState): string[] => legalActions(g, s).map((l) => l.key);

export const flat = (log: readonly LogEntry[]): GameEvent[] => log.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/** The first press whose key begins so, made: the state after it and what the log told of it. */
export function press(g: Game, s: GameState, key: string): { readonly s: GameState; readonly told: readonly GameEvent[] } {
  const legal = legalActions(g, s).find((l) => l.key.startsWith(key));
  if (legal === undefined) throw new Error(`no ${key} among ${keys(g, s).join(" ")}`);
  const r = step(g, s, legal.action);
  if (!r.ok) throw new Error(`${key} was refused: ${JSON.stringify(r.rejected)}`);
  return { s: r.state, told: flat(r.events) };
}

/** A state changed by hand, the one given left as it was. */
export function changed(s: GameState, change: (s: GameState) => void): GameState {
  const c = cloneState(s);
  change(c);
  return c;
}

/** The run of a seed, first listed press by first listed press and no module's act where another is listed, as far as `at`; null where it never comes there. */
export function walkTo(g: Game, n: number, at: (s: GameState) => boolean): GameState | null {
  for (let s = start(g, n), i = 0; i < 3000 && s.screen.screen !== "over"; i++) {
    if (at(s)) return s;
    s = press(g, s, keys(g, s).find((k) => !k.startsWith("mech")) ?? "").s;
  }
  return null;
}

/** The first of the seeds' runs that comes to `at`, there. */
export function first(g: Game, at: (s: GameState) => boolean): GameState {
  for (let n = 1; n <= 30; n++) {
    const s = walkTo(g, n, at);
    if (s !== null) return s;
  }
  throw new Error("no run came there");
}

/** The kind of the stop a run stands on. */
export const kindAt = (s: GameState): string | undefined => s.run.map?.stops.find((x) => x.id === s.run.map!.at)?.kind;

/** A run on a page of these choices, one after the other, and `later` still to be drawn. */
export function rewards(g: Game, n: number, queue: readonly RewardChoice[], change: (run: RunState) => void = () => {}, later: Extract<GameState["screen"], { screen: "reward" }>["later"] = []): GameState {
  return changed(start(g, n), (s) => {
    change(s.run);
    s.screen = { screen: "reward", queue: [...queue], later, followUps: [], bossClosed: false };
  });
}

export const withEconomy = (g: Game, more: Partial<Economy>): Game => ({ ...g, content: { ...g.content, economy: { ...g.content.economy, ...more } } });
export const withMap = (g: Game, map: Partial<MapRules>): Game => ({ ...g, content: { ...g.content, map: { ...g.content.map!, ...map } } });
export const withModule = (g: Game, more: Partial<Mechanic>): Game => ({ ...g, rules: { ...g.rules, mechanics: { ...g.rules.mechanics, defining: { ...g.rules.mechanics.defining, ...more } } } });
