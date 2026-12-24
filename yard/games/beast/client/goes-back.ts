// What UNDO takes back between fights (asked for so, 2026-12-24): whatever he chose at a stop, until he sets out for the
// next one, on the plan too once the stop's page has closed. On Hard a choice stands that showed him something he could
// not know: the next prize, what a gamble came to. It goes by the step and never by its name, so what a pack adds later
// needs no word here.

import type { Action, Game, GameState, Seed } from "../../../packages/core/src/index.ts";
import { seed, step } from "../../../packages/core/src/index.ts";

/** A step the engine took: the state it was taken in, the one it led to, and all he is shown of a state. */
export type Went = { readonly game: Game; readonly before: GameState; readonly action: Action; readonly after: GameState; readonly page: (s: GameState) => unknown };

const seeded = (s: GameState, to: Seed): GameState => ({ ...s, run: { ...s.run, seed: to } });

/** No number, so the first roll made of it throws a TypeError (core rng.ts `hash32`). */
const NO_DICE = 0n as unknown as Seed;

/** Whether the step rolled at all: nearly none at a stop does, and one that did not showed nothing new. */
function rolled({ game, before, action }: Went): boolean {
  try {
    step(game, seeded(before, NO_DICE), action);
    return false;
  } catch (e) {
    if (e instanceof TypeError) return true;
    throw e;
  }
}

/** How many other runs are looked at: a thing that comes out one way five times in six comes out so in all of them once in three hundred steps. */
const RUNS = 32;

/** Whether he could not know what came: some run that looked the same to him before the step looks another way after it. */
export function showsNew(went: Went): boolean {
  if (!rolled(went)) return false;
  const { game, before, action, after } = went;
  const page = (s: GameState): string => JSON.stringify(went.page(s));
  const was = page(before), now = page(after);
  let alike = 0;
  for (let k = 1; k <= RUNS; k++) {
    const other = seeded(before, seed((before.run.seed + k * 0x9e3779b9) >>> 0));
    if (page(other) !== was) continue;
    alike++;
    const r = step(game, other, action);
    if (!r.ok || page(r.state) !== now) return true;
  }
  return alike === 0;
}

/** Whether a step taken between fights can be taken back. */
export function goesBack(went: Went): boolean {
  const { before, action, after } = went, to = after.screen.screen;
  if (before.screen.screen === "encounter" || action.t === "travel" || to === "encounter" || to === "over") return false;
  return before.run.difficulty === "regular" || !showsNew(went);
}
