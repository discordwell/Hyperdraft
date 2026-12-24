// How one page gives way to the next where the page that goes is a picture over the one that comes (packages/shell/src/
// app/turn.ts keeps it, and says when). A fight that is over goes off the land it was fought on: the hand and the ground under
// it down, and the land and the lever stay; where the run ends there the lever goes down and out. The chart opens at the stop she has rolled to, and the fight or the
// stop is seen through it. Every page that gives way to the chart goes in pieces of its own (going.ts), so there is no
// picture of it: the shell cuts there.
//
// The title and the new-run page are one stretch of line (front.ts): the train pulls on, and what is lettered on it goes
// with it. Whatever comes after either is seen as from a train's window: the page goes off to the left with her train on it.

import { CORNER } from "../../../packages/shell/src/ui/corner.ts";
import { ON_BOARD } from "./board.tsx";
import { newRunLayout, titleLayout } from "./front.ts";
import { FIG } from "./shape.tsx";

/** How long each takes, in ms at Normal. A station's two choices stood on the chart itself until it had a page: it opens as fast as they came out there. */
export const TURNS = { won: 420, opens: 420, station: 240, /** As long as the stage takes to roll her on (stage/director.ts `roll`). */ rolls: 700, leaves: 420, cab: 220 } as const;

/** The pages that are the act's chart, by the names the shell gives a page (its route and its part). */
const CHART: ReadonlySet<string> = new Set(["run", "rest"]);
/** The two pages her train stands on before a run. */
const FRONT: ReadonlySet<string> = new Set(["title", "newRun"]);
/** The pages a stop opens, from the chart. */
const stops = (page: string): boolean => page === "run:stop" || page === "reward" || page.startsWith("service:");

/** The act's chart over a page (chart.tsx `MapOver`). */
const MAP_OVER = `drawer:${CORNER.map}`;
const onBoard = (over: string): boolean => over.startsWith("drawer:") && ON_BOARD.has(over.slice("drawer:".length));

/** The turn from one page to another, for `GameClient.turn`: its time, null for a cut, undefined for the shell's own fade. */
export function turn(from: string, to: string): { readonly ms: number } | null | undefined {
  if (FRONT.has(from) && FRONT.has(to)) {
    car();
    return { ms: TURNS.rolls };
  }
  // Steel is not seen through: the board comes up on its posts (rows.tsx), turns its flaps to be another page, and is gone.
  if (onBoard(from) || onBoard(to)) return null;
  // The chart called up over a page is there with the press, and the page is back with the next.
  if (from === MAP_OVER || to === MAP_OVER) return null;
  if (FRONT.has(from) && !/^(?:drawer|over):/.test(to)) return { ms: TURNS.leaves };
  // The opening's last painting opens on Daisy, and she stands in the cab behind it.
  if (from === "intro") return { ms: TURNS.cab };
  if (from === "fight" && (to === "reward" || to === "ending")) return { ms: TURNS.won };
  if (CHART.has(to)) return CHART.has(from) || from === "reward" || stops(from) ? null : undefined;
  if (CHART.has(from) && (to === "fight" || stops(to))) {
    she();
    return { ms: to === "service:station" ? TURNS.station : TURNS.opens };
  }
  return undefined;
}

/** Says for the sheet where her engine stands, in the window's px and in the page's own: the chart opens there. */
function she(): void {
  if (typeof document === "undefined") return;
  const r = document.querySelector("[data-engine]")?.getBoundingClientRect();
  const app = document.querySelector<HTMLElement>('[data-region="app"]');
  const [x, y] = r === undefined ? [innerWidth / 2, innerHeight / 2] : [r.left + r.width / 2, r.top + r.height / 2];
  const a = app?.getBoundingClientRect() ?? { left: 0, top: 0, width: innerWidth };
  const k = app === null || app.offsetWidth === 0 ? 1 : a.width / app.offsetWidth;
  const root = document.documentElement.style;
  for (const [name, px] of [["--she-x", x], ["--she-y", y], ["--she-in-x", (x - a.left) / k], ["--she-in-y", (y - a.top) / k]] as const) root.setProperty(name, `${Math.round(px)}px`);
}

/** Says for the sheet where the car the menu is lettered on stands on the title, and how far from there and how much larger it is on the new-run page. */
function car(): void {
  const app = typeof document === "undefined" ? null : document.querySelector<HTMLElement>('[data-region="app"]');
  if (app === null || app.offsetWidth === 0) return;
  const size = { w: app.offsetWidth, h: app.offsetHeight };
  const form = app.dataset["form"] === "phone" ? "phone" : "desk";
  const [here, there] = [titleLayout(size, form).pictures.car, newRunLayout(size, form, false).pictures.car];
  const root = document.documentElement.style;
  for (const [name, px] of [["--car-x", here.x], ["--car-y", here.y], ["--car-dx", there.x - here.x], ["--car-dy", there.y - here.y]] as const) root.setProperty(name, `${px.toFixed(2)}px`);
  root.setProperty("--car-k", (there.w / here.w).toFixed(4));
  root.setProperty("--box-k", (app.getBoundingClientRect().width / size.w).toFixed(4));
}

/** Both ends of a turn as they stand on the page's root (the shell's turn.ts): while the page that goes is kept, for its pieces' names, and from then on. */
type Kept = "goes" | "turn";
const from = (page: string, to: string, at: Kept): string => `html[data-${at}-from="${page}"][data-${at}-to${to}]`;
const over = (what: string, at: Kept = "turn", to: readonly string[] = ['="reward"', '="ending"']): string => to.map((t) => from("fight", t, at) + what).join(", ");
/** The chart going, on each page it is on, to each page of `to`. */
const chart = (to: readonly string[], what: string, at: Kept = "turn"): string => [...CHART].flatMap((page) => to.map((t) => from(page, t, at) + what)).join(",\n");
const STOPS = ['="run:stop"', '="reward"', '^="service:"'];
const FIGHT = ['="fight"'];
/**
 * What of the fight goes its own way, each by a name of its own while the shell takes its picture: all that stands over
 * the land fades, the ground of the hand goes down, and the hand and the lever. The land itself is in no picture, for it
 * goes on. Regression (a film, 2026-12-23): it faded over itself, and the foe who had just been thrown stood twice.
 */
const PIECES = { out: '[data-region="fight"]', ground: '[data-region="band"]', hand: '[data-zone="hand"]', lever: '[data-region="lever"]' } as const;
/**
 * The page of what the fight paid has the same lever in the same place: there it is one piece of both pages, over all that
 * goes down behind it, and only its faces change.
 */
const PAID = ['="reward"'];
const goesFor = (piece: string): readonly string[] | undefined => (piece === "lever" ? ['="ending"'] : undefined);

/** A picture with a hole in it that opens round a place: what comes is seen through it. */
const holeAt = (x: string, y: string): string => {
  const hole = `radial-gradient(circle at ${x} ${y}, transparent var(--hole), black calc(var(--hole) + 1.5px))`;
  return `-webkit-mask-image: ${hole}; mask-image: ${hole}`;
};
const opensAt = (x: string, y: string): string => `{ animation: lt-hole var(--turn-ms) cubic-bezier(.5, 0, .75, .4) both; ${holeAt(x, y)} }`;

/** Between the title and the new-run page: the browser's picture of each piece that goes, and the page that comes. */
const ROLL = "cubic-bezier(.65, 0, .35, 1)";
const goes = (a: string, b: string, what: string): string => `${from(a, `="${b}"`, "goes")} ${what}`;
const on = (a: string, b: string, what: string): string => from(a, `="${b}"`, "turn") + what;
const boxed = (v: string): string => `calc(var(${v}) * var(--box-k, 1))`;
const FRONT_CSS = `
@keyframes lt-on { to { transform: translate(${boxed("--car-dx")}, ${boxed("--car-dy")}) scale(var(--car-k, 1)) } }
@keyframes lt-back { from { translate: var(--car-dx) var(--car-dy); scale: var(--car-k, 1) } }
@keyframes lt-up { from { translate: 0 40%; opacity: 0 } }
@keyframes lt-down { to { translate: 0 40%; opacity: 0 } }
@keyframes lt-past { to { translate: -100% 0 } }
@keyframes lt-aboard { to { scale: 1.3 } }
${goes("title", "newRun", '[data-region="title-board"]')} { view-transition-name: lt-menu }
${goes("title", "newRun", '[data-region="title-head"]')} { view-transition-name: lt-head }
${goes("newRun", "title", '[data-region="picks"]')} { view-transition-name: lt-picks }
/* The train on the stage under them is one and the same, so nothing of the page that goes lies over it. */
${on("title", "newRun", "::view-transition-old(root)")}, ${on("newRun", "title", "::view-transition-old(root)")} { animation: none; opacity: 0 }
${on("title", "newRun", "::view-transition-old(lt-menu)")} { transform-origin: ${boxed("--car-x")} ${boxed("--car-y")}; animation: lt-on var(--turn-ms) ${ROLL} both }
${on("title", "newRun", "::view-transition-old(lt-head)")} { animation: lt-dims calc(var(--turn-ms) * .3) ease-out both }
${on("title", "newRun", ' [data-region="picks"]')} { animation: lt-up calc(var(--turn-ms) * .5) cubic-bezier(.2, .8, .3, 1) calc(var(--turn-ms) * .3) both }
${on("newRun", "title", "::view-transition-old(lt-picks)")} { animation: lt-down calc(var(--turn-ms) * .4) cubic-bezier(.5, 0, .9, .6) both }
${on("newRun", "title", ' [data-region="title-board"]')} { transform-origin: var(--car-x) var(--car-y); animation: lt-back var(--turn-ms) ${ROLL} both }
${on("newRun", "title", ' [data-region="title-head"]')} { animation: yard-comes calc(var(--turn-ms) * .4) ease-out calc(var(--turn-ms) * .5) both }
${[...FRONT].map((page) => `html[data-turn-from="${page}"]:not([data-turn-to="title"], [data-turn-to="newRun"], [data-turn-to^="drawer"], [data-turn-to^="over"])::view-transition-old(root)`).join(", ")} { animation: lt-past var(--turn-ms) cubic-bezier(.45, .05, .35, 1) both }
/* Out of the opening's last painting the page goes in to her under the cab's roof: it opens where she stands in it, and never fades over the cab behind. */
html[data-turn-from="intro"]:not([data-turn-to="newRun"])::view-transition-old(root) { transform-origin: 56% 42%; animation: lt-aboard var(--turn-ms) cubic-bezier(.5, 0, .8, .7) both, lt-hole var(--turn-ms) cubic-bezier(.5, 0, .75, .4) both; ${holeAt("56%", "42%")} }
`;

export const TURNS_CSS = `
@property --hole { syntax: "<length>"; inherits: false; initial-value: 0px; }
@keyframes lt-out { 20%, to { opacity: 0 } }
@keyframes lt-gone { from, to { opacity: 0 } }
@keyframes lt-dims { to { opacity: 0 } }
@keyframes lt-ground { 60%, to { translate: 0 105% } }
@keyframes lt-hand { 50%, to { translate: 0 110% } }
@keyframes lt-lever { 65%, to { translate: 10% 60% } }
@keyframes lt-late { from, 70% { opacity: 0 } }
@keyframes lt-hole { from { --hole: 0px } to { --hole: 130vmax } }
${Object.entries(PIECES).map(([name, on]) => `${over(` ${on}`, "goes")} { view-transition-name: lt-${name} }`).join("\n")}
${over(` ${PIECES.lever}`, "turn", PAID)} { view-transition-name: lt-lever }
/* The lever hangs from a point: a picture is taken of what has a size, so it is the whole page's while one is. */
${over(` ${PIECES.lever}`, "goes")}, ${over(` ${PIECES.lever}`, "turn", PAID)} { width: 100%; height: 100% }
${over("::view-transition-group(lt-lever)", "turn", PAID)} { z-index: 1 }
${["old", "new"].map((which) => over(`::view-transition-${which}(lt-lever)`, "turn", PAID)).join(", ")} { animation-duration: calc(var(--turn-ms) * 0.4) }
${over("::view-transition-old(root)")} { animation: lt-gone var(--turn-ms) both }
${Object.keys(PIECES).map((name) => `${over(`::view-transition-old(lt-${name})`, "turn", goesFor(name))} { animation: lt-${name} var(--turn-ms) cubic-bezier(.5, 0, .9, .6) both }`).join("\n")}
/* A card or a fitting that has set off to the bar (going.ts) is not in the picture of the page it was on. */
html[data-goes-from] [data-took] { view-transition-name: lt-took }
::view-transition-old(lt-took) { animation: lt-gone var(--turn-ms) both }
${chart(STOPS, "::view-transition-old(root)")} ${opensAt("var(--she-x, 50%)", "var(--she-y, 50%)")}
${chart(FIGHT, ' [data-part="chart"]', "goes")} { view-transition-name: lt-chart }
/* Her plate comes once her train, which grows from the strip, is over it. */
${chart(FIGHT, ` [data-plate-of="${FIG.hero}"]`)} { animation: lt-late var(--turn-ms) ease-out both }
${chart(FIGHT, "::view-transition-old(root)")} { animation: lt-gone var(--turn-ms) both }
${chart(FIGHT, "::view-transition-old(lt-chart)")} ${opensAt("var(--she-in-x, 50%)", "var(--she-in-y, 50%)")}
${FRONT_CSS}`;

if (typeof document !== "undefined") document.head.append(Object.assign(document.createElement("style"), { id: "last-train-turns", textContent: TURNS_CSS }));
