// HOW FAST A RUN'S DECK GROWS, act by act: the cards it gets, those that go, those made better. No table of a game says it, for
// it lies in its map, its shops, its camps and its modules' acts; so a quick player goes through a few runs against foes so
// small that it lives to see every act, and what its deck went through is counted. In Delve!'s first act that came to 4.5
// fights, 6.7 cards and 6.8 made better, where recorded runs of the strongest player had 4.8, 6.8 and 6.8 (2026-12-25).
//
// The seeds are this file's own: nothing of the run on hand is read. A kit file (kit.ts).

import type { Difficulty, Game, GameState } from "@yard/core";
import { legalAction, newRun, observe, seed, step } from "@yard/core";
import type { BotOptions } from "../src/bots.ts";
import { SearchBot } from "../src/bots.ts";
import { mix, mixString, publicModel } from "../src/model.ts";
import { madeBigger } from "./bigger.ts";

/** What a whole act brings a deck: cards that come, cards that go, and cards made better, on the mean. */
export type Pace = { readonly cards: number; readonly gone: number; readonly raises: number };

/** A run that goes on for so many steps is broken off. */
const RUNS = 2, STEPS = 5000, SMALL = { health: 0.1, blows: 0.1 };
const PACE = mixString("pace");
const known = new WeakMap<Game, Map<Difficulty, readonly Pace[]>>();

/** By act, the first one first. Counted once for a game, since it is the same for every run of it. */
export function paceOf(game: Game, difficulty: Difficulty, o: BotOptions): readonly Pace[] {
  const by = known.get(game) ?? new Map<Difficulty, readonly Pace[]>();
  known.set(game, by);
  let its = by.get(difficulty);
  if (its === undefined) by.set(difficulty, (its = counted(madeBigger(game, SMALL), difficulty, o)));
  return its;
}

function counted(game: Game, difficulty: Difficulty, o: BotOptions): readonly Pace[] {
  const acts = game.content.acts.map(() => ({ runs: 0, cards: 0, gone: 0, raises: 0 }));
  for (let i = 0; i < RUNS; i++) {
    const bot = new SearchBot(game, o, true);
    let s: GameState = newRun(game, { seed: seed(mix(PACE, i)), difficulty }), act = 0;
    for (let steps = 0; s.screen.screen !== "over" && steps < STEPS; steps++) {
      const it = acts[s.run.act - 1];
      if (it === undefined) break;
      if (s.run.act > act) it.runs++;
      act = s.run.act;
      const legal = legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key), r = legal === null ? null : step(game, s, legal.action, { events: false });
      if (r === null || !r.ok) break;
      const [was, now] = [s.run.deck, r.state.run.deck];
      if (was !== now && s.screen.screen !== "encounter") {
        for (const c of Object.values(now)) {
          const old = was[c.uid];
          if (old !== undefined) it.raises += Math.max(0, c.tier - old.tier);
          else if (c.lifetime === "run") it.cards++;
        }
        for (const c of Object.values(was)) if (c.lifetime === "run" && now[c.uid] === undefined) it.gone++;
      }
      s = r.state;
    }
  }
  return acts.map(({ runs, cards, gone, raises }) => ({ cards: cards / Math.max(1, runs), gone: gone / Math.max(1, runs), raises: raises / Math.max(1, runs) }));
}
