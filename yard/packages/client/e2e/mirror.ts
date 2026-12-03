// The greedy bot's side of the e2e run: a copy of the run in Node, stepped
// with every action the page takes, so the bot (sim's G1, which sees only the
// observation and public samples) picks the next action and the test can
// check the page's observation against the mirror's after every press.

import type { Action, Difficulty, GameState, Observation } from "@yard/core";
import { newRun, observe, seed, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { BOT_DEFAULTS, SearchBot, publicModel } from "@yard/sim";

export class Mirror {
  private state: GameState;
  private readonly bot = new SearchBot(noir, BOT_DEFAULTS, true);

  constructor(runSeed: number, difficulty: Difficulty, coldOpen: string) {
    this.state = newRun(noir, { seed: seed(runSeed), difficulty, coldOpen: coldOpen as GameState["run"]["coldOpen"] });
  }

  obs(): Observation {
    return observe(noir, this.state);
  }

  /** The greedy bot's next action and its key. */
  next(): { readonly key: string; readonly action: Action } {
    const obs = this.obs();
    const d = this.bot.decide(obs, publicModel(noir, this.state));
    const legal = obs.legal.find((l) => l.key === d.key);
    if (legal === undefined) throw new Error(`bot chose ${d.key}, not legal`);
    return { key: legal.key, action: legal.action };
  }

  apply(action: Action): void {
    const r = step(noir, this.state, action);
    if (!r.ok) throw new Error(`mirror refused ${action.t}`);
    this.state = r.state;
  }
}
