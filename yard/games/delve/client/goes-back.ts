// What UNDO takes back between fights (asked for so, 2026-12-24): whatever she chose at a stop, until she sets out for the
// next one, on the map too once the stop's page has closed. A choice stands that showed her something she could not know:
// the next prize, what a gamble came to, how much gold lies in a block. It goes by the step and never by its name, so what
// a pack adds later needs no word here. Core's `takesBack` says the same of all but two: it lets a card given to the
// stonecutter's bench stand, whose level her page had told her, and takes back a dig that told her of a block's gold,
// which lies in the map and no roll of the run's.

import type { Action, Game, GameState, Seed } from "../../../packages/core/src/index.ts";
import { seed, step } from "../../../packages/core/src/index.ts";
import { shows } from "../mechanics/course/digsite.ts";
import { digOf, eventHere } from "../mechanics/course/events.ts";
import { COURSE } from "../mechanics/types.ts";

/** All she is shown of a state. */
type Page = (s: GameState) => unknown;

const seeded = (s: GameState, to: Seed): GameState => ({ ...s, run: { ...s.run, seed: to } });

/** No number, so the first roll made of it throws a TypeError (core rng.ts `hash32`). */
const NO_DICE = 0n as unknown as Seed;

/** Whether `f` rolls, with `NO_DICE` for the run's number. */
function rolls(f: () => unknown): boolean {
  try {
    f();
    return false;
  } catch (e) {
    if (e instanceof TypeError) return true;
    throw e;
  }
}

/** How many other runs are looked at: a thing that comes out one way five times in six comes out so in all of them once in three hundred steps. */
const RUNS = 32;
/** Of those that end as hers did, how many have their pages held against hers, where a page rolls something itself (the bench's level): two pages each, and 32 of them held a cold page up for 100 ms (2026-12-24). */
const PAGES = 8;

/** Whether she could not know what came: some run that looked the same to her before the step looks another way after it. Nearly no step at a stop rolls, and one that did not showed nothing new. */
function showsNew(game: Game, before: GameState, action: Action, after: GameState, page: Page): boolean {
  if (!rolls(() => step(game, seeded(before, NO_DICE), action))) return false;
  const seen = (s: GameState): string => JSON.stringify(page(s)), bare = (s: GameState): string => JSON.stringify(seeded(s, after.run.seed));
  const was = seen(before), now = seen(after), end = bare(after), says = rolls(() => page(seeded(after, NO_DICE)));
  let told = 0, pages = 0;
  for (let k = 1; k <= RUNS; k++) {
    const other = seeded(before, seed((before.run.seed + k * 0x9e3779b9) >>> 0)), r = step(game, other, action);
    if (r.ok && bare(r.state) === end && (!says || ++pages > PAGES)) {
      told++;
      continue;
    }
    if (seen(other) !== was) continue;
    if (!r.ok || seen(r.state) !== now) return true;
    told++;
  }
  return told === 0;
}

/** How many blocks of the site she stands at say only between what and what their gold lies. The map lays that gold, and no roll of the run's. */
function untold(game: Game, s: GameState): number {
  const here = eventHere(game, s.run, s.run.mech?.[COURSE] ?? null), dig = here === null ? null : digOf(s.run, here);
  return dig === null ? 0 : dig.site.kinds.filter((_, at) => shows(game, s.run, dig, at)?.k === "between").length;
}

/** Whether a step taken between fights can be taken back, on either difficulty; on Regular the shell goes further by itself. */
export function goesBack(game: Game, before: GameState, action: Action, page: Page): boolean {
  if (before.screen.screen === "encounter" || action.t === "travel") return false;
  const r = step(game, before, action);
  if (!r.ok || r.state.screen.screen === "encounter" || r.state.screen.screen === "over") return false;
  return untold(game, r.state) === untold(game, before) && !showsNew(game, before, action, r.state, page);
}
