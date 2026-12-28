// A run gone on with from the turn of an act: the state it stood in, kept in its row (`--to-act`), and played on from there
// (`--states`), by any player, with a deck changed by hand, on its own seed or on another's. It says what a deck is worth
// over an act for a tenth of what whole runs cost, and leaves out how the run came by it.
//
// A kit file (kit.ts).

import { gunzipSync, gzipSync } from "node:zlib";
import * as core from "@yard/core";
import type { ActionKey, Game, GameState } from "@yard/core";

/** The state a step before an act turns, and that step. `seed`: the run's own; played on another, the acts to come are that one's. */
export type FromAct = { readonly id: string; readonly seed: number; readonly difficulty: string; readonly state: string; readonly key: string };

export const packed = (s: GameState): string => gzipSync(JSON.stringify(s)).toString("base64");
export const unpacked = (t: string): GameState => JSON.parse(gunzipSync(Buffer.from(t, "base64")).toString("utf8")) as GameState;

/** Those of a file: its own list, or the rows of a run played with `--to-act`, each act they turned one. */
export function fromActs(text: string): FromAct[] {
  if (text.trimStart().startsWith("[")) return JSON.parse(text) as FromAct[];
  type Row = { readonly seed: number; readonly difficulty: string; readonly salt: number; readonly turned?: readonly Turned[] };
  return text.split("\n").filter((l) => l.trim() !== "").flatMap((l) => {
    const r = JSON.parse(l) as Row;
    return (r.turned ?? []).map((t) => ({ id: `${r.seed}.${r.salt} to act ${t.act}`, seed: r.seed, difficulty: r.difficulty, state: t.state, key: t.key }));
  });
}

/** One act turned: what the run had as the next began, and where to go on from. */
export type Turned = { readonly act: number; readonly hp: number; readonly maxHp: number; readonly gold: number; readonly state: string; readonly key: string };

/** The step `key` that turned the act on `before`, and the run after it. */
export const turnedBy = (before: GameState, key: string, { run }: GameState): Turned => ({ act: run.act, hp: run.hp, maxHp: run.maxHp, gold: run.gold, state: packed(before), key });

/** The run as the next act begins. The seed is changed before that step, for the act's map, foes and offers are drawn in it. */
export function goOn(game: Game, from: FromAct, seed: number): GameState {
  const state = unpacked(from.state);
  if (seed !== from.seed) {
    const run = state.run as { seed: GameState["run"]["seed"]; deal?: unknown };
    run.seed = core.seed(seed);
    // What a run is dealt for all its acts, on a build that deals it as the run begins.
    if (run.deal !== undefined) run.deal = core.dealFor(game, { seed: run.seed, difficulty: state.run.difficulty });
  }
  const legal = core.legalAction(game, state, from.key as ActionKey);
  const next = legal === null ? null : core.step(game, state, legal.action, { events: false });
  if (next === null || !next.ok || next.state.run.act <= state.run.act) throw new Error(`${from.id}: ${from.key} turns no act there`);
  return next.state;
}
