// Everything on a page is a block (2026-12-23, as asked: "All buttons as WORK: down 4 px on the press, with a knock. All
// boards of the act's stone. Pointed at, a foe's edge catches light, with a soft tick"). Here is the one look of a button
// and of a board, for every page. A foe's edge is the stage's (skin/stage.ts), the knock and the tick are the audio's
// (audio/cues.ts `touchSound`).

import type { CSSProperties } from "react";
import type { Place } from "../mechanics/types.ts";
import type { Model } from "./shape.tsx";
import { PLACE } from "./skin/cut.ts";
import { GROUND, tone } from "./skin.tsx";
import { FIRST } from "./skin/theatre.tsx";

/** What a board is cut from: its face, the edge the light falls on and the side under it. */
const stoneOf = (place: Place): readonly [face: string, lit: string, side: string] => {
  const face = GROUND[place].strata[1]![0];
  return [face, GROUND[place].strata[0]![0], tone(face, -4)];
};

/** The mark of the act's stone on what holds a page, for the boards on it. */
export const stoneOn = (m: Pick<Model, "shown" | "obs">): Readonly<Record<string, string>> => {
  const act = (m.shown ?? m.obs)?.inner.run.act;
  return act === undefined ? {} : { "data-stone": PLACE[act - 1] ?? "hall" };
};

const CUT = "inset 0 2px 0 var(--board-lit), inset 0 -4px 0 var(--board-side), 0 3px 0 var(--ink)";
/** A board: a block of the act's stone. */
export const BOARD: CSSProperties = {
  background: "var(--board)",
  color: "var(--paper)",
  border: "var(--stroke) solid var(--ink)",
  borderRadius: 0,
  boxShadow: CUT,
};
/** A board round a part that keeps its place and size to the px: its margin and its edges are drawn outside it. */
export const BOARD_ROUND: CSSProperties = {
  background: "var(--board)",
  boxShadow: "0 0 0 8px var(--board), 0 -2px 0 8px var(--board-lit), 0 4px 0 8px var(--board-side), 0 3px 0 11px var(--ink)",
};

/** A button that draws no face of its own: one with a background in its own style is a thing on the page (a card, a stop, a room of the bunk). The title's large one is a block of its own (skin/theatre.tsx `firstStyle`). */
const button = (): string => `button:not([style*="background"]):not(.dig-block):not(.mine-title [data-deal]):not(${FIRST})`;
const SHEETS = `:is([data-region="take-out"], [data-region="trade-pair"])`;
/** How far a button goes down, px. */
const DOWN = 4;

/** The look of all of it, for the document's head (index.tsx). */
export function blockCss(): string {
  const BUTTON = button(), LIVE = `${BUTTON}:not(:disabled):not([aria-disabled="true"])`;
  return `
:root { ${boardVars("fell")} }
${(["fell", "salt", "hall"] as const).map((p) => `[data-stone="${p}"] { ${boardVars(p)} }`).join("\n")}
${BUTTON} { --side: 5px; --side-ink: var(--game-ink-work-deep); border-width: var(--stroke); border-color: var(--game-ink-key); border-radius: 0; padding-bottom: calc(3px + var(--side)); box-shadow: inset 0 calc(-1 * var(--side)) 0 var(--side-ink), 0 3px 0 var(--game-ink-key); transition: translate 90ms ease-out, box-shadow 90ms ease-out; }
${BUTTON}:is([data-work-look], [data-thing]) { --side: 7px; }
[data-region="run-bar"] ${BUTTON} { --side: 4px; }
${BUTTON}:is([data-selected="true"], [data-danger="true"]) { --side-ink: color-mix(in srgb, var(--game-ink-key) 45%, transparent); }
${LIVE}:active { translate: 0 ${DOWN}px; box-shadow: inset 0 calc(${DOWN - 1}px - var(--side)) 0 var(--side-ink), 0 0 0 var(--game-ink-key); transition-duration: 0s; }
.mine-title ${BUTTON} { --side-ink: var(--game-ink-coal); }
/* It is still under a pointer that pressed its upper edge. */
:is(${LIVE}, ${FIRST}):active::after { content: ""; position: absolute; inset: -${DOWN + 2}px 0 auto; height: ${DOWN + 2}px; }
/* The deck opened to give a card up, and a trade's two cards, lie on a board over the page, where it was a blur of it. A press beside the board is still one on them. */
${SHEETS} { background: var(--board) !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
${SHEETS}:not([data-form="phone"] *) { margin: auto; width: fit-content; height: fit-content; max-height: calc(100% - 88px); background: transparent !important; }
${SHEETS}:not([data-form="phone"] *)::before { content: ""; position: absolute; z-index: -1; inset: -100vmax; background: color-mix(in srgb, var(--ground) 60%, transparent); }
${SHEETS}:not([data-form="phone"] *)::after { content: ""; position: absolute; z-index: -1; inset: 0; background: var(--board); border: var(--stroke) solid var(--ink); box-shadow: ${CUT}; }
@media (hover: hover) { [data-stop]:not(:disabled):hover { border-color: var(--game-ink-lamp) !important; } }
`;
}

function boardVars(place: Place): string {
  const [face, lit, side] = stoneOf(place);
  return `--board: ${face}; --board-lit: ${lit}; --board-side: ${side};`;
}
