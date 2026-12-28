// How one page of Pelagic gives way to the next (packages/shell/src/app/turn.ts keeps the picture of the page that goes, over
// the page that comes, live): the pages are places in one water, and she goes from one to another. Down, from the title
// through the story to the slope: the water that was before her goes up past her. Into a stop she pressed, and out of it
// again to where she stands on the slope. Which turn is which, how long it takes and its look are all here.
//
// Every move covers the window at both its ends, so no edge of a page is seen, and nothing but place, size and how much of it
// is seen changes: the browser carries the pictures about and paints neither.

import type { GameClient } from "../../../packages/shell/src/game.ts";
import { lastPress } from "../../../packages/shell/src/ui/click.ts";
import { DARK_WATER } from "./ends.ts";
import type { Shape } from "./shape.tsx";
import { wonSheet } from "./turns-won.ts";

type Move = "words" | "down" | "up" | "into" | "out" | "won" | "next" | "fades" | "yard" | "back";
const MS: Readonly<Record<Move, number>> = { words: 240, down: 560, up: 420, into: 460, out: 460, won: 420, next: 300, fades: 1100, yard: 320, back: 300 };

/** The part of a stop's page where one of her cards is chosen (route.ts). */
export const YARD = "yard";

/** The pages by the beginnings of their names, from and to; the first row that fits. A turn that is not here is the shell's own. */
const MOVES: readonly (readonly [from: readonly string[], to: readonly string[], move: Move])[] = [
  [["title"], ["newRun"], "words"],
  [["newRun"], ["title"], "words"],
  [["title", "newRun", "ending"], ["intro", "over:scene", "run"], "down"],
  [["intro", "over:scene"], ["run"], "down"],
  [["reward", "service:", "fight"], ["over:scene"], "down"],
  // From a hunt to the one that was beaten, and from its keepsakes to its cards.
  [["fight"], ["reward"], "won"],
  // From the hunt a run ended in to its ending: that water goes dark, and the other comes out of the dark.
  [["fight"], ["ending"], "fades"],
  [["reward:keepsake"], ["reward"], "next"],
  // Within a stop: to where a card is chosen (yard.tsx), and back.
  [["rest", "service:"], [`rest:${YARD}`, `service:fence:${YARD}`, `service:unknown:${YARD}`], "yard"],
  [[`rest:${YARD}`, `service:fence:${YARD}`, `service:unknown:${YARD}`], ["rest", "service:"], "back"],
  // Out of a run, wherever it is: up again to where it began.
  [["run", "fight", "reward", "rest", "service:", "over:scene", "intro", "ending"], ["title"], "up"],
  [["run"], ["fight", "rest", "service:", "reward"], "into"],
  [["fight", "rest", "service:", "reward"], ["run"], "out"],
  // From one stop straight to the next, by its button on the page of the first.
  [["reward", "rest", "service:"], ["fight", "rest", "service:"], "down"],
];

/** The moves between two parts of one page. */
const PARTS: readonly Move[] = ["next", "yard", "back"];
const place = (name: string): string => name.split(":").slice(0, name.startsWith("service:") ? 2 : 1).join(":");
/** The move from one page to another; between two parts of one page, only a row that is for its parts. */
const moveOf = (from: string, to: string): Move | null => {
  const move = MOVES.find(([f, t]) => f.some((x) => from.startsWith(x)) && t.some((x) => to.startsWith(x)))?.[2] ?? null;
  return move !== null && place(from) === place(to) && !PARTS.includes(move) ? null : move;
};

/**
 * A rule for every turn of one move: `part` is what follows the page's root in it. A name is for a piece of the page that
 * goes, and stands there before that page's picture is taken, when the shell calls both ends `goes` (app/turn.ts).
 */
const each = (move: Move, part: string, css: string): string => {
  const on = css.startsWith("view-transition-name:") ? "goes" : "turn";
  return `${MOVES.filter(([, , m]) => m === move).flatMap(([f, t]) => f.flatMap((a) => t.map((b) => `html[data-${on}-from^="${a}"][data-${on}-to^="${b}"]${part}`))).join(",")}{${css}}`;
};

const OLD = "::view-transition-old(root)";
/** Maren on the slope, as a turn carries her by herself. */
const HER = "pelagic-her";
/** What of the page that comes moves in: a picture of the story, the slope under its bar, or her water on the title. */
const WATER = ' :is([data-scene],[data-region="run"],[data-maren])';
/** What stands round every page of a run: her line, and the run's signs at the top right, which the shell lays over the page and over what they open. */
const ROUND = [["pelagic-round", '[data-region="run-bar"]', "[data-line]"], ["pelagic-signs", '[data-region="corner"]', ""]] as const;
const SHEET = [
  // The line stands while the water behind it moves: as it was until the page that goes has gone, and the next page's hangs
  // as it did (line.tsx). A page of no run has none, and it goes with the one it hung on.
  ...ROUND.flatMap(([name, it, hers]) => [
    `html[data-goes-from][data-goes-to] ${it}${hers}{view-transition-name:${name}}`,
    each("won", ` ${it}`, `view-transition-name:${name}`),
    `::view-transition-group(${name}){z-index:1;animation:none}`,
    `::view-transition-old(${name}){animation:none}`,
    `html:not(:has(${it}))::view-transition-old(${name}){animation:pelagic-goes var(--turn-ms) linear both}`,
  ]),
  // A page that another lies over is on the glass no more, and its line has the same name as that one's. Regression (the
  // lead's look, 2026-12-24): with the map over the keepsakes the browser found the name twice and gave the turn up.
  'html[data-goes-from][data-goes-to] [inert] [data-region="run-bar"][data-line]{view-transition-name:none}',
  // UNDO is gone with the press: the next page's stands elsewhere, or what it goes on by does. Regression (a player on a
  // phone, 2026-12-28): two of them one over the other as a reward went, and one over the story's CONTINUE.
  'html[data-goes-from][data-goes-to] [data-control="undo"]:not([data-press-fills]){visibility:hidden}',
  "@keyframes pelagic-goes{to{opacity:0}}",
  "@keyframes pelagic-words{from{opacity:0;translate:0 14px}}",
  // Down goes through dark water: what was there has gone up into it before the next comes out of it, so she is never seen
  // twice, the one through the other (2026-12-24: every picture of the story, and of an act, was a dissolve of two of her).
  `${each("down", " body", `background:${DARK_WATER}`)}`,
  "@keyframes pelagic-up-past{50%,to{opacity:0}to{transform:translateY(-9%) scale(1.2)}}",
  "@keyframes pelagic-from-below{from{transform:translateY(9%) scale(1.2)}0%,40%{opacity:0}}",
  "@keyframes pelagic-down-past{to{opacity:0;transform:translateY(9%) scale(1.2)}}",
  "@keyframes pelagic-from-above{from{transform:translateY(-9%) scale(1.2)}}",
  // The title's words: what they were goes at once, and what they are comes up.
  each("words", OLD, "animation:pelagic-goes 110ms linear both"),
  each("words", ' [data-title-words] :is([data-region="title"],[data-region="new-run"])>:not(h1,h2)', "animation:pelagic-words 240ms cubic-bezier(.2,.8,.3,1) both"),
  each("down", OLD, "animation:pelagic-up-past var(--turn-ms) cubic-bezier(.3,.5,.3,1) both"),
  each("down", WATER, "animation:pelagic-from-below var(--turn-ms) cubic-bezier(.22,.7,.3,1) both"),
  // The strip with the story's words stands before the water, and comes up by itself.
  each("down", ' [data-strip]', "animation:pelagic-words 320ms 160ms cubic-bezier(.2,.8,.3,1) both"),
  each("up", OLD, "animation:pelagic-down-past var(--turn-ms) cubic-bezier(.3,.5,.3,1) both"),
  each("up", WATER, "animation:pelagic-from-above var(--turn-ms) cubic-bezier(.22,.7,.3,1) both"),
  // The lesson is over and no run waits: she goes on down, to the page where one begins (lesson/look.tsx).
  each("up", `:has([data-region="new-run"])${OLD}`, "animation:pelagic-up-past var(--turn-ms) cubic-bezier(.3,.5,.3,1) both"),
  each("up", `:has([data-region="new-run"])${WATER}`, "animation:pelagic-from-below var(--turn-ms) cubic-bezier(.22,.7,.3,1) both"),
  // Into a stop: she darts to it, ahead of the slope, which comes up to the glass about the place he pressed and is gone.
  // She is gone before it: she is in the page that comes, too.
  "@keyframes pelagic-nears{54%{opacity:1}to{opacity:0;transform:scale(2.6)}}",
  "@keyframes pelagic-she-goes{0%,12%,24%,36%{animation-timing-function:linear}12%{translate:var(--her-1x) var(--her-1y)}24%{translate:var(--her-2x) var(--her-2y)}36%{translate:var(--her-3x) var(--her-3y)}48%,to{translate:var(--her-dx) var(--her-dy)}}",
  "@keyframes pelagic-she-dives{25%{transform:rotate(var(--her-turn)) scale(1.18,.82)}48%{transform:rotate(var(--her-turn)) scale(.86,1.08);opacity:1}66%,to{transform:rotate(var(--her-turn)) scale(1.5);opacity:0}}",
  each("into", OLD, "transform-origin:var(--turn-x) var(--turn-y);animation:pelagic-nears var(--turn-ms) cubic-bezier(.5,.1,.7,.6) both"),
  each("into", `::view-transition-group(${HER})`, "animation:pelagic-she-goes var(--turn-ms) cubic-bezier(.3,.1,.3,1) both"),
  each("into", `::view-transition-old(${HER})`, "animation:pelagic-she-dives var(--turn-ms) cubic-bezier(.3,.2,.5,1) both"),
  // Out of it: the page goes away to the stop she is at, and the slope is seen from there first.
  "@keyframes pelagic-leaves{50%,to{opacity:0}to{transform:scale(.16)}}",
  "@keyframes pelagic-stands-back{from{transform:scale(1.7)}}",
  each("out", OLD, "transform-origin:var(--her-x,50%) var(--her-y,50%);animation:pelagic-leaves var(--turn-ms) cubic-bezier(.3,.3,.3,1) both"),
  each("out", ' [data-region="run"]', "transform-origin:var(--her-in-x,50%) var(--her-in-y,50%);animation:pelagic-stands-back var(--turn-ms) cubic-bezier(.2,.7,.2,1) both"),
  // Into the yard of a stop, where one of hers is chosen: the place he pressed comes up to the glass, and her gang after it. Back, it goes away.
  "@keyframes pelagic-yard-goes{70%,to{opacity:0}to{transform:scale(1.7)}}",
  // It grows from its top edge: from below it made the page longer for that while, and the shell's strip that says there is more stayed.
  "@keyframes pelagic-yard-rises{from{opacity:0;scale:.8}}",
  "@keyframes pelagic-yard-sinks{65%,to{opacity:0}to{transform:translateY(5%) scale(.82)}}",
  "@keyframes pelagic-yard-behind{from{scale:1.16}}",
  each("yard", OLD, "transform-origin:var(--turn-x) var(--turn-y);animation:pelagic-yard-goes var(--turn-ms) cubic-bezier(.4,.1,.6,.8) both"),
  each("yard", " [data-yard]>[data-zone]", "transform-origin:50% 0;animation:pelagic-yard-rises var(--turn-ms) cubic-bezier(.2,.85,.3,1) both"),
  each("back", OLD, "animation:pelagic-yard-sinks var(--turn-ms) cubic-bezier(.4,0,.6,1) both"),
  each("back", ' :is([data-region="rest"],[data-region="water-behind"])', "animation:pelagic-yard-behind var(--turn-ms) cubic-bezier(.2,.8,.3,1) both"),
  // She slept: night falls on the bed where it stands (rest.tsx `Slept`), and the slope behind it waits.
  each("out", `:has([data-region="slept"])${OLD}`, "animation:pelagic-goes 380ms ease-in-out both"),
  each("out", ':has([data-region="slept"]) [data-region="run"]', "animation:none"),
  // The picture she has just chosen in answers her (answers.ts): only the words before it go, and the slope waits behind it.
  each("out", `:has([data-region="deed"])${OLD}`, "animation:pelagic-goes 140ms linear both"),
  each("out", ':has([data-region="deed"]) [data-region="run"]', "animation:none"),
  each("yard", `:has([data-after="waits"])${OLD}`, "animation:pelagic-goes 140ms linear both"),
  "@keyframes pelagic-out-of-dark{0%,42%{opacity:0}}",
  "@keyframes pelagic-to-dark{58%,to{opacity:0}}",
  each("fades", " body", `background:${DARK_WATER}`),
  each("fades", OLD, "animation:pelagic-to-dark var(--turn-ms) ease-in-out both"),
  each("fades", ' [data-region="ending"]>*', "animation:pelagic-out-of-dark var(--turn-ms) ease-in-out both"),
  ...wonSheet(each),
].join("\n");

/**
 * How the slope comes in (slope.tsx), said as a turn to it begins: the whole of it, down from its shallow end, as an act
 * begins; or her stop and the ways on from it, when she is back. Null: it stands there.
 */
export type Comes = { readonly how: "whole" | "back" };
let now: Comes | null = null;
const listeners = new Set<() => void>();
export const comes = {
  now: (): Comes | null => now,
  subscribe: (fn: () => void): (() => void) => (listeners.add(fn), () => void listeners.delete(fn)),
};
function say(next: Comes | null): void {
  if (now === next) return;
  now = next;
  for (const fn of [...listeners]) fn();
}

/** When the turn into a hunt that is under way began, by the page's clock. */
let dove = Number.NEGATIVE_INFINITY;
/** Whether the page is just now turning into a hunt: everyone in it swims in, and is there no later than a page that slept. */
export const diving = (): boolean => performance.now() - dove < 2000;
/** The same for a hunt that no turn of the page leads into: the next water of the lesson (lesson/look.tsx). */
export const dives = (): void => void (dove = performance.now());

const px = (n: number): string => `${Math.round(n)}px`;
/** Says to the sheet where on the slope she is: in the window, and in the page that is moved about her. */
export function fixOn(her: Element): void {
  const run = her.closest<HTMLElement>('[data-region="run"]'), page = run?.getBoundingClientRect(), root = document.documentElement.style;
  const r = her.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2;
  // The page is laid out in its own px, and stands in the window at some size.
  const k = run && page ? page.width / run.offsetWidth || 1 : 1;
  root.setProperty("--her-x", px(x));
  root.setProperty("--her-y", px(y));
  root.setProperty("--her-in-x", px((x - (page?.x ?? 0)) / k));
  root.setProperty("--her-in-y", px((y - (page?.y ?? 0)) / k));
}
let current: ((t: number) => { readonly x: number; readonly y: number }) | null = null;
/** The current from her to the stop just pressed, by how far down it (0 to 1), in the window's px (slope.tsx). */
export const swimsBy = (way: NonNullable<typeof current>): void => void (current = way);
/** How far down it she is at each eighth of the turn: slow to set out, fast at the end. */
const STROKES = [0.14, 0.44, 0.76] as const;
/** And how far from her, and which way, the last press was, and the way there. */
function aimed(her: Element): void {
  const r = her.getBoundingClientRect(), root = document.documentElement.style, press = lastPress();
  const dx = press === null ? 0 : press.x - r.x - r.width / 2, dy = press === null ? 0 : press.y - r.y - r.height / 2;
  const to = current?.(1) ?? null, runs = to !== null && press !== null && Math.hypot(to.x - press.x, to.y - press.y) < 260 ? current : null, from = runs?.(0);
  const [ex, ey] = runs === null ? [dx, dy] : [runs(1).x - from!.x, runs(1).y - from!.y];
  STROKES.forEach((t, i) => {
    const at = runs?.(t);
    root.setProperty(`--her-${i + 1}x`, px(at === undefined ? dx * t : at.x - from!.x));
    root.setProperty(`--her-${i + 1}y`, px(at === undefined ? dy * t : at.y - from!.y));
  });
  current = null;
  root.setProperty("--her-dx", px(ex));
  root.setProperty("--her-dy", px(ey));
  root.setProperty("--her-turn", `${Math.round(Math.max(-40, Math.min(40, Math.atan2(dy, Math.abs(dx) + 40) * (180 / Math.PI) * (dx < 0 ? -1 : 1))))}deg`);
}

/**
 * Whether nothing stands on the page of a hunt but what stands on the page after it (fight.tsx `WON`). That one then takes its
 * place at once. For a turn the browser first keeps a picture of the page that goes, and all of it stands still meanwhile: a
 * quarter of a second, right after the last blow, in every hunt (filmed 2026-12-23).
 */
const cleared = (): boolean => {
  const hand = typeof document === "undefined" ? null : document.querySelector("[data-won] > [data-hand]");
  return hand !== null && getComputedStyle(hand).opacity === "0";
};

const SHEET_ID = "pelagic-turns";

export const turn: NonNullable<Exclude<GameClient<Shape>["turn"], false>> = (from, to) => {
  const move = moveOf(from, to);
  if (move === null) return undefined;
  if (move === "won" && cleared()) return null;
  if (to === "fight") dove = performance.now();
  if (move === "into" && typeof document !== "undefined") {
    const her = document.querySelector("[data-her]");
    if (her !== null) {
      aimed(her);
      // Named here and not by the sheet: the root has the names of both ends only after the browser has its picture of the page that goes.
      (her as HTMLElement).style.setProperty("view-transition-name", HER);
    }
  }
  say(to !== "run" ? null : { how: move === "down" ? "whole" : "back" });
  if (typeof document !== "undefined" && document.getElementById(SHEET_ID) === null) {
    const el = document.createElement("style");
    el.id = SHEET_ID;
    el.textContent = SHEET;
    document.head.appendChild(el);
  }
  return { ms: MS[move] };
};
