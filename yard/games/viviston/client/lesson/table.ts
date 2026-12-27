// The board of the lesson: the fight's own page on a store of its own, which keeps nothing, records nothing and has
// nothing to do with the run. It takes no other key than the ones that are open.

import type { GameClient, GameShape } from "../../../../packages/shell/src/game.ts";
import { onLook } from "../../../../packages/shell/src/app/looks.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { BrowserClock } from "../../../../packages/shell/src/stage/clock.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { book, run } from "../../content/game.ts";
import type { State } from "../../fight/types.ts";
import type { Observation } from "../../rules/observe.ts";
import type { RunState } from "../../rules/types.ts";
import type { Shape } from "../engine.ts";
import { FIGHT } from "../engine.ts";
import { onCarry } from "../fight/teach.ts";
import type { Table } from "./lead.ts";

/** A run that stands in this fight, and nowhere else. */
export function runAt(fight: State): RunState {
  const group = Object.keys(book.groups).find((id) => book.groups[id]?.rank === "fight") as string;
  return { ...run.newRun({ seed: 1, difficulty: "regular" }), place: { at: "fight", rank: "fight", group, then: [], fight } };
}
export const fightOf = (obs: Observation | null): State | null => (obs !== null && "at" in obs.page && obs.page.at === "fight" ? (obs.page.fight as State) : null);

/** The game with only these keys of the fight open. */
export function only(game: GameClient<Shape>, opens: (now: State, key: string) => boolean): GameClient<Shape> {
  const { engine } = game, open = (now: State | null, key: string): boolean => now !== null && key.startsWith(FIGHT) && opens(now, key.slice(FIGHT.length));
  return {
    ...game,
    engine: {
      ...engine,
      legal: (obs) => engine.legal(obs).filter(({ key }) => open(fightOf(obs), key)),
      step: (s, key) => (open(s.place.at === "fight" ? (s.place.fight as State) : null, key) ? engine.step(s, key) : { ok: false, reason: "" }),
    },
  };
}

/** `lay`: told of each store as a position is laid on it. `end` takes the last one away. */
export function table(own: Store<GameShape>, lay: (store: Store<Shape>) => void): Table<State> & { end(): void } {
  let off = (): void => {};
  return {
    begin(state, opens, changed, carries) {
      off();
      const store = new Store<Shape>({ game: only(own.game as unknown as GameClient<Shape>, opens), clock: new BrowserClock(), storage: null, strict: false, randomSeed: () => 1, replayer: createReplayer });
      store.setSettings(own.getSnapshot().shell.settings);
      store.loadFixture(runAt(state));
      let last = fightOf(store.obs()), seen: (() => void)[] = [];
      off = store.subscribe(() => {
        const now = fightOf(store.obs());
        if (now !== null && now !== last) { last = now; changed(now, new Promise((done) => seen.push(done))); }
        if (!store.getSnapshot().shell.busy) { for (const done of seen) done(); seen = []; }
      });
      onCarry((would) => carries(would as unknown as State | null | undefined));
      lay(store);
    },
    // A store that is made takes over what the player looks at: the run has that again.
    end: () => { off(); onCarry(null); onLook((what) => own.look(what)); },
  };
}
