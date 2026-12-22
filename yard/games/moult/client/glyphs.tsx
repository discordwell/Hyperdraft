// The template's glyphs (packages/shell/src/game.ts `GlyphSet`): each an SVG body in a 24-unit box in the current
// colour, with its name for a tooltip and label mode. Intents, statuses, the bar's items and a card's picture window
// draw from it. A status is drawn by the glyph of its id. A word or a count of the game's own rule (content/index.ts) is
// drawn by the glyph of its name, where there is one.

import type { GlyphSet } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";

const fill = (d: string): string => `<path d="${d}" fill="currentColor"/>`;
const line = (d: string): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;

const DRAWN: GlyphSet = {
  health: { svg: fill("M12 21C5 15 2 11 2 7.5A5 5 0 0 1 12 6a5 5 0 0 1 10 1.5C22 11 19 15 12 21Z"), title: "Health" },
  gold: { svg: line("M12 3.5a8.5 8.5 0 1 0 0.01 0ZM12 7.5v9M14.5 9.5h-3.5a1.75 1.75 0 0 0 0 3.5h2a1.75 1.75 0 0 1 0 3.5H9.5"), title: "Gold" },
  deck: { svg: line("M6 4h11v16H6zM9 2h11v16"), title: "Deck" },
  energy: { svg: fill("M13 2L4 14h7l-1 8 9-12h-7Z"), title: "Energy" },
  draw: { svg: line("M5 5h10v14H5zM19 9v10M17 17l2 2 2-2"), title: "Draw pile" },
  discard: { svg: line("M9 5h10v14H9zM5 9v10M3 11l2-2 2 2"), title: "Discard pile" },
  hit: { svg: line("M4 20L18 6M13 4h7v7M7 13l4 4"), title: "Hit" },
  guard: { svg: fill("M12 2L21 5.5V12c0 5-4 9-9 10C7 21 3 17 3 12V5.5Z"), title: "Block" },
  grit: { svg: fill("M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7Z"), title: "Grit" },
  exposed: { svg: line("M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 9v3l2 2"), title: "Exposed" },
  shaken: { svg: line("M4 8c3-3 5 3 8 0s5 3 8 0M4 16c3-3 5 3 8 0s5 3 8 0"), title: "Shaken" },
  bleeding: { svg: fill("M12 2C8 8 6 11 6 14.5A6 6 0 0 0 18 14.5C18 11 16 8 12 2Z"), title: "Bleeding" },
  arrive: { svg: line("M3 12h13M11 6l6 6-6 6M21 4v16"), title: "Arrives" },
  flee: { svg: line("M21 12H8M13 6l-6 6 6 6M3 4v16"), title: "Flees" },
  junk: { svg: line("M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"), title: "Junk" },
  elite: { svg: line("M5 5l14 14M19 5L5 19M3 16l5 5M16 3l5 5M8 3L3 8M21 16l-5 5"), title: "Hard fight" },
  rest: { svg: line("M3 18h18M5 18v-5h14v5M7 13v-2h4v2M15 8h4l-4 4h4"), title: "Rest" },
  upgrade: { svg: line("M12 20V5M6 11l6-6 6 6M6 20h12"), title: "Upgrade" },
  dig: { svg: line("M12 3v13M7 11l5 5 5-5M5 21h14"), title: "Dig on" },
  map: { svg: line("M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15M15 6v15"), title: "Map" },
  last: { svg: line("M5 21V4M5 4h12l-3 4 3 4H5"), title: "Last fight" },
  unknown: { svg: line("M9 9a3 3 0 1 1 4.5 2.6c-.9.5-1.5 1.2-1.5 2.4M12 18v.5"), title: "Unknown" },
  prize: { svg: line("M4 10h16v10H4zM3 6h18v4H3zM12 6v14M12 6c-2-4-6-3-5 0M12 6c2-4 6-3 5 0"), title: "Prize" },
  event: { svg: line("M12 3v18M12 5h7l2 2.5-2 2.5h-7M12 11H5l-2 2.5L5 16h7"), title: "Event" },
  relic: { svg: line("M12 2l3 6 6 1-4.5 4.5L18 20l-6-3-6 3 1.5-6.5L3 9l6-1Z"), title: "Relic" },
  left: { svg: line("M4 18c4-1 7-5 9-10M13 8l-4 1M13 8l1 4M17 4v16"), title: "Left behind" },
  waits: { svg: line("M8 7a2.5 2.5 0 1 0 .01 0M5 20v-5a3 3 0 0 1 6 0v5M16 7a2.5 2.5 0 1 0 .01 0M13 20v-5a3 3 0 0 1 6 0v5"), title: "Waiting" },
  cold: { svg: line("M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8M9.5 3.8L12 6l2.5-2.2M9.5 20.2L12 18l2.5 2.2"), title: "Cold" },
  warm: { svg: line("M12 3C13 7 18 9 18 14A6 6 0 0 1 6 14C6 11.5 7.5 10 8.5 9C9 11 10 11.5 10.5 11.5C11.5 9 10.5 6 12 3Z"), title: "Warm" },
  act: { svg: `<circle cx="12" cy="12" r="3" fill="currentColor"/>${line("M12 3v3M12 18v3M3 12h3M18 12h3")}`, title: "Acts" },
};

/** The glyphs, each status's under the name the game gives it. */
export const glyphs: GlyphSet = { ...DRAWN, ...Object.fromEntries((game.statuses ?? []).flatMap((d) => (DRAWN[d.id] === undefined ? [] : [[d.id, { ...DRAWN[d.id]!, title: d.name }]]))) };

/** The glyph of a word of a module's: its own, else its module's, else the plain mark. */
export const wordGlyph = (word: string, module: string): string => (word in glyphs ? word : module in glyphs ? module : "act");
