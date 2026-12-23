// How one page of Pelagic gives way to the next (packages/shell/src/app/turn.ts keeps the picture of the page that goes, over
// the page that comes, live): the pages are places in one water, and she goes from one to another. Down, from the title
// through the story to the slope: the water that was before her goes up past her. Into a stop she pressed, and out of it
// again to where she stands on the slope. Which turn is which, how long it takes and its look are all here.
//
// Every move covers the window at both its ends, so no edge of a page is seen, and nothing but place, size and how much of it
// is seen changes: the browser carries the pictures about and paints neither.

import type { GameClient } from "../../../packages/shell/src/game.ts";
import type { Shape } from "./shape.tsx";
import { wonSheet, wonTurn } from "./turns-won.ts";

type Move = "words" | "down" | "up" | "into" | "out" | "won" | "next";
const MS: Readonly<Record<Move, number>> = { words: 240, down: 560, up: 420, into: 460, out: 460, won: 460, next: 300 };

/** The pages by the beginnings of their names, from and to; the first row that fits. A turn that is not here is the shell's own. */
const MOVES: readonly (readonly [from: readonly string[], to: readonly string[], move: Move])[] = [
  [["title"], ["newRun"], "words"],
  [["newRun"], ["title"], "words"],
  [["title", "newRun"], ["intro", "over:scene", "run"], "down"],
  [["intro", "over:scene"], ["run"], "down"],
  [["reward", "service:", "fight"], ["over:scene"], "down"],
  // From a hunt to the one that was beaten, and from its keepsakes to its cards.
  [["fight"], ["reward"], "won"],
  [["reward:keepsake"], ["reward"], "next"],
  [["run"], ["title"], "up"],
  [["run"], ["fight", "rest", "service:", "reward"], "into"],
  [["fight", "rest", "service:", "reward"], ["run"], "out"],
];

export const moveOf = (from: string, to: string): Move | null => MOVES.find(([f, t]) => f.some((x) => from.startsWith(x)) && t.some((x) => to.startsWith(x)))?.[2] ?? null;

/** A rule for every turn of one move: `part` is what follows the page's root in it. */
const each = (move: Move, part: string, css: string): string =>
  `${MOVES.filter(([, , m]) => m === move).flatMap(([f, t]) => f.flatMap((a) => t.map((b) => `html[data-turn-from^="${a}"][data-turn-to^="${b}"]${part}`))).join(",")}{${css}}`;

const OLD = "::view-transition-old(root)";
/** What of the page that comes moves in: a picture of the story, the slope under its bar, or her water on the title. */
const WATER = ' :is([data-scene],[data-region="run"],[data-maren])';
const SHEET = [
  "@keyframes pelagic-goes{to{opacity:0}}",
  "@keyframes pelagic-words{from{opacity:0;translate:0 14px}}",
  "@keyframes pelagic-up-past{to{opacity:0;transform:translateY(-9%) scale(1.2)}}",
  "@keyframes pelagic-from-below{from{transform:translateY(9%) scale(1.2)}}",
  "@keyframes pelagic-down-past{to{opacity:0;transform:translateY(9%) scale(1.2)}}",
  "@keyframes pelagic-from-above{from{transform:translateY(-9%) scale(1.2)}}",
  // The title's words: what they were goes at once, and what they are comes up.
  each("words", OLD, "animation:pelagic-goes 110ms linear both"),
  each("words", ' [data-title-words] :is([data-region="title"],[data-region="new-run"])>:not(h1,h2)', "animation:pelagic-words 240ms cubic-bezier(.2,.8,.3,1) both"),
  each("down", OLD, "animation:pelagic-up-past var(--turn-ms) cubic-bezier(.3,.5,.3,1) both"),
  each("down", WATER, "animation:pelagic-from-below var(--turn-ms) cubic-bezier(.22,.7,.3,1) both"),
  // The strip with the story's words stands before the water, and comes up by itself.
  each("down", " [data-strip]", "animation:pelagic-words 320ms 160ms cubic-bezier(.2,.8,.3,1) both"),
  each("up", OLD, "animation:pelagic-down-past var(--turn-ms) cubic-bezier(.3,.5,.3,1) both"),
  each("up", WATER, "animation:pelagic-from-above var(--turn-ms) cubic-bezier(.22,.7,.3,1) both"),
  ...wonSheet(each),
].join("\n");

const SHEET_ID = "pelagic-turns";

export const turn: NonNullable<Exclude<GameClient<Shape>["turn"], false>> = (from, to) => {
  const move = moveOf(from, to);
  if (move === null) return undefined;
  if (move === "won") wonTurn();
  if (typeof document !== "undefined" && document.getElementById(SHEET_ID) === null) {
    const el = document.createElement("style");
    el.id = SHEET_ID;
    el.textContent = SHEET;
    document.head.appendChild(el);
  }
  return { ms: MS[move] };
};
