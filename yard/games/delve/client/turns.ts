// How one page of Delve! gives way to the next (2026-12-23, as asked: "how one page becomes the next", in its own hand: "she
// steps on, the hill moves past"). The shell keeps a picture of the page that goes over the one that comes (packages/shell/
// src/app/turn.ts) and this is how the picture goes: at a stop of the map it is walked into, about that stop (walk.tsx says
// where it is in the window), and a reward or a stall she goes straight on from into a fight about its way out; as a run starts or goes on, about the mine's door; back to the map the place goes into the room it was dug
// in, where she stands; and anywhere else it fades.

import { TURN_MS } from "../../../packages/shell/src/app/turn.ts";
import { NIGHT_MORE } from "./first-night.ts";
import { LEAVES } from "./her-times.ts";

/** The part of a page's name while a list is open over it: the deck at the crusher and at the bunk's fire, the forge's in the night (views.tsx `route`). */
export const OPENED = "opened";
const isOpened = (name: string): boolean => name.endsWith(`:${OPENED}`);
/** What lies over a page, by its name, and is no page: the shell's own short fade is right for it. */
const OVER = /^(intro|over:|drawer:)/;
const HOME = new Set(["title", "newRun"]);
/**
 * What she walks on from straight into a fight, with no map between (2026-12-23, as asked: "from a reward or the stall
 * straight into a fight the three steps of the map are heard and the picture closes in as it does from the map").
 */
export const walksOn = (from: string, to: string): boolean => to === "fight" && /^(reward|service)\b/.test(from) && !nightFell(from, to);
/** How the part of the first morning's page of prizes begins (views.tsx `route`): the night of the first fight has fallen by the time that page turns, and she stands where the fight has her (first-night.ts). */
export const MORNING = "first-";
const nightFell = (from: string, to: string): boolean => to === "fight" && from.startsWith(`reward:${MORNING}`);

/** Whether the page that opens now is one she comes to on foot (skin/her-ways.ts): from the map, from the title, or from a room or a stall straight into a fight. */
export function comesOnFoot(): boolean {
  const { turnFrom, turnTo } = typeof document === "undefined" ? {} : document.documentElement.dataset;
  return turnFrom !== undefined && (turnFrom === "run" || turnFrom === "title" || walksOn(turnFrom, turnTo ?? ""));
}

/** How long a page closes in on where she goes, ms at Normal. */
export const TURN_IN = 400;
/** From when on the page it closes in on is seen, ms at Normal. */
export const SEEN_IN = 300;

/** How long each turn takes, ms at Normal; undefined for the shell's own. */
export function turn(from: string, to: string): { readonly ms: number } | undefined {
  if (OVER.test(from) || OVER.test(to)) return undefined;
  // Regression (a run filmed, 2026-12-23): a list opened over its page and shut in one frame, two thirds of the page at once.
  if (isOpened(from) !== isOpened(to) && from.replace(`:${OPENED}`, "") === to.replace(`:${OPENED}`, "")) return { ms: TURN_MS.over };
  // A second choice stands in the same room: she and the rock stay, and her blow opens it on the next (skin/theatre.tsx `WonRoom`; as asked, 2026-12-24).
  if (from.startsWith("reward") && to.startsWith("reward")) return { ms: 0 };
  if (HOME.has(from) && HOME.has(to)) return { ms: 380 };
  if (from === "title" && to !== "ending") return { ms: 480 - LEAVES.ms };
  if (HOME.has(from) && to !== "ending") return { ms: 480 };
  if (nightFell(from, to)) return { ms: TURN_IN - NIGHT_MORE };
  if (from === "run" || walksOn(from, to)) return { ms: TURN_IN };
  // The run's end comes slowly off the stage it ended on (2026-12-23, as asked: "the turn has a breath before it").
  if (from === "fight" && to === "ending") return { ms: 560 };
  return to === "run" ? { ms: 380 } : undefined;
}

const PAGE = (end: "from" | "to", at = "turn"): string => ["intro", "title", "newRun"].map((p) => `:not([data-${at}-${end}="${p}"])`).join("") + ["over:", "drawer:"].map((p) => `:not([data-${at}-${end}^="${p}"])`).join("");
const OLD = "::view-transition-old(root)";
/**
 * From the title to the wagers' page and back (2026-12-23, as asked: "DELVE! of blocks stays standing on its ledge as
 * the page turns, what was under it sinks away and the choice comes up in its place"): the name is a piece of its own on both
 * pages, so is what stands under it, and the one under goes before the other comes. The pieces are named for this turn alone.
 */
const AT_HOME = `html:is(${["goes", "turn"].flatMap((at) => [["title", "newRun"], ["newRun", "title"]].map(([a, b]) => `[data-${at}-from="${a}"][data-${at}-to="${b}"]`)).join(",")})`;
const HOME_CSS = `
@keyframes delve-sinks { to { transform: translateY(56px); opacity: 0; } }
@keyframes delve-comes-up { 0%, 45% { transform: translateY(56px); opacity: 0; animation-timing-function: cubic-bezier(0.1, 0.7, 0.3, 1); } }
${AT_HOME} :is(.mine-title [data-region="title"] h1, .mine-title [data-region="new-run"] > h2) { view-transition-name: delve-name; }
${AT_HOME} .mine-title :is([data-region="title"], [data-region="new-run"]) { view-transition-name: delve-under; }
${AT_HOME}::view-transition-group(delve-name), ${AT_HOME}::view-transition-new(delve-name), ${AT_HOME}::view-transition-group(delve-under) { animation: none; }
${AT_HOME}::view-transition-group(delve-under) { z-index: 1; }
${AT_HOME}::view-transition-old(delve-name) { display: none; }
${AT_HOME}${OLD} { animation-duration: calc(var(--turn-ms) * 0.4); }
${AT_HOME}::view-transition-old(delve-under) { mix-blend-mode: normal; animation: delve-sinks calc(var(--turn-ms) * 0.45) cubic-bezier(0.5, 0, 0.9, 0.6) both; }
${AT_HOME}::view-transition-new(delve-under) { mix-blend-mode: normal; animation: delve-comes-up var(--turn-ms) both; }
`;

/** What still hangs over the stage of a fight that is over is no part of its picture, which lies over the room it was won in (2026-12-23, as asked: "nothing of the numbers' layer is on the page"). */
const OVER_CSS = `html[data-goes-from="fight"]:is([data-goes-to^="reward"], [data-goes-to="ending"]) [data-region="fx"] { visibility: hidden; }\n`;

/**
 * From one page of a run to the next her belt, the rock at the right edge and the corner's stones stay where they are: each is a
 * picture of its own over the one that closes in or goes off, whole until that one is all but gone, and under it the next
 * page's takes presses.
 *
 * Not on a turn the shell calls a cut, as it does the first one from the title that stands before the script. Regression (a
 * first press filmed on a slow line, 2026-12-25): the belt and the stones of the page that came stood over the title before
 * the rest of that page.
 */
const IN_RUN = `html[data-goes-from]:not([data-goes-from="cut"])${PAGE("from", "goes")}${PAGE("to", "goes")}`;
const STAYS_CSS = ['[data-region="run-bar"] > [data-region="belt"]', '[data-region="run-bar"] > [data-region="depth"]', '[data-region="corner"]']
  .map((piece, i) => `${IN_RUN} ${piece} { view-transition-name: delve-stays-${i} !important; }
::view-transition-old(delve-stays-${i}) { animation: delve-stays var(--turn-ms) both; }\n`)
  .join("") + "@keyframes delve-stays { 80% { opacity: 1; } to { opacity: 0; } }\n";

/**
 * Pages with one ground, on which she goes on: the page's picture is of what lies under the stage alone (skin/theatre.tsx says
 * where that ends), so the stage goes on and there is one of her in every frame, and the rest gives way as any page's does.
 *
 * - From one board of the lesson to the next (2026-12-24, as asked: "the next one walks in over the same ground. One Wren in
 *   every frame. The line at the top changes when he stands."): the line changes at once.
 * - From a fight to the room it was won in, and from one choice there to the next. Regression (the ends of fights filmed,
 *   2026-12-24): she swung at the rock already while the page that went faded over her, two of her for 150 ms.
 */
const ONE_GROUND: readonly (readonly [from: string, to: string])[] = [["fight:lesson", "fight:lesson"], ["fight", "reward"], ["reward", "reward"]];
const GROUND_CSS = `html:is(${ONE_GROUND.map(([a, b]) => `[data-turn-from^="${a}"][data-turn-to^="${b}"]`).join(",")}):not([data-turn-to^="reward:${MORNING}"])${OLD} { clip-path: inset(var(--stage-foot, 0px) 0 0 0); }\n`;

/** As a run begins what was pressed on the title sinks away, as it does for the wagers' page, while she goes (skin/title.ts `LEAVES`). */
const LEAVES_CSS = `.mine-title[data-leaves] [data-region="title"] > :not(h1) { animation: delve-sinks var(--leaves-ms) cubic-bezier(0.5, 0, 0.9, 0.6) both; pointer-events: none; }\n`;

export const TURN_CSS = `${HOME_CSS}${OVER_CSS}${STAYS_CSS}${GROUND_CSS}${LEAVES_CSS}@keyframes delve-turn-into { 0% { transform: none; opacity: 1; } 45% { opacity: 1; } 100% { transform: scale(2.1); opacity: 0; } }
@keyframes delve-turn-off { from { transform: none; opacity: 1; } 55% { opacity: 1; } to { transform: scale(0.1); opacity: 0; } }
html[data-turn-from="run"]${PAGE("to")}${OLD} { transform-origin: var(--stop-x, 50%) var(--stop-y, 50%); animation: delve-turn-into var(--turn-ms) cubic-bezier(0.5, 0, 0.8, 0.6) both; }
html:is([data-turn-from^="reward"]:not([data-turn-from^="reward:${MORNING}"]), [data-turn-from^="service"])[data-turn-to="fight"]${OLD} { transform-origin: var(--on-x, 50%) var(--on-y, 50%); animation: delve-turn-into var(--turn-ms) cubic-bezier(0.5, 0, 0.8, 0.6) both; }
html[data-turn-from^="service"] { --on-x: 57% !important; --on-y: 40% !important; }
html[data-turn-from="newRun"]:not([data-turn-to="ending"])${PAGE("to")}${OLD} { transform-origin: 74% 46%; animation: delve-turn-into var(--turn-ms) cubic-bezier(0.5, 0, 0.8, 0.6) both; }
html[data-turn-to="run"]${PAGE("from")}${OLD} { transform-origin: var(--here-x, 50%) var(--here-y, 24%); animation: delve-turn-off var(--turn-ms) cubic-bezier(0.45, 0, 0.35, 1) both; }
`;
