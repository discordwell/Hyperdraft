// The glyphs (packages/shell/src/game.ts `GlyphSet`): each an SVG body in a 24-unit box in the current colour, with its
// name. The bar, the map's stops, a hand card's marks and the board draw from it.

import type { GlyphSet } from "../../../packages/shell/src/game.ts";

const fill = (d: string): string => `<path d="${d}" fill="currentColor"/>`;
const line = (d: string): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;

export const glyphs: GlyphSet = {
  health: { svg: fill("M12 21C5 15 2 11 2 7.5A5 5 0 0 1 12 6a5 5 0 0 1 10 1.5C22 11 19 15 12 21Z"), title: "Health" },
  gold: { svg: line("M12 3.5a8.5 8.5 0 1 0 0.01 0ZM12 7.5V12l3.5 2.5"), title: "Minutes" },
  deck: { svg: line("M6 4h11v16H6zM9 2h11v16"), title: "Deck" },
  energy: { svg: fill("M13 2L4 14h7l-1 8 9-12h-7Z"), title: "Energy" },
  draw: { svg: line("M5 5h10v14H5zM19 9v10M17 17l2 2 2-2"), title: "Draw pile" },
  discard: { svg: line("M9 5h10v14H9zM5 9v10M3 11l2-2 2 2"), title: "Discard pile" },
  map: { svg: line("M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3ZM9 3v15M15 6v15"), title: "Map" },
  up: { svg: line("M12 20V5M5 12l7-7 7 7"), title: "Up" },
  down: { svg: line("M12 4v15M5 12l7 7 7-7"), title: "Down" },
  swap: { svg: line("M3 16L21 8M3 16l5 1M3 16l3-4M21 8l-5-1M21 8l-3 4"), title: "Change heights" },
  level: { svg: line("M3 12h18M7 8v8M17 8v8"), title: "Level" },
  hold: { svg: line("M4 8h16M7 8v6a5 5 0 0 0 10 0V8"), title: "Hold" },
  arms: { svg: line("M5 19c-2-5 1-9 5-9l2-5 4 1-2 6c5 0 6 5 2 8"), title: "Strength" },
  startle: { svg: line("M12 3v11M12 19v.5M4 7l3 2M20 7l-3 2"), title: "Lets go" },
  shut: { svg: line("M19 4v16M5 12h10M11 8l4 4-4 4"), title: "Nothing falls off" },
  crate: { svg: line("M4 7h16v13H4zM4 13h16M12 7v13"), title: "Crate" },
  word: { svg: line("M4 5h16v11h-9l-4 4v-4H4z"), title: "Wants it less" },
  note: { svg: line("M9 18V5l10-2v12M9 18a2.5 2.5 0 1 1-.1-.1M19 15a2.5 2.5 0 1 1-.1-.1"), title: "Music" },
  hit: { svg: line("M4 20L18 6M13 4h7v7M7 13l4 4"), title: "Hit" },
  fight: { svg: line("M5 4l14 15M19 4L5 19M3 15l6 5M21 15l-6 5"), title: "Fight" },
  shop: { svg: line("M4 10v10h16V10M3 10l2-6h14l2 6ZM10 20v-6h4v6"), title: "Shop" },
  go: { svg: line("M4 12h14M12 6l6 6-6 6"), title: "Go" },
  push: { svg: line("M4 5v14M8 12h12M15 7l5 5-5 5"), title: "Push" },
  pull: { svg: line("M20 5v14M16 12H4M9 7l-5 5 5 5"), title: "Pull" },
  hard: { svg: line("M5 4l14 15M19 4L5 19M3 15l6 5M21 15l-6 5M12 2v5M9.5 4.5h5"), title: "Hard fight" },
  rest: { svg: line("M3 18h18M5 18v-5h14v5M7 13v-2h4v2M15 8h4l-4 4h4"), title: "Rest" },
  upgrade: { svg: line("M12 20V5M6 11l6-6 6 6M6 20h12"), title: "Upgrade" },
  fire: { svg: line("M12 3C13 7 18 9 18 14A6 6 0 0 1 6 14C6 11.5 7.5 10 8.5 9C9 11 10 11.5 10.5 11.5C11.5 9 10.5 6 12 3Z"), title: "Take out" },
  boss: { svg: fill("M3 8l5 4 4-7 4 7 5-4-2 11H5Z"), title: "The last fight" },
  unknown: { svg: line("M9 9a3 3 0 1 1 4.5 2.6c-.9.5-1.5 1.2-1.5 2.4M12 18v.5"), title: "Unknown" },
  find: { svg: line("M4 10h16v10H4zM3 6h18v4H3zM12 6v14M12 6c-2-4-6-3-5 0M12 6c2-4 6-3 5 0"), title: "Artifact" },
};
