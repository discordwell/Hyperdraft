// What a page needs, as the shell asks for it (`GameClient.needs`): the page before stays until all of it is here, and then everything stands there together (asked for so, 2026-12-24). Which pictures those are is said by `look/needs.ts` and
// `look/needs-behind.ts`. Here is what only this game does with them: when the time is up a small copy stands for each that is wanting, and on the title what comes next is asked for before anybody presses.
import { LONGEST_MS } from "../../../packages/shell/src/app/whole.ts";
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
/** What stands on two more sheets of small copies, her hands and the ships of the first act: they are asked for before any large picture, as the first sheet is with the page. */
const FIGHTS = [...handNames(), "snatcher-ink"].map(url);
/** All of these, sharp. */
const large = (all: readonly Need[]): Promise<unknown> => Promise.allSettled(all.map((n) => (typeof n === "string" ? fetched(n, "now") : n)));
/** The least that this can be shown by: the small copy of each, and what has none itself. All ships of a fight, her cargo and her hands are in the time of two or three large pictures. */
const small = (all: readonly Need[]): Promise<unknown> => Promise.allSettled(all.map((n) => (typeof n !== "string" ? n : hasSmall(n) ? smallComes(n) : fetched(n, "now"))));

// Until it is known where the page goes on, nothing large of the title has the line: a button that was pressed before the script was here may have a page behind it that is waited for already (asked for so, 2026-12-24).
let clear = (): void => undefined;
if (typeof document !== "undefined" && document.querySelector(".hf-start") !== null) { keepsClear(new Promise<void>((done) => { clear = done; setTimeout(done, 2 * LONGEST_MS); })); }
/** Whether one was, whose page has not been asked for yet. It is done as the title first stands there, and nothing on the button says so any more then. */
let early = typeof document !== "undefined" && document.querySelector(".hf-start[data-kept-press]") !== null;

/** The run that Continue goes on with, as the title has it. The script and the small copies for its page are asked for as the title stands there, then the page's own pictures, and behind them the large ones of the title itself (asked for so, 2026-12-24). */
let kept: Observation | null = null, told = false;
export const goesOnWith = (): Observation | null => kept;
export function willGoOn(obs: Observation | null): void {
  if (told && kept === obs) return; told = true; kept = obs; if (obs === null) { if (!early) { void small(FIGHTS); void lettersCome(); clear(); } return; }
  const page = pageName(routeOf(obs)), all = (): readonly Need[] => needsOf(page, obs);
  void Promise.all([small(all()), script(page)?.()]).then(() => small(all())).then(() => large(all())).then(clear);
}

const settled = new WeakSet<Promise<unknown>>(), after = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));
const isMet = (need: Need): boolean => (typeof need === "string" ? seen(need) !== null : settled.has(need));
/** Settles when all of these are here, or at `until`: then a small copy stands for each that is wanting. Null: none is wanting. */
function sharpOrSoft(all: readonly Need[], until: number): Promise<unknown> | null {
  for (const n of all) if (typeof n !== "string") n.then(() => settled.add(n), () => settled.add(n));
  const wanting = all.filter((n) => !isMet(n)); if (wanting.length === 0) { clear(); return null; }
  // The script and the small copies have the line before any large picture: without them nothing of the page is seen (measured 2026-12-24: beside 900 KB of pictures the script of a fight came after ten seconds instead of two).
  const least = small(wanting), time = until - performance.now(), /* where there is none it comes softly, and the large ones have the line when their turn comes */ here = time <= 0 ? least : Promise.race([least.then(() => large(wanting)), Promise.all([least, after(time)])]);
  return Promise.race([here, after(LONGEST_MS)]).then(() => { void small(FIGHTS); clear();
    // What stands there softly can be pressed, and what that leads to is the script of a fight: beside the large pictures of a first chart it came four seconds after the press (measured 2026-12-26).
    const script = fights() === null ? Promise.race([fightsCome(), after(LONGEST_MS)]) : null; if (script !== null) keepsClear(script);
    soften(inOrder(wanting.filter((n) => typeof n === "string")), script); });
}
/** The same for a page: what it needs besides may be known only when its script is here (`its`), and without that it does not come at all (`behind` in `index.tsx`). */
function comes(all: () => readonly Need[], its: (() => Promise<unknown>) | null, until: number): Promise<unknown> | null {
  const now = sharpOrSoft(all(), until); return its === null ? now : Promise.all([now, its().then(() => sharpOrSoft(all(), until))]);
}
/** Until when what a press brings is waited for: five seconds from that press (asked for so, 2026-12-24). One that was made before the script was here is done as that begins, and has had its time by then: its page comes with the small copies. */
const fromNow = (): number => { const past = early; early = false; return past ? 0 : performance.now() + LONGEST_MS; };
let until: number | null = null;
/** For the page that a press on the title brings: she stands there as she did for so long, and the button is lit. The page has what is left of its time then. A run that is yet to begin has half of it, for what every first chart shows; then that chart is there with her, and what else is on it stands there softly. */
export function awaits(obs: Observation | null): Promise<unknown> | null { const page = pageName(routeOf(obs)); until = fromNow(); return comes(() => needsOf(page, obs), script(page), obs === null ? until - LONGEST_MS / 2 : until); }
/** After the comic the first chart comes as soon as it can stand softly, and what is late grows sharp there (asked for so, 2026-12-26: the title stood for ten seconds more after Skip). */
export function atOnce(): void { early = false; until = 0; }
/** For the tutorial, whose board is under no run. */
export const lessonComes = (by = fromNow()): Promise<unknown> | null => { void small(FIGHTS); return comes(() => [...lettersWanted(), ...(fights()?.lessonNeeds() ?? [])], script("fight"), by); };
/** Where she comes to from the chart the page is there as soon as it can stand softly, and what is late grows sharp (asked for so, 2026-12-26: five seconds of standing still before a first fight were too long). On a quick line nothing is late after so many ms, and nobody sees anything softly. Under the test hooks the site takes the game's picture, and waits for all of it. */
const SHARP = 700, setsOut = (page: string): boolean => page !== "run" && !new URLSearchParams(globalThis.location?.search ?? "").has("hooks") && typeof document !== "undefined" && document.querySelector('.hf[data-page="chart"]') !== null;
export const needs = (page: string, obs: Observation | null): Promise<unknown> | null => { const by = until ?? (setsOut(page) ? performance.now() + SHARP : fromNow()); until = null; return comes(() => needsOf(page, obs), script(page), by); };
