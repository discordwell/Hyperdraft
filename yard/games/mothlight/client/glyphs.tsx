
import type { GlyphSet } from "../../../packages/shell/src/game.ts";

const fill = (d: string): string => `<path d="${d}" fill="currentColor"/>`;
const line = (d: string): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;

const LANTERN = "M9 5a3 3 0 0 1 6 0M7 7h10M8 7l-1.5 11h11L16 7M6 21h12";

export const glyphs: GlyphSet = {
  lantern: { svg: line(LANTERN) + fill("M12 9.5c.6 2 2.6 2.9 2.6 5a2.6 2.6 0 0 1-5.2 0c0-1.7 1.7-2.5 2.6-5Z"), title: "Lantern lit" },
  "lantern-out": { svg: line(LANTERN), title: "Lantern out" },
  health: { svg: fill("M12 21C5 15 2 11 2 7.5A5 5 0 0 1 12 6a5 5 0 0 1 10 1.5C22 11 19 15 12 21Z"), title: "Health" },
  gold: { svg: line("M12 3.5a8.5 8.5 0 1 0 0.01 0ZM12 7.5v9M14.5 9.5h-3.5a1.75 1.75 0 0 0 0 3.5h2a1.75 1.75 0 0 1 0 3.5H9.5"), title: "Gold" },
  deck: { svg: line("M6 4h11v16H6zM9 2h11v16"), title: "Deck" },
  energy: { svg: fill("M13 2L4 14h7l-1 8 9-12h-7Z"), title: "Energy" },
  draw: { svg: line("M5 5h10v14H5zM19 9v10M17 17l2 2 2-2"), title: "Draw pile" },
  discard: { svg: line("M9 5h10v14H9zM5 9v10M3 11l2-2 2 2"), title: "Discard pile" },
  exhausted: { svg: line("M6 3h12v11H6zM4 20h16M9 17l-1 1M14 17l1 1M9 6l6 5M9 11l6-5"), title: "Exhausted" },
  habit: { svg: line("M4 12a8 8 0 0 1 14-5l1 2m-5-1 5 1 1-5M20 12a8 8 0 0 1-14 5l-1-2m5 1-5-1-1 5") + fill("M12 8l3 4-3 4-3-4Z"), title: "Habit" },
  later: { svg: line("M4 5h11v14H4zM10 12h11m-3-3 3 3-3 3"), title: "Next turn" },
  hesitate: { svg: line("M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18M9.5 8v8m5-8v8"), title: "Hesitate" },
  hit: { svg: line("M4 20L18 6M13 4h7v7M7 13l4 4"), title: "Hit" },
  guard: { svg: fill("M12 2L21 5.5V12c0 5-4 9-9 10C7 21 3 17 3 12V5.5Z"), title: "Block" },
  grit: { svg: fill("M12 2c1 4 6 6.5 6 12a6 6 0 0 1-12 0c0-2.6 1.4-4 2.4-5.6.5 1.6 1.2 2.3 2.1 2.6C10.2 8 10.6 4.6 12 2Z"), title: "Flame" },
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
  relic: { svg: line("M12 2l3 6 6 1-4.5 4.5L18 20l-6-3-6 3 1.5-6.5L3 9l6-1Z"), title: "Relic" },
  left: { svg: line("M4 18c4-1 7-5 9-10M13 8l-4 1M13 8l1 4M17 4v16"), title: "Left behind" },
  waits: { svg: line("M8 7a2.5 2.5 0 1 0 .01 0M5 20v-5a3 3 0 0 1 6 0v5M16 7a2.5 2.5 0 1 0 .01 0M13 20v-5a3 3 0 0 1 6 0v5"), title: "Waiting" },
  act: { svg: `<circle cx="12" cy="12" r="3" fill="currentColor"/>${line("M12 3v3M12 18v3M3 12h3M18 12h3")}`, title: "Acts" },
};
