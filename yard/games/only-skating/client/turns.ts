// How one page gives way to the next (packages/shell/src/app/turn.ts keeps the picture of the page that goes over the page
// that comes, which is live). She rides past the pages: what is over goes off to the left and what comes rides in from the
// right, and going back runs the other way. Each turn's time is here and its look; the times are ms at Normal.

import type { GameClient } from "../../../packages/shell/src/game.ts";
import { SCENE_OVER } from "../../../packages/shell/src/page.ts";
import { CURVE, PACE } from "./pace.ts";
import type { Shape } from "./shape.tsx";

/** Some of a turn's own time, so that a faster setting makes all of it shorter. */
const part = (ms: number, of: number): string => `calc(var(--turn-ms) * ${(ms / of).toFixed(4)})`;
const turning = (from: string, to: string): string => `html[data-turn-from="${from}"][data-turn-to="${to}"]`;

/** From the title to the page of boards and back: her name goes to its other place, the old words leave to the left, and the new ones ride in after them. */
const WORDS_MS = 340;
const words = (from: string, to: string, went: string, comes: string, each: string): string => {
  const at = turning(from, to);
  return `
${at} [data-sprayed] { view-transition-name: skate-name; }
${at} [data-region="${went}"] { view-transition-name: skate-words; }
${at}::view-transition-old(root) { animation: none; opacity: 0; }
${at}::view-transition-group(skate-name) { animation-duration: ${part(200, WORDS_MS)}; animation-timing-function: ${CURVE.ride}; }
${at}::view-transition-old(skate-name) { animation: none; opacity: 0; }
${at}::view-transition-new(skate-name) { animation: none; width: 100%; height: 100%; }
${at}::view-transition-old(skate-words) { animation: skate-leaves ${part(120, WORDS_MS)} ${CURVE.ride} both; }
${at} [data-region="${comes}"] ${each} { animation: skate-rides-in ${part(160, WORDS_MS)} ${CURVE.ride} both; }
${[2, 3, 4, 5, 6].map((n) => `${at} [data-region="${comes}"] ${each}:nth-child(${n}) { animation-delay: ${part(35 * (n - 1), WORDS_MS)}; }`).join("\n")}`;
};

/** On the page's root once she has ridden out of the title's picture, or the boards', for the run that begins (cover.tsx). */
export const RODE_OUT = "data-rode-out";
/** She has ridden out to the right, and the first picture comes from behind her: the page that goes is taken off from its left. */
const BEHIND_MS = 240;
const behindHer = ["title", "newRun"].flatMap((from) => ["intro", "fight", "run"].map((to) => `${turning(from, to)}[${RODE_OUT}]::view-transition-old(root)`)).join(", ");

/** On the map she pushes off, ms at Normal, and then is on her way. */
const PUSH = 80;
/** How long a step stands still for what the page shows of it (ways.ts), ms at Normal: her ride over the map, a card and a part on their way to her (takings.tsx). */
const RIDE_MS = 320;
/**
 * The quiet before a boss is hers: with the drum gone she pushes off once and rolls out, slower and slower, her wheels alone
 * on the stone, until they stop at his gate; and there she stands. Then the page opens, and he comes.
 */
export const GATE = { rolls: 1150, stands: 420 } as const;
export const HOLDS = { ride: PUSH + RIDE_MS, gate: PUSH + GATE.rolls + GATE.stands, card: 300, part: 320, /** No Brakes rolls to its axle. */ wheel: 1400 } as const;
const OFF = `${(PUSH / HOLDS.ride) * 100}%`;
/** Each way's own time at the player's speed (pace.ts `--way` is 200). */
const time = (ms: number): string => `calc(var(--way) * ${ms / 200})`;
const TIME = time(HOLDS.ride);

/** `data-riding` stands on the map meanwhile ("gate" on her way to a boss), and `data-bound` on the stop she is off to. */
const RIDE_SHEET = `
@keyframes skate-rides { 0% { translate: 0 0; } 8% { translate: calc(var(--dx) * -0.02) calc(var(--dy) * -0.02); } ${OFF} { translate: 0 0; } 100% { translate: var(--dx) var(--dy); } }
@keyframes skate-draws { 0%, ${OFF} { stroke-dashoffset: 1; } 100% { stroke-dashoffset: 0; } }
@keyframes skate-closes { from { scale: 1.15; } to { scale: 1; } }
[data-rides] { animation: skate-rides ${TIME} linear both; }
[data-rides-line] { animation: skate-draws ${TIME} linear both; }
[data-riding] [data-sweeps] { transition: left ${TIME} ease-in-out, top ${TIME} ease-in-out; }
[data-riding="gate"] [data-rides] { animation: skate-rides-to ${time(GATE.rolls)} cubic-bezier(.22,.62,.42,1) ${time(PUSH)} both; }
[data-riding="gate"] [data-rides-line] { animation: skate-draws-to ${time(GATE.rolls)} cubic-bezier(.22,.62,.42,1) ${time(PUSH)} both; }
@keyframes skate-rides-to { from { translate: 0 0; } to { translate: var(--dx) var(--dy); } }
@keyframes skate-draws-to { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
[data-bound] { animation: skate-closes var(--grab) var(--ride-ease) both; }
[data-riding] [data-stop-been="next"]:not([data-bound]) { opacity: 0.4; }
`;


/** Off the map the next page opens out of the ring she has stopped in (ride.tsx sets where that is). */
const RING_MS = 300;
const intoRing = `html[data-turn-from="run"]:is(:not([data-turn-to^="drawer:"], [data-turn-to^="over:"]), [data-turn-to^="over:${SCENE_OVER}"])`;
const OLD = "::view-transition-old(root)";

/**
 * A picture of the story is a page of its own, and is never faded in: it stands whole behind the page that goes, which
 * rides off to the left as one sheet and uncovers it from the right. So goes the last of them too, down to its lower edge,
 * and what comes stands still under it; two after one another cross in their own place (story-page.tsx).
 */
const PASSES_MS = 300;
/** How a page rides off as one sheet: off at once, and slower as its last edge goes. */
const SHEET = "cubic-bezier(.3,.35,.4,1)";
const isPicture = (page: string): boolean => page === "intro" || page.startsWith(`over:${SCENE_OVER}`);
const ofPicture = (end: "from" | "to"): string => `:is([data-turn-${end}="intro"], [data-turn-${end}^="over:${SCENE_OVER}"])`;
const elsewhere = (end: "from" | "to"): string => `:not(${["title", "newRun", "run", "intro"].filter((p) => end === "from" || p === "title" || p === "newRun").map((p) => `[data-turn-${end}="${p}"]`).join(", ")}, [data-turn-${end}^="over:"], [data-turn-${end}^="drawer:"])`;
const passes = `
html${ofPicture("from")}${elsewhere("to")}${OLD}, html${ofPicture("to")}${elsewhere("from")}${OLD} { animation: skate-passes var(--turn-ms) ${SHEET} both; }
@keyframes skate-passes { to { translate: var(--off, -100vw) 0; } }
@keyframes skate-slips { from { opacity: 0; translate: -64px 0; } }
`;

/**
 * Every other page of a run: what is over goes off to the left and what comes rides in from the right; out of a shop's or a
 * Rest's own page it runs the other way. The kerb stands still through all of it.
 */
const within = `html[data-turn-from]:not([data-turn-from="title"], [data-turn-from="newRun"], [data-turn-from="intro"], [data-turn-from="run"], [data-turn-from="ending"], [data-turn-to="title"], [data-turn-to="ending"], [data-turn-from^="drawer:"], [data-turn-to^="drawer:"], [data-turn-from^="over:"], [data-turn-to^="over:"])`;
const BACK = `[data-turn-from^="service:"]`;
/** What stands still: the kerb with the way on over it, the signs at the corner, and UNDO's list, over which each page she points at is shown. */
const PAGE = '[data-region="app"]', LIST = '[data-region="way-back"]', BAR = `:is([data-region="kerb"], [data-region="tail"], [data-region="corner"], ${LIST})`;
/** The turns whose picture of what goes would take the signs along, or lie over them: there they are a picture of their own, on top. */
const SIGNED = `:is(${within}, html[data-turn-from^="drawer:"])`;
/** The chalk line along the foot of a page that waits (`waits`), px. */
const CHALK = 6;
const pages = `
${within}${OLD} { animation: skate-goes var(--turn-ms) ${CURVE.ride} both; clip-path: inset(0 0 var(--kerb-h, 0px) 0); }
${within} ${PAGE} { animation: skate-comes var(--turn-ms) ${CURVE.ride} both; }
${within} ${BAR} { animation: skate-comes var(--turn-ms) ${CURVE.ride} both; --from: -40px; }
${within}${BACK}${OLD} { --off: 72px; }
/* Where the ground itself is another, it goes as one sheet, and what stands behind it is uncovered from the side it comes from. */
${within}:is([data-turn-from="fight"], [data-turn-to="run"])${OLD} { --off: -100vw; animation: skate-passes var(--turn-ms) ${SHEET} both; }
${within}${BACK}[data-turn-to="run"]${OLD} { --off: 100vw; }
${within}${BACK} ${PAGE} { --from: -40px; }
${within}${BACK} ${BAR} { --from: 40px; }
/* While the page that comes is waited for, the one that goes is the page: whole, down to the chalk line at its foot. */
html[data-waits]${OLD} { clip-path: inset(0 0 ${CHALK}px 0) !important; }
/* The button she pressed tells it where one fills (the shell's \`data-press-fills\`), and there is no line then. Seen 2026-12-25: a strip of the next page showed at the foot instead. */
html[data-waits][data-press-fills]${OLD} { clip-path: none !important; }
/* The list's picture lies on the live one until the turn is over, or goes with it: in the page's own it would slide off beside it. */
html[data-goes-from] ${LIST} > .tip { view-transition-name: skate-list; }
html:has(${LIST})::view-transition-old(skate-list) { animation: none; }
@keyframes skate-goes { to { translate: var(--off, -72px) 0; opacity: 0; } }
@keyframes skate-comes { from { translate: var(--from, 40px) 0; } }
@property --skate-hole { syntax: "<length>"; inherits: false; initial-value: 0px; }
${SIGNED} [data-region="corner"] { view-transition-name: skate-corner; }
${SIGNED}::view-transition-old(skate-corner) { animation: none; opacity: 0; }
${SIGNED}::view-transition-new(skate-corner) { animation: none; }
${intoRing}${OLD} { mask: radial-gradient(circle at var(--ring-x, var(--turn-x)) var(--ring-y, var(--turn-y)), transparent var(--skate-hole), black calc(var(--skate-hole) + 3px)); animation: skate-opens var(--turn-ms) cubic-bezier(.35,.1,.7,.6) both; }
@keyframes skate-opens { from { --skate-hole: var(--ring-r, 30px); } to { --skate-hole: 120vmax; } }
`;

/** The cards a won fight offers come in face down from the right once the page is there, and each is turned over; heard.ts lays their sounds at the same times. */
const TURNED = 240;
/** How long the page after a fight has been coming when the first of them sets out for it: they ride in with it. */
export const DEALT_AFTER = 60;
export const DEALS_MS = TURNED + PACE.flip + 2 * PACE.row;
/** A card's back: a wheel, seen from its side, as large on a card of any size. */
const WHEEL = "radial-gradient(circle closest-side, var(--card-frame) 0 7%, transparent 8% 19%, var(--card-frame) 20% 22.5%, transparent 23.5% 48%, var(--card-frame) 49% 53%, transparent 54%)";
/** Wherever the shell draws a card face down: on its way out of the pile. */
const back = `
[data-back] { background: ${WHEEL}, var(--back) !important; }
[data-back] > svg { display: none; }
`;
const DEALS = 'html[data-deals] [data-region="reward"] > [data-zone="reward"] > [data-raises]';
/** `--deals-after`: how long the page needs before the first of them (takings.tsx). */
const paced = (ms: number): string => `calc(var(--deals-after, 0ms) + var(--row) * ${(ms / PACE.row).toFixed(3)})`;
const deals = `
${DEALS} { position: relative; animation: skate-dealt var(--flip) ${CURVE.ride} both, skate-turned var(--flip) linear; animation-delay: ${paced(0)}, ${paced(TURNED)}; }
${DEALS}::after { content: ""; position: absolute; inset: 0; border-radius: 14px; background: ${WHEEL}, var(--back); border: 4px solid var(--card-frame); box-sizing: border-box; animation: skate-covers var(--flip) step-end both; animation-delay: ${paced(TURNED)}; }
${[2, 3, 4].map((n) => `${DEALS}:nth-child(${n}) { animation-delay: ${paced(PACE.row * (n - 1))}, ${paced(TURNED + PACE.row * (n - 1))}; } ${DEALS}:nth-child(${n})::after { animation-delay: ${paced(TURNED + PACE.row * (n - 1))}; }`).join("\n")}
@keyframes skate-dealt { from { translate: 100vw 0; } }
@keyframes skate-turned { 50% { scale: 0 1.03; } }
@keyframes skate-covers { 0% { visibility: visible; } 50%, 100% { visibility: hidden; } }
`;

/** A drawer rides in from the right and goes back there, over a page that stands. */
const drawers = `
html[data-turn-to^="drawer:"]${OLD}, html[data-turn-from^="drawer:"]${OLD} { animation: skate-gone var(--turn-ms) both; }
@keyframes skate-gone { from, to { opacity: 0; } }
html[data-turn-to^="drawer:"] [role="dialog"][data-region^="drawer-"] { animation: skate-drawer var(--turn-ms) ${CURVE.ride} both; }
html[data-turn-from^="drawer:"] [role="dialog"][data-region^="drawer-"] { view-transition-name: skate-drawer; }
html[data-turn-from^="drawer:"]::view-transition-old(skate-drawer) { animation: skate-drawer var(--turn-ms) ease-in reverse both; }
@keyframes skate-drawer { from { translate: 100% 0; } }
`;

/**
 * A page that stays until the fight after it can stand there whole (first.ts; the shell's `data-waits`): she goes on rolling
 * where she is, in the ring on the map and in the still on the title, and once it is longer than a moment a chalk line is drawn along the page's foot, over and over.
 * Both are only moved, never painted anew: the graphics card's work until then is what the stage would wait for.
 */
const LONGER = 400;
const waits = `
html[data-waits] :is([data-rides] > img, [data-cover-still]) { animation: skate-rolls 520ms ease-in-out infinite alternate; }
@keyframes skate-rolls { from { translate: -4px 0; } to { translate: 7px 0; } }
html[data-waits] body::after { content: ""; position: fixed; inset: auto auto 0 0; width: 300vw; height: ${CHALK}px; background: linear-gradient(to right, transparent 34%, var(--hot) 48% 52%, transparent 66%); will-change: translate; animation: skate-on-its-way 1300ms linear ${LONGER}ms infinite both; pointer-events: none; }
@keyframes skate-on-its-way { from { translate: -200vw 0; } to { translate: 0 0; } }
`;

export const TURNS = `
${RIDE_SHEET}
${waits}
${passes}
${pages}
${back}
${deals}
${drawers}
@keyframes skate-leaves { to { opacity: 0; translate: -72px 0; } }
@keyframes skate-rides-in { from { opacity: 0; translate: -48px 0; } }
@keyframes skate-behind-her { from { mask-position: 100% 0; } to { mask-position: 0 0; } }
${behindHer} { mask: linear-gradient(to right, transparent 45%, black 55%) 0 0 / 220% 100% no-repeat; animation: skate-behind-her var(--turn-ms) linear both; }
[data-rides-out] > * { transition: translate var(--short) var(--ride-ease), opacity var(--short) linear; translate: -72px 0; opacity: 0; }
${words("title", "newRun", "title", "new-run", "> *")}
${words("newRun", "title", "new-run", "title", "> *")}
`;

export const turn: NonNullable<Exclude<GameClient<Shape>["turn"], false>> = (from, to) => {
  if ((from === "title" && to === "newRun") || (from === "newRun" && to === "title")) return { ms: WORDS_MS };
  if (to.startsWith("drawer:")) return { ms: PACE.flip };
  if (from.startsWith("drawer:")) return { ms: PACE.letGo };
  if (from === "newRun" || from === "title") return { ms: BEHIND_MS };
  if (isPicture(from) && isPicture(to)) return null;
  if (from === "run" && (isPicture(to) || !to.startsWith("over:"))) return { ms: RING_MS };
  return (isPicture(from) && to !== "title" && !to.startsWith("over:")) || isPicture(to) ? { ms: PASSES_MS } : undefined;
};
