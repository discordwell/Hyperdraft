// The glyphs (packages/shell/src/game.ts `GlyphSet`): each an SVG body in a 24-unit box in the current colour, with its
// name. The bar, the map's stops, a hand card's marks and the board draw from it.

import type { GlyphSet } from "../../../packages/shell/src/game.ts";

const fill = (d: string): string => `<path d="${d}" fill="currentColor"/>`;
const line = (d: string): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;

export const glyphs: GlyphSet = {
  health: { svg: fill("M12 21C5 15 2 11 2 7.5A5 5 0 0 1 12 6a5 5 0 0 1 10 1.5C22 11 19 15 12 21Z"), title: "Patience" },
  gold: { svg: line("M12 3.5a8.5 8.5 0 1 0 0.01 0ZM12 7.5v9M14.5 9.5h-3.5a1.75 1.75 0 0 0 0 3.5h2a1.75 1.75 0 0 1 0 3.5H9.5"), title: "Petty cash" },
  deck: { svg: line("M6 4h11v16H6zM9 2h11v16"), title: "Roster" },
  energy: { svg: fill("M13 2L4 14h7l-1 8 9-12h-7Z"), title: "Energy" },
  draw: { svg: line("M5 5h10v14H5zM19 9v10M17 17l2 2 2-2"), title: "Draw pile" },
  discard: { svg: line("M9 5h10v14H9zM5 9v10M3 11l2-2 2 2"), title: "Discard pile" },
  map: { svg: line("M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15M15 6v15"), title: "Map" },
  hand: { svg: line("M12 3a9 9 0 1 0 .01 0M12 7v5l3.5 2"), title: "Hours" },
  room: { svg: line("M8 4a6 6 0 1 0 .01 0M8 7v3l2 1M17 10a5 5 0 1 1-4 8.4M17 12.500v3l1.500 1"), title: "Hours, for everybody" },
  shrug: { svg: line("M12 4a2.5 2.5 0 1 0 .01 0M3 12l4 3 5-3 5 3 4-3M7 15v6h10v-6"), title: "Shrug" },
  hit: { svg: line("M4 20L18 6M13 4h7v7M7 13l4 4"), title: "Hit" },
  fight: { svg: line("M5 21V3h14v18ZM9 7h1M14 7h1M9 11h1M14 11h1M10 21v-5h4v5"), title: "Office" },
  shop: { svg: line("M4 10v10h16V10M3 10l2-6h14l2 6ZM10 20v-6h4v6"), title: "Closing-down sale" },
  hard: { svg: line("M3 21V10l9-7 9 7v11ZM7 13h4v4H7ZM14 13h3v8M7 7V4"), title: "Luxury apartment" },
  rest: { svg: line("M3 18h18M5 18v-5h14v5M7 13v-2h4v2M15 8h4l-4 4h4"), title: "A couch" },
  upgrade: { svg: line("M12 20V5M6 11l6-6 6 6M6 20h12"), title: "Promote" },
  fire: { svg: line("M12 3C13 7 18 9 18 14A6 6 0 0 1 6 14C6 11.5 7.5 10 8.5 9C9 11 10 11.5 10.5 11.5C11.5 9 10.5 6 12 3Z"), title: "Send home" },
  boss: { svg: fill("M8 22V6l4-5 4 5v16ZM2 22V12h4v10ZM18 22V12h4v10Z"), title: "The last building" },
  bus: { svg: line("M3 5h18v12H3ZM3 11h18M8 5v6M13 5v6M7 17v2M17 17v2"), title: "The night bus" },
  unknown: { svg: line("M4 3h16v18H4ZM12 3v18M7 10l1.5-2.5L10 10M14 14l1.5 2.5L17 14"), title: "Elevator" },
  find: { svg: line("M4 10h16v10H4zM3 6h18v4H3zM12 6v14M12 6c-2-4-6-3-5 0M12 6c2-4 6-3 5 0"), title: "Something to wear" },
};
