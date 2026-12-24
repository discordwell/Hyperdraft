// When what a page needs is asked for, and how long the page before it stays for that: until all of it is here, and then everything stands there together (asked for so, 2026-12-24). What that is, is said by `look/needs.ts` and `look/needs-behind.ts`.
import type { GameClient } from "../../../packages/shell/src/game.ts";
import { pageName } from "../../../packages/shell/src/game.ts";
import { fetched, isHere } from "../look/fetched.ts";
import { FIRST_CHART, type Need, needsFirst } from "../look/needs.ts";
import { wanted } from "../look/wanted.ts";
import type { Observation } from "../rules/observe.ts";
import { rest, restComes } from "./behind.ts";
import type { Shape } from "./engine.ts";
import { routeOf } from "./route.ts";

/** The pages that the first script draws, by the shell's names. */
const FIRST: ReadonlySet<string> = new Set(["title", "newRun", "run"]);

/** The one list: for a page, by the shell's name of it, the most important first. `obs` null: of a run that is yet to begin. */
export function needsOf(page: string, obs: Observation | null): readonly Need[] {
  const from = rest(), pictures = !wanted || page === "title" || page === "newRun" ? [] : obs === null ? FIRST_CHART : (from?.needsAt ?? needsFirst)(obs);
  return FIRST.has(page) || from !== null ? pictures : [restComes(), ...pictures];
}
/** The run that Continue goes on with, as the title has it. Its page is asked for as the title stands there, before the large pictures of the title itself (asked for so, 2026-12-24). */
let kept: Observation | null = null;
export const goesOnWith = (): Observation | null => kept;
export function willGoOn(obs: Observation | null): void {
  if (kept === obs) return; kept = obs;
  if (obs !== null) { const page = pageName(routeOf(obs)); void asks(needsOf(page, obs)); if (rest() === null) void restComes().then(() => asks(needsOf(page, obs))); }
}
const asks = (all: readonly Need[]): Promise<unknown> => Promise.allSettled(all.map((n) => (typeof n === "string" ? fetched(n, true) : n)));

// How long the page before stays is the shell's own to say as soon as it takes the list itself: then `needsOf` is what is left of all this.
/** So long for pictures, ms, once the script that draws the page is here (asked for so, 2026-12-24). */
const LONGEST = 5000;
const settled = new WeakSet<Promise<unknown>>();
const isMet = (need: Need): boolean => (typeof need === "string" ? isHere(need) !== null : settled.has(need));
/** Null: all of it is here. Else settles when it is, or when it was waited for long enough. */
function comes(first: () => readonly Need[], script: boolean, longest = LONGEST): Promise<unknown> | null {
  const all = first(); for (const n of all) if (typeof n !== "string") n.then(() => settled.add(n), () => settled.add(n));
  if (all.every(isMet)) return null;
  const now = asks(all), late = new Promise((done) => setTimeout(done, longest));
  // Behind the second script there may be more that it needs.
  return script ? Promise.race([now, late]) : restComes().then(() => Promise.race([Promise.all([now, asks(first())]), new Promise((done) => setTimeout(done, LONGEST))]));
}
/** The page that was waited for: it comes now, with what there is. */
let waited: { readonly page: string; readonly at: number } | null = null;
const hasWaited = (page: string): void => { waited = { page, at: performance.now() }; };
/** She puts her cranes away between the two at the most, ms. */
const SOON = 3000;
/** For the page that a press on the title brings: she stands there as she did for so long, and the button is lit. Of a run that is yet to begin what every first chart shows; what else is on that is waited for when it is known. */
export function awaits(obs: Observation | null): Promise<unknown> | null { const page = pageName(routeOf(obs)), it = comes(() => needsOf(page, obs), FIRST.has(page), obs === null ? LONGEST / 2 : LONGEST); return it === null ? null : it.then(() => { if (obs !== null) hasWaited(page); }); }
/** For the tutorial, whose board is under no run. */
export const lessonComes = (): Promise<unknown> | null => comes(() => rest()?.lessonNeeds() ?? [restComes()], rest() !== null);
export const needs: NonNullable<GameClient<Shape>["needs"]> = (page, obs) => {
  const it = waited?.page === page && performance.now() - waited.at < SOON ? null : comes(() => needsOf(page, obs), FIRST.has(page));
  if (it === null) { waited = null; return null; }
  return it.then(() => hasWaited(page));
};
