// One act of a whole run, to be played on the page by itself. A run is played in Node first, in seconds, and kept as its
// keys with the state each act began in, so that acts.spec.ts can open the page at any act of it and press the same keys,
// and so that a run is chosen by how it goes: its difficulty, who tells it, where its last act ends and whether it is won.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import type { Action, ActionKey, Difficulty, Game, GameState, Observation } from "@yard/core";
import { gameForRun, legalAction, newRun, observe, seed, step, withFirst } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Copy } from "./play.ts";
import type { Plan } from "./policy.ts";
import { Player } from "./policy.ts";

export type Act = 1 | 2 | 3;

export type RunName = {
  readonly difficulty: Difficulty;
  readonly seed: number;
  /** The witness who tells it, by id ("dot", "june"), or null for Augie. */
  readonly teller: string | null;
};

export type Played = RunName & {
  /** Every action of the run, in order. */
  readonly keys: readonly ActionKey[];
  /** Where each act the run came to begins: the number of its first action, and the state before it. */
  readonly acts: readonly { readonly act: number; readonly at: number; readonly state: GameState }[];
  readonly result: "won" | "lost";
  /** The case it ended in, and its day. */
  readonly last: { readonly case: string; readonly day: number };
  /** What the run passed through, by name: its screens, the choices it was given, the cases it opened. */
  readonly saw: readonly string[];
};

/** Study and the Fence once each in an act, or no run of the test player's would open them. */
const PLAN: Plan = { offDuty: ["fence", "rest", "study", "fence", "rest", "study"] };

const MOST = 6000;

/** The game a run plays: the pack, as its witness tells it. */
export const gameOf = (state: GameState): Game => gameForRun(noir, state.run);

/** The next `most` actions of the test player from a state: what a page is played on by once a run of its own has begun. */
export function playOn(from: GameState, most: number): readonly ActionKey[] {
  const game = gameOf(from);
  const player = new Player(game, PLAN);
  const keys: ActionKey[] = [];
  // Never ends on a look at a day off's place: the first thing done there takes the day.
  for (let state = from; keys.length < most || keys.at(-1)?.startsWith("offDuty:"); ) {
    const obs = observe(game, state);
    if (obs.screen.view === "over") break;
    const { key, action } = player.next(state, obs);
    const r = step(game, state, action, { events: false });
    if (!r.ok) throw new Error(`${key} was refused in Node`);
    keys.push(key as ActionKey);
    state = r.state;
  }
  return keys;
}

export function playInNode(name: RunName): Played {
  let state = newRun(noir, { seed: seed(name.seed), difficulty: name.difficulty, ...(name.teller === null ? {} : { tuning: `deal-${name.teller}` }) });
  const game = gameOf(state);
  const player = new Player(game, PLAN);
  const keys: ActionKey[] = [];
  const acts: { act: number; at: number; state: GameState }[] = [];
  const saw = new Set<string>();
  let last = { case: "none", day: 0 };
  for (let n = 0; n < MOST; n++) {
    const obs = observe(game, state);
    const s = obs.screen;
    if (acts.at(-1)?.act !== obs.run.act) acts.push({ act: obs.run.act, at: n, state });
    saw.add(s.view);
    if (s.view === "encounter") {
      last = { case: s.case.id, day: obs.run.day };
      saw.add(`case:${s.case.id}`);
      if (s.pending !== null) saw.add(`choose:${s.pending.choice}`);
    }
    if (s.view === "reward") saw.add(`reward:${s.choice.choice}`);
    if (s.view === "over") return { ...name, keys, acts, result: s.result, last, saw: [...saw].sort() };
    const { key, action } = player.next(state, obs);
    const r = step(game, state, action, { events: false });
    if (!r.ok) throw new Error(`${nameOf(name)}: ${key} was refused in Node`);
    keys.push(key as ActionKey);
    state = r.state;
  }
  throw new Error(`${nameOf(name)} did not end in ${MOST} actions`);
}

/** `hard:12`, `hard:12:dot`: a run as it is asked for and as its file is called. */
export const nameOf = (r: RunName): string => [r.difficulty, r.seed, ...(r.teller === null ? [] : [r.teller])].join(":");

export function parseRun(name: string): RunName {
  const m = /^(regular|hard):(\d+)(?::([a-z-]+))?$/.exec(name);
  if (m === null) throw new Error(`"${name}" is no run: regular:7, hard:7, hard:7:dot`);
  return { difficulty: m[1] as Difficulty, seed: Number(m[2]), teller: m[3] ?? null };
}

const KEPT = new URL("../test-results/acts/", import.meta.url).pathname;
const fileOf = (r: RunName): string => `${KEPT}${nameOf(r).replaceAll(":", "-")}.json`;

/** Which player a kept run was played by: another one takes other keys on the same content. */
const PLAYER = createHash("sha256").update(readFileSync(new URL("./policy.ts", import.meta.url))).digest("hex").slice(0, 12);

/** The run, from its file where this player played it on this content before, or played now and kept. */
export function runOf(name: RunName): Played {
  const now = newRun(noir, { seed: seed(1), difficulty: "regular" }).contentHash;
  try {
    const kept = JSON.parse(readFileSync(fileOf(name), "utf8")) as Played & { readonly content: string; readonly player?: string };
    if (kept.content === now && kept.player === PLAYER) return kept;
  } catch {
    // Not played yet.
  }
  const run = playInNode(name);
  mkdirSync(KEPT, { recursive: true });
  writeFileSync(fileOf(name), JSON.stringify({ content: now, player: PLAYER, ...run }));
  return run;
}

/** One act of a run: the state it begins in, its actions, and whether the run ends in it. */
export type Leg = { readonly run: Played; readonly act: number; readonly state: GameState; readonly keys: readonly ActionKey[]; readonly ends: boolean };

export function legOf(run: Played, act: number): Leg {
  const i = run.acts.findIndex((a) => a.act === act);
  const from = run.acts[i];
  if (from === undefined) throw new Error(`${nameOf(run)} never comes to Act ${act}: it is ${run.result} in ${run.last.case} on day ${run.last.day} of Act ${run.acts.at(-1)?.act}`);
  const next = run.acts[i + 1];
  return { run, act, state: from.state, keys: run.keys.slice(from.at, next?.at), ends: next === undefined };
}

/** The run in Node that the page is played beside, stepped by keys already chosen. */
export class ByKeys implements Copy {
  private readonly game: Game;
  private readonly keys: readonly ActionKey[];
  state: GameState;
  /** How many of the keys are behind it. */
  at = 0;
  /** The state before each of them. */
  private readonly past: GameState[] = [];
  constructor(state: GameState, keys: readonly ActionKey[]) {
    this.game = gameOf(state);
    this.state = state;
    this.keys = keys;
  }
  obs(): Observation {
    return observe(this.game, this.state);
  }
  done(): boolean {
    return this.at >= this.keys.length;
  }
  next(): { readonly key: string; readonly action: Action } {
    const key = this.keys[this.at];
    if (key === undefined) throw new Error("no key is left");
    const l = legalAction(this.game, this.state, key);
    if (l === null) throw new Error(`${key} is not legal in Node`);
    return l;
  }
  apply(action: Action): void {
    const r = step(this.game, this.state, action, { events: false });
    if (!r.ok) throw new Error(`${action.t} was refused in Node`);
    this.past[this.at] = this.state;
    this.state = r.state;
    this.at++;
  }
  /** Stands where he stood before action `at`, in that state. */
  standAt(at: number, state: GameState): void {
    this.at = at;
    this.state = state;
  }
  /**
   * Goes back to the last moment before this one that looks like `o`: an UNDO on the page. False where none does. Which
   * step is marked to go first is no matter: UNDO leaves that mark as it is.
   */
  backTo(o: Observation): boolean {
    const seen = JSON.stringify(o);
    const first = o.screen.view === "encounter" ? (o.screen.first ?? null) : null;
    for (let i = this.at - 1; i >= 0; i--) {
      const was = this.past[i];
      if (was === undefined || JSON.stringify(observe(this.game, withFirst(was, first))) !== seen) continue;
      this.standAt(i, was);
      return true;
    }
    return false;
  }
}
