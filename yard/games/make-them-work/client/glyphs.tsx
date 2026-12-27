// The glyphs (packages/shell/src/game.ts `GlyphSet`): each an SVG body in a 24-unit box in the current colour, with its
// name. The bar, the map's stops, a hand card's marks and the board draw from it.

import type { GlyphSet } from "../../../packages/shell/src/game.ts";

const fill = (d: string): string => `<path d="${d}" fill="currentColor" fill-rule="evenodd"/>`;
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
  fight: { svg: fill("M5 23V1H19V23H14V18H10V23ZM7 3.5H9.5V6H7ZM10.75 3.5H13.25V6H10.75ZM14.5 3.5H17V6H14.5ZM7 8H9.5V10.5H7ZM10.75 8H13.25V10.5H10.75ZM14.5 8H17V10.5H14.5ZM7 12.5H9.5V15H7ZM10.75 12.5H13.25V15H10.75ZM14.5 12.5H17V15H14.5Z"), title: "Office" },
  shop: { svg: line("M19 4L5 20") + `<g fill="none" stroke="currentColor" stroke-width="3"><circle cx="6.5" cy="7" r="3.5"/><circle cx="17.5" cy="17" r="3.5"/></g>`, title: "Closing-down sale" },
  hard: { svg: fill("M4.4 8.6L2.8 1L7.8 4.2L12 0L16.2 4.2L21.2 1L19.6 8.6ZM5 10H19V23.5H5ZM7.4 12.2V15.6H11.2V12.2ZM12.8 12.2V15.6H16.6V12.2ZM7.4 17.4V20.8H11.2V17.4ZM12.8 17.4V20.8H16.6V17.4Z"), title: "Luxury apartment" },
  rest: { svg: fill("M5 4.5H19Q20.8 4.5 20.8 6.3V9.5Q17.8 9.8 17.8 12.5V13.5H6.2V12.5Q6.2 9.8 3.2 9.5V6.3Q3.2 4.5 5 4.5ZM0.5 13Q0.5 10.8 2.5 10.8Q4.5 10.8 4.5 13V15.3H19.5V13Q19.5 10.8 21.5 10.8Q23.5 10.8 23.5 13V19H21V21H18.5V19H5.5V21H3V19H0.5Z"), title: "A couch" },
  upgrade: { svg: line("M12 20V5M6 11l6-6 6 6M6 20h12"), title: "Promote" },
  fire: { svg: line("M12 3C13 7 18 9 18 14A6 6 0 0 1 6 14C6 11.5 7.5 10 8.5 9C9 11 10 11.5 10.5 11.5C11.5 9 10.5 6 12 3Z"), title: "Send home" },
  boss: { svg: fill("M11.2 0H12.8V3.5L16 6.5V10H19.5V15H22V23H14V18.5H10V23H2V15H4.5V10H8V6.5L11.2 3.5ZM7 12V14H10.5V12ZM13.5 12V14H17V12Z"), title: "The last building" },
  bus: { svg: fill("M2.5 4H20Q22 4 22.4 6L23.5 12V18.5H20.9A2.7 2.7 0 0 1 15.5 18.5H8.5A2.7 2.7 0 0 1 3.1 18.5H0.5V6Q0.5 4 2.5 4ZM2.8 6.5V11H7.2V6.5ZM9 6.5V11H13.4V6.5ZM15.2 6.5V11H21L20.2 6.5ZM5.8 17A1.5 1.5 0 1 0 5.81 17ZM18.2 17A1.5 1.5 0 1 0 18.21 17Z"), title: "The night bus" },
  unknown: { svg: fill("M3.5 6.5L7.5 0.5L11.5 6.5ZM12.5 0.5L16.5 6.5L20.5 0.5ZM3 8.5H11.2V23.5H3ZM12.8 8.5H21V23.5H12.8Z"), title: "Elevator" },
  find: { svg: line("M4 10h16v10H4zM3 6h18v4H3zM12 6v14M12 6c-2-4-6-3-5 0M12 6c2-4 6-3 5 0"), title: "Something to wear" },
};
