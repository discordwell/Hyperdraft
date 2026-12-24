// A run's save as the page itself would have written it at any action of it: played again from its first in the client's own
// session, so it has the run's journal, and with it all an UNDO goes back over once the page was loaded anew. A state alone,
// written as a save, has none: after CONTINUE on it nothing could be taken back.

import type { GameState } from "@yard/core";
import { noir } from "@yard/content-noir";
import { NEW_CLIENT_PROFILE } from "../src/shared/session/profile.ts";
import { SAVE_KEY, memoryStore } from "../src/shared/session/save.ts";
import { Session } from "../src/shared/session/session.ts";
import type { Played } from "./legs.ts";

export class Saves {
  private readonly store = memoryStore();
  private readonly run: Played;
  private readonly session: Session;
  private at = 0;
  /** The save before each action from `from` on: the page goes back too. */
  private readonly from: number;
  private readonly kept: string[] = [];
  constructor(run: Played, from: number) {
    this.run = run;
    this.from = from;
    this.session = Session.newRun(noir, { seed: run.seed, difficulty: run.difficulty, coldOpen: run.acts[0]!.state.run.coldOpen, ...(run.teller === null ? {} : { tuning: `deal-${run.teller}` }) }, { mode: "run", store: this.store, profile: NEW_CLIENT_PROFILE });
  }

  /** The slot's own text before the run's action `n`. `state`: where the run stands there, which it must be the save of. */
  before(n: number, state: GameState): string {
    for (; this.at <= n; this.at++) {
      if (this.at >= this.from) this.kept[this.at] = this.store.getItem(SAVE_KEY)!;
      if (this.at === n) break;
      const key = this.run.keys[this.at]!;
      if (!this.session.act(key).ok) throw new Error(`the page's own session does not take ${key}, action ${this.at} of the run`);
    }
    const saved = this.kept[n]!;
    if (JSON.stringify((JSON.parse(saved) as { readonly state: GameState }).state) !== JSON.stringify(state)) throw new Error(`the page's own session does not come to the same run before action ${n}`);
    return saved;
  }
}
