// The Node side of an e2e run: a copy of the game the page plays, stepped with
// every action the page takes, so the test can check the page's observation
// against it after every press. A whole run's actions come from the e2e player
// (policy.ts: sim's greedy bot, steered to visit every off-duty choice); an
// example's come from its script (the fixtures' examplePlay, the same code the
// page's `__yard.load` runs).

import type { Action, Difficulty, GameState, Observation } from "@yard/core";
import { actionKey, newRun, observe, seed, step } from "@yard/core";
import type { LogEntry } from "@yard/core";
import { noir } from "@yard/content-noir";
import { examplePlay } from "../src/shared/hooks/fixtures.ts";
import type { Plan } from "./policy.ts";
import { Player } from "./policy.ts";

/** Every e2e run starts on the cold open SPEC §15's S1 names. */
export const COLD_OPEN = "somebodys_been_in_her_room";

export class Mirror {
  private state: GameState;
  private readonly player: Player | null;
  private readonly script: Action[];

  private constructor(state: GameState, player: Player | null, script: readonly Action[]) {
    this.state = state;
    this.player = player;
    this.script = [...script];
  }

  static run(runSeed: number, difficulty: Difficulty, coldOpen: string, plan: Plan): Mirror {
    const state = newRun(noir, { seed: seed(runSeed), difficulty, coldOpen: coldOpen as GameState["run"]["coldOpen"] });
    return new Mirror(state, new Player(noir, plan), []);
  }

  static example(id: string): Mirror {
    const p = examplePlay(noir, id);
    return new Mirror(p.state, null, p.actions);
  }

  obs(): Observation {
    return observe(noir, this.state);
  }

  /** Whether an example's script has no action left (a run never ends this way). */
  done(): boolean {
    return this.player === null && this.script.length === 0;
  }

  /** The next action and its key. */
  next(): { readonly key: string; readonly action: Action } {
    if (this.player !== null) return this.player.next(this.state, this.obs());
    const action = this.script[0];
    if (action === undefined) throw new Error("the script is over");
    return { key: actionKey(action), action };
  }

  /** Steps the copy; returns the step's events. */
  apply(action: Action): readonly LogEntry[] {
    const r = step(noir, this.state, action);
    if (!r.ok) throw new Error(`mirror refused ${action.t}`);
    this.state = r.state;
    if (this.player === null) this.script.shift();
    return r.events;
  }
}

/** How a whole run played by the e2e player ends, played in Node. */
export type RunEnd = {
  readonly result: "won" | "lost";
  readonly day: number;
  readonly actions: number;
  /** Why each lead that left the board left (SPEC §8.5 `leadGone`): followed, vanish, sour, consequence and the rest. */
  readonly leadsGone: ReadonlySet<string>;
  /** Every screen the run showed. */
  readonly views: ReadonlySet<string>;
};

function playOut(runSeed: number, difficulty: Difficulty, plan: Plan): RunEnd {
  const m = Mirror.run(runSeed, difficulty, COLD_OPEN, plan);
  const leadsGone = new Set<string>();
  const views = new Set<string>();
  const walk = (es: readonly LogEntry[]): void => {
    for (const x of es) {
      if ("block" in x) walk(x.children);
      else if (x.e === "leadGone") leadsGone.add(x.why);
    }
  };
  for (let n = 0; n < 3000; n++) {
    const o = m.obs();
    views.add(o.screen.view);
    if (o.screen.view === "over") return { result: o.screen.result, day: o.run.day, actions: n, leadsGone, views };
    walk(m.apply(m.next().action));
  }
  throw new Error(`seed ${runSeed} did not end`);
}

/**
 * The first seed whose run ends as `want` says. The runs' outcomes follow the
 * content's numbers, which the balance work changes, so the e2e finds its won
 * run and its death each time instead of naming seeds that may stop fitting.
 */
export function findSeed(difficulty: Difficulty, plan: Plan, want: (r: RunEnd) => boolean): number {
  for (let s = 1; s <= 200; s++) if (want(playOut(s, difficulty, plan))) return s;
  throw new Error(`no seed in 1..200 ends as asked on ${difficulty}`);
}

