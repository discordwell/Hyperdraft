// When what a page needs is asked for, and how long the page before it stays for that: until all of it is here, and then everything stands there together (asked for so, 2026-12-24). What that is, is said by `look/needs.ts` and `look/needs-behind.ts`.
import type { GameClient } from "../../../packages/shell/src/game.ts";
import { pageName } from "../../../packages/shell/src/game.ts";
import { hasSmall, smallComes } from "../../../packages/shell/src/art/small.ts";
import { url } from "../look/art.ts";
import { fetched, keepsClear } from "../look/fetched.ts";
import { FIRST_CHART, inOrder, type Need, needsFirst } from "../look/needs.ts";
import { handNames } from "../look/plain-hands.ts";
import { seen, soften } from "../look/softly.ts";
import { wanted } from "../look/wanted.ts";
import type { Observation } from "../rules/observe.ts";
import { fights, fightsCome, rest, restComes } from "./behind.ts";
import type { Shape } from "./engine.ts";
import { routeOf } from "./route.ts";
import { lettersCome, lettersWanted } from "./theme.ts";

/** The pages that the first script draws, by the shell's names. */
const FIRST: ReadonlySet<string> = new Set(["title", "newRun", "run"]);
/** The script that this page is drawn with, as long as it is not here. */
const script = (page: string): (() => Promise<unknown>) | null => (FIRST.has(page) ? null : page === "fight" ? (fights() === null ? fightsCome : null) : rest() === null ? restComes : null);

/** The one list: for a page, by the shell's name of it, the most important first. `obs` null: of a run that is yet to begin. */
export function needsOf(page: string, obs: Observation | null): readonly Need[] {
  if (page === "title" || page === "newRun") return [];
  const its = script(page), pictures = !wanted ? [] : obs === null ? FIRST_CHART : (rest()?.needsAt ?? needsFirst)(obs);
  // Before the last of an act a scene may lie over the fight, and that is one of the other pages.
  const meets = page === "fight" && obs !== null && "at" in obs.page && obs.page.at === "fight" && obs.page.rank === "boss" && rest() === null;
  return [...(its === null ? [] : [its()]), ...(meets ? [restComes()] : []), ...lettersWanted(), ...pictures];
}
/** So long after the press the page before stays for pictures, ms (asked for so, 2026-12-24). */
const LONGEST = 5000;
/** What stands on the second sheet of small copies: that is asked for before any large picture, as the first is with the page. */
const FIGHTS = handNames().map(url);
/** All of these, sharp. */
const large = (all: readonly Need[]): Promise<unknown> => Promise.allSettled(all.map((n) => (typeof n === "string" ? fetched(n, "now") : n)));
/** The least that this can be shown by: the small copy of each, and what has none itself. All ships of a fight, her cargo and her hands are in the time of two or three large pictures. */
const small = (all: readonly Need[]): Promise<unknown> => Promise.allSettled(all.map((n) => (typeof n !== "string" ? n : hasSmall(n) ? smallComes(n) : fetched(n, "now"))));

// Until it is known where the page goes on, nothing large of the title has the line: a button that was pressed before the script was here may have a page behind it that is waited for already (asked for so, 2026-12-24).
let clear = (): void => undefined;
if (typeof document !== "undefined" && document.querySelector(".hf-start") !== null) { keepsClear(new Promise<void>((done) => { clear = done; setTimeout(done, 2 * LONGEST); })); }
/** Whether one was. It is done as the title first stands there, and nothing on the button says so any more then. */
const EARLY = typeof document !== "undefined" && document.querySelector(".hf-start[data-kept-press]") !== null;

/** The run that Continue goes on with, as the title has it. The script and the small copies for its page are asked for as the title stands there, then the page's own pictures, and behind them the large ones of the title itself (asked for so, 2026-12-24). */
let kept: Observation | null = null, told = false;
export const goesOnWith = (): Observation | null => kept;
export function willGoOn(obs: Observation | null): void {
  if (told && kept === obs) return; told = true; kept = obs; if (obs === null) { if (!EARLY) { void small(FIGHTS); void lettersCome(); clear(); } return; }
  const page = pageName(routeOf(obs)), all = (): readonly Need[] => needsOf(page, obs);
  void Promise.all([small(all()), script(page)?.()]).then(() => small(all())).then(() => large(all())).then(clear);
}

// How long the page before stays is the shell's own to say as soon as it takes the list itself: then `needsOf` is what is left of all this.
/** A press that was made before the script was here is done as that begins, and counts from the page's opening. */
const BEGAN = performance.now(), BEGINS = 2000, ofPress = (): number => { const now = performance.now(); return now - BEGAN < BEGINS ? 0 : now; };
/** When a way in was pressed on the title whose page has not come yet. */
let pressed: number | null = null;
const after = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
const settled = new WeakSet<Promise<unknown>>();
const isMet = (need: Need): boolean => (typeof need === "string" ? seen(need) !== null : settled.has(need));
/** The page comes up now, with what there is of it. */
const comesUp = (all: readonly Need[]): void => { void small(FIGHTS); soften(inOrder(all.filter((n) => typeof n === "string"))); clear(); };
/** `by`: when it was pressed. Null: all of it is here. Else settles when it is, or when it was waited for long enough: then the small copies stand for what is wanting. */
function comes(all: () => readonly Need[], script: (() => Promise<unknown>) | null, by: number, most = LONGEST): Promise<unknown> | null {
  const now = all(); for (const n of now) if (typeof n !== "string") n.then(() => settled.add(n), () => settled.add(n));
  if (now.every(isMet)) { clear(); return null; }
  const long = Math.max(0, Math.min(most, by + LONGEST - performance.now())), least = small(now), sharp = long === 0 ? null : large(now), late = after(long);
  return (async () => {
    // Behind its script there may be more that it needs.
    if (script !== null) await script();
    const its = script === null ? now : all(), whole = Promise.all([late, least, script === null ? null : small(its)]);
    await Promise.race([whole, after(LONGEST), ...(sharp === null ? [] : [Promise.all([sharp, script === null ? null : large(its)])])]);
    comesUp(its);
  })();
}
/** The page that was waited for: it comes now, with what there is. */
let waited: { readonly page: string; readonly at: number } | null = null;
const hasWaited = (page: string): void => { waited = { page, at: performance.now() }; };
/** She puts her cranes away between the two at the most, ms. */
const SOON = 3000;
/** For the page that a press on the title brings: she stands there as she did for so long, and the button is lit. Of a run that is yet to begin what every first chart shows; then that chart is there with her, and what else is on it stands there softly. */
export function awaits(obs: Observation | null): Promise<unknown> | null { const page = pageName(routeOf(obs)); pressed = ofPress(); const it = comes(() => needsOf(page, obs), script(page), pressed, obs === null ? LONGEST / 2 : LONGEST); if (it === null) { hasWaited(page); return null; } return it.then(() => hasWaited(page)); }
/** For the tutorial, whose board is under no run. */
export const lessonComes = (): Promise<unknown> | null => { void small(FIGHTS); return comes(() => [...lettersWanted(), ...(fights()?.lessonNeeds() ?? [fightsCome()])], script("fight"), ofPress()); };
export const needs: NonNullable<GameClient<Shape>["needs"]> = (page, obs) => {
  const all = (): readonly Need[] => needsOf(page, obs), by = pressed ?? ofPress(); pressed = null;
  if (waited?.page === page && performance.now() - waited.at < SOON) { waited = null; comesUp(all()); return null; }
  return comes(all, script(page), by)?.then(() => hasWaited(page)) ?? null;
};
