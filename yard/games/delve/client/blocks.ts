// Everything on a page is a block (2026-12-23, as asked: "All buttons as WORK: down 4 px on the press, with a knock. All
// boards of the act's stone"). Here is the one look of a button and of a board, for every page. The knock is the audio's
// (audio/cues.ts `touchSound`).

import type { CSSProperties } from "react";
import type { Place } from "../mechanics/types.ts";
import type { Model } from "./shape.tsx";
import { enamelCss } from "./enamel.ts";
import { shelvesCss } from "./shelves.ts";
import { PLACE } from "./skin/cut.ts";
import { GROUND, RUN, tone } from "./skin.tsx";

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

/** A way that stands quieter beside the one yellow block of its page: closed rock with a thin line round it, so its words stand clear of a picture. */
export const QUIET_STONE = { background: RUN.shut[2], color: "var(--paper)", border: "var(--stroke-hair) solid currentColor" } as const;
/** What the shell's "Why did I lose?" has to press under its lines on a lost run's page: SHOW ME, and the question again after it failed. As asked, 2026-12-24: quiet stone, so the next run keeps the only yellow button. */
const WHY = `[data-region="ways"] [data-region="why-lost"]`;
/** That, the mark of a run he kept, and the keys at the head of its page: beside the one yellow block of each. The key that asks SURE? has the shell's own ground. */
const QUIETER = [WHY, '[data-region="last-runs"]', '[data-region="drawer-kept"] header'];

/** A button that draws no face of its own: one with a background in its own style is a thing on the page (a card, a stop, a room of the bunk). So are the title's large ones (skin/title-page.ts), and the wiki's have its dress (skin-wiki.tsx). */
const button = (): string => `button:not([style*="background"]):not(.dig-block):not(.mine-title [data-deal]):not(:where(${[".wk-root", ...QUIETER].map((x) => `${x} *`).join(", ")}))`;
const SHEETS = `:is([data-region="take-out"], [data-region="trade-pair"])`;
/** How far a button goes down, px. */
const DOWN = 4;

/** The look of all of it, for the document's head (index.tsx). */
export function blockCss(): string {
  const BUTTON = button(), LIVE = `${BUTTON}:not(:disabled):not([aria-disabled="true"]):not([data-work-rests])`;
  return `
:root { ${boardVars("fell")} }
${(["fell", "salt", "hall"] as const).map((p) => `[data-stone="${p}"] { ${boardVars(p)} }`).join("\n")}
${enamelCss(BUTTON)}
${shelvesCss()}
${BUTTON} { padding-bottom: calc(3px + var(--side)); transition: translate 90ms ease-out, box-shadow 90ms ease-out; }
${BUTTON}:is([data-work-look], [data-thing]) { --side: 7px; }
${BUTTON}:is([data-selected="true"], [data-danger="true"]) { --side-ink: color-mix(in srgb, var(--game-ink-key) 45%, transparent); --light: color-mix(in srgb, var(--paper) 45%, transparent); }
${LIVE}:active { translate: 0 ${DOWN}px; --side: 2px; --drop: 0px; transition-duration: 0s; }
.mine-title ${BUTTON} { --side-ink: var(--game-ink-coal); --light: transparent; }
.mine-title ${BUTTON}:disabled { opacity: .45; }
${QUIETER.map((x) => `${x} button:not([data-asking])`).join(", ")} { ${Object.entries(QUIET_STONE).map(([k, v]) => `${k}: ${v};`).join(" ")} }
/* It is still under a pointer that pressed its upper edge. */
${LIVE}:active::after { content: ""; position: absolute; inset: -${DOWN + 2}px 0 auto; height: ${DOWN + 2}px; }
/* The deck opened to give a card up, and a trade's two cards, lie on a board over the page, where it was a blur of it. A press beside the board is still one on them. */
${SHEETS} { background: var(--board) !important; backdrop-filter: none !important; -webkit-backdrop-filter: none !important; }
${SHEETS}:not([data-form="phone"] *) { margin: auto; width: fit-content; height: fit-content; max-height: calc(100% - 88px); background: transparent !important; }
${SHEETS}:not([data-form="phone"] *)::before { content: ""; position: absolute; z-index: -1; inset: -100vmax; background: color-mix(in srgb, var(--ground) 60%, transparent); }
/* The way back (the shell's WayBack.tsx) is a sheet of paper on a board of the act's stone (2026-12-24, asked for so). */
[data-region="way-back"] .tip { --radius: 0px; border-color: var(--ink) !important; box-shadow: 0 0 0 6px var(--board), 0 -2px 0 6px var(--board-lit), 0 4px 0 6px var(--board-side), 0 3px 0 8px var(--ink) !important; }
${(["salt", "hall"] as const).map((p) => `[data-region="app"]:has([data-stone="${p}"]) > [data-region="way-back"] { ${boardVars(p)} }`).join("\n")}
/* Her belt takes a press all the while. */
[data-stone]:not([data-form="phone"] *):has(${SHEETS}) { clip-path: inset(0); }
${SHEETS}:not([data-form="phone"] *)::after { content: ""; position: absolute; z-index: -1; inset: 0; background: var(--board); border: var(--stroke) solid var(--ink); box-shadow: ${CUT}; }
`;
}

function boardVars(place: Place): string {
  const [face, lit, side] = stoneOf(place);
  return `--board: ${face}; --board-lit: ${lit}; --board-side: ${side};`;
}
