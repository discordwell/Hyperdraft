// The glyphs (packages/shell/src/game.ts `GlyphSet`): each an SVG body in a 24-unit box in the current colour, with its
// name. The bar, the map's stops, a hand card's marks and the board draw from it.

import type { GlyphSet } from "../../../packages/shell/src/game.ts";

const fill = (d: string): string => `<path d="${d}" fill="currentColor" fill-rule="evenodd"/>`;
const line = (d: string): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;

export const glyphs: GlyphSet = {
  health: { svg: fill("M12 21C5 15 2 11 2 7.5A5 5 0 0 1 12 6a5 5 0 0 1 10 1.5C22 11 19 15 12 21Z"), title: "Patience" },
  gold: { svg: line("M12 3.5a8.5 8.5 0 1 0 0.01 0ZM12 7.5v9M14.5 9.5h-3.5a1.75 1.75 0 0 0 0 3.5h2a1.75 1.75 0 0 1 0 3.5H9.5"), title: "Petty cash" },
  deck: { svg: line("M5 3h14v18H5zM8.500 8h7M8.500 12h7M8.500 16h4"), title: "Your list" },
  energy: { svg: fill("M13 2L4 14h7l-1 8 9-12h-7Z"), title: "Energy" },
  draw: { svg: line("M5 5h10v14H5zM19 9v10M17 17l2 2 2-2"), title: "Draw pile" },
  discard: { svg: line("M9 5h10v14H9zM5 9v10M3 11l2-2 2 2"), title: "Discard pile" },
  map: { svg: line("M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15M15 6v15"), title: "Map" },
  hand: { svg: line("M12 3a9 9 0 1 0 .01 0M12 7v5l3.5 2"), title: "Hours" },
  hours: { svg: fill("M2.500 3.500H6V1.500H8.500V3.500H15.500V1.500H18V3.500H21.500V22H2.500ZM5 9V19.500H19V9ZM7 11H17V17.500H7Z"), title: "Hours" },
  email: { svg: fill("M2 4.500h20v15H2ZM4.400 7v10h15.200V7L12 13.200Z") , title: "Emails" },
  call: { svg: fill("M6 2.500l3.600-.6 2 4.800-2.300 1.800c1.200 2.600 3 4.400 5.700 5.700l1.800-2.300 4.800 2-.7 3.700c-.3 1.700-1.500 2.500-3.100 2.400C10 19.400 4.200 13.600 3.700 5.800 3.600 4.100 4.300 2.800 6 2.500Z"), title: "Calls" },
  "work-again": { svg: line("M18.500 7.500A8 8 0 1 0 20 12.500M20.500 3.500v5h-5"), title: "Works again" },
  before: { svg: fill("M2.500 12L11 4v5h10.500v6H11v5Z"), title: "Whoever stands before" },
  after: { svg: fill("M21.500 12L13 4v5H2.500v6H13v5Z"), title: "Whoever stands after" },
  person: { svg: fill("M12 2.500a4.500 4.500 0 1 0 .01 0ZM3.500 22c0-6 3.500-9.500 8.500-9.500s8.500 3.500 8.500 9.500Z"), title: "Somebody" },
  rival: { svg: fill("M7 3a3.200 3.200 0 1 0 .01 0ZM1.500 17c0-5 2.200-7 5.500-7 1.500 0 2.800.5 3.700 1.400L8.500 17ZM17 1.500a3.600 3.600 0 1 0 .01 0ZM11 21c0-7 2.500-10.500 6-10.500s6 3.500 6 10.500Z"), title: "Rivals" },
  can: { svg: fill("M7 2h10l1.800 3v14L17 22H7l-1.800-3V5ZM8 8v2.200h8V8ZM8 14v2.200h8V14Z"), title: "Cans" },
  step: { svg: fill("M12 2.500L21 12h-5v9.500H8V12H3Z"), title: "Step" },
  room: { svg: line("M8 4a6 6 0 1 0 .01 0M8 7v3l2 1M17 10a5 5 0 1 1-4 8.4M17 12.500v3l1.500 1"), title: "Hours, for everybody" },
  shrug: { svg: line("M12 4a2.5 2.5 0 1 0 .01 0M3 12l4 3 5-3 5 3 4-3M7 15v6h10v-6"), title: "Shrug" },
  hit: { svg: line("M4 20L18 6M13 4h7v7M7 13l4 4"), title: "Hit" },
  fight: { svg: fill("M5 23V1H19V23H14V18H10V23ZM7 3.5H9.5V6H7ZM10.75 3.5H13.25V6H10.75ZM14.5 3.5H17V6H14.5ZM7 8H9.5V10.5H7ZM10.75 8H13.25V10.5H10.75ZM14.5 8H17V10.5H14.5ZM7 12.5H9.5V15H7ZM10.75 12.5H13.25V15H10.75ZM14.5 12.5H17V15H14.5Z"), title: "Office" },
  shop: { svg: line("M19 4L5 20") + `<g fill="none" stroke="currentColor" stroke-width="3"><circle cx="6.5" cy="7" r="3.5"/><circle cx="17.5" cy="17" r="3.5"/></g>`, title: "Closing-down sale" },
  hard: { svg: fill("M4.4 8.6L2.8 1L7.8 4.2L12 0L16.2 4.2L21.2 1L19.6 8.6ZM5 10H19V23.5H5ZM7.4 12.2V15.6H11.2V12.2ZM12.8 12.2V15.6H16.6V12.2ZM7.4 17.4V20.8H11.2V17.4ZM12.8 17.4V20.8H16.6V17.4Z"), title: "Luxury apartment" },
  rest: { svg: fill("M0.5 3.5H3.7V13H23.5V21H20.3V17.8H3.7V21H0.5ZM5.2 11.6V9.4Q5.2 7.6 7 7.6H9.2Q11 7.6 11 9.4V11.6ZM12.4 11.6V7.6H19.5Q23.5 7.6 23.5 11.6Z"), title: "A bed" },
  upgrade: { svg: line("M7 3v7a5 5 0 0 0 10 0V3M4 20.500h16"), title: "Underline" },
  fire: { svg: line("M6 20L12 4l6 16M2.500 14h19"), title: "Cross off" },
  boss: { svg: fill("M11.2 0H12.8V3.5L16 6.5V10H19.5V15H22V23H14V18.5H10V23H2V15H4.5V10H8V6.5L11.2 3.5ZM7 12V14H10.5V12ZM13.5 12V14H17V12Z"), title: "The last building" },
  bus: { svg: fill("M2.5 4H20Q22 4 22.4 6L23.5 12V18.5H20.9A2.7 2.7 0 0 1 15.5 18.5H8.5A2.7 2.7 0 0 1 3.1 18.5H0.5V6Q0.5 4 2.5 4ZM2.8 6.5V11H7.2V6.5ZM9 6.5V11H13.4V6.5ZM15.2 6.5V11H21L20.2 6.5ZM5.8 17A1.5 1.5 0 1 0 5.81 17ZM18.2 17A1.5 1.5 0 1 0 18.21 17Z"), title: "The night bus" },
  unknown: { svg: fill("M3.5 6.5L7.5 0.5L11.5 6.5ZM12.5 0.5L16.5 6.5L20.5 0.5ZM3 8.5H11.2V23.5H3ZM12.8 8.5H21V23.5H12.8Z"), title: "Elevator Pitch" },
  // From the front, so that it is not the night bus, which is seen from the side beside a fight.
  ride: { svg: fill("M5 1H19Q21.5 1 21.5 3.500V7.500H23.500V13H21.500V20H19.500V23H15.500V20H8.500V23H4.500V20H2.500V13H0.500V7.500H2.500V3.500Q2.500 1 5 1ZM7 2.800V4.800H17V2.800ZM5 6.800V13.500H11.200V6.800ZM12.800 6.800V13.500H19V6.800ZM5 15.800V18H8V15.800ZM16 15.800V18H19V15.800Z"), title: "Ride the Bus" },
  morning: { svg: line("M5 17a7 7 0 0 1 14 0M1.500 20.500h21M12 2.500v4M3.500 7l2.500 2.500M20.500 7l-2.500 2.500"), title: "Every morning" },
  later: { svg: line("M12 2.500a9.500 9.500 0 1 0 0.01 0M12 7v5.500l4 2"), title: "Later" },
  find: { svg: line("M4 10h16v10H4zM3 6h18v4H3zM12 6v14M12 6c-2-4-6-3-5 0M12 6c2-4 6-3 5 0"), title: "Something to wear" },
};
