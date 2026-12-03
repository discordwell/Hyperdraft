// What a player cannot see, and a sample of the state with all of it drawn
// again. Kept next to the state types so a new hidden field is hidden here or
// nowhere: a bot that plans on samples (packages/sim) then cannot read it.
//
// Hidden: the run seed and forced rolls (rule 129), the order of the unseen
// draw pile (rules 85-90), and, under hideIntents (V34f), each enemy's shown
// intent. Everything else in GameState is on the screen.

import type { Game } from "../rules.ts";
import type { GameState } from "../state.ts";
import type { Seed } from "../ids.ts";
import { rngKeys } from "../rng-keys.ts";
import { shuffled } from "../rng.ts";
import { cloneState } from "./clone.ts";
import { createLog } from "./log.ts";
import { encSim, enemyDef } from "./lookup.ts";
import { hasStatic } from "./triggers.ts";
import { effectiveAction, nextAction } from "./intents.ts";

/**
 * A copy of `state` with every hidden part drawn again from `sampleSeed`: the
 * seed becomes it, forced rolls go, the unseen pile is a seeded shuffle of its
 * uids in ascending order (so the true order cannot leak through), and under
 * hideIntents each shown intent is rolled again from its pattern, "never twice
 * in a row" reading the pick before it (PatternCursor.prevPick).
 */
export function publicSample(game: Game, state: GameState, sampleSeed: Seed): GameState {
  const s = cloneState(state);
  redrawPiles(s, sampleSeed);
  if (s.screen.screen !== "encounter") return s;
  const enc = s.screen.enc;
  const es = encSim({ game, state: s, log: createLog(false) });
  if (!hasStatic(es, "hideIntents")) return s;
  for (const e of enc.enemies) {
    if (e.intent === null || e.intent.hesitate || e.cursor.taken === 0) continue;
    e.cursor.taken -= 1;
    e.cursor.lastPick = e.cursor.prevPick;
    const actor = { actor: "enemy", uid: e.uid } as const;
    e.intent = { action: effectiveAction(es, actor, nextAction(es, actor, enemyDef(game.content, e.enemy).pattern, e.cursor, enc.turn)), hesitate: false };
  }
  return s;
}

/**
 * The hidden parts of a state's piles and rolls, drawn again in place from
 * `sampleSeed`: the seed itself, the forced rolls, and the unseen pile's order
 * (a seeded shuffle of its uids in ascending order, so the true order cannot
 * leak through). The screen's forecast plays on such a copy too.
 */
export function redrawPiles(s: GameState, sampleSeed: Seed): void {
  s.run = { ...s.run, seed: sampleSeed, forced: {} };
  if (s.screen.screen !== "encounter") return;
  const piles = s.screen.enc.piles;
  piles.unseen = shuffled(sampleSeed, rngKeys.sampleUnseen(), [...piles.unseen].sort((a, b) => a - b));
}
