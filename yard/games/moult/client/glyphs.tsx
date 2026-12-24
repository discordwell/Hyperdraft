// The game's glyphs (packages/shell/src/game.ts `GlyphSet`): each an SVG body in a 24-unit box in the current colour, with
// its name for a tooltip. These are the flat ones, which stand in words; each has its painted sign in signs/. A status is
// drawn by the glyph of its id, a stop of the map by its kind, and a word of the game's own rule by its name, where there
// is one.

import type { GlyphSet } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";
import { inManner } from "./signs/signs.ts";
import { TRAIT_MARKS } from "./stage/marks.ts";

const cut = (...d: string[]): string => `<path d="${d.join("")}" fill="currentColor" fill-rule="evenodd"/>`;
/** The same shape on the other side of the middle. */
const both = (d: string): string => `<path d="${d}" fill="currentColor"/><path d="${d}" fill="currentColor" transform="matrix(-1 0 0 1 24 0)"/>`;
const line = (d: string, w = 2): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linejoin="miter" stroke-linecap="butt"/>`;

const SHELL = "M12 1.8C16.4 1.8 19.9 4 20.8 7.6L21 8.8C15 7.2 9 7.2 3 8.8L3.2 7.6C4.1 4 7.6 1.8 12 1.8ZM2.9 10.5C9 8.8 15 8.8 21.1 10.5L20.5 14.6C15 13 9 13 3.5 14.6ZM4 16.3C9 14.7 15 14.7 20 16.3C18.6 19.5 15.6 21.6 12 22.6C8.4 21.6 5.4 19.5 4 16.3Z";
const JAW = "M11 22C5 20.2 1.8 15.8 2.4 10.2C2.8 6.2 5.6 3 10.2 1.4C7.8 4.8 7.4 7.8 8.5 10.3L11.2 9.2L10.1 12.8L11.5 14.9Z";
const ANTLER = "M9.4 14.2C5.6 13.2 3.2 10.4 3 6.8C2.9 4.7 3.6 2.8 5 1.2C5.1 3.6 5.8 5.2 7.2 6.2L9.5 4.2L9.3 7.8C9.5 9.5 10.2 10.8 11.3 11.8Z";
const PILE = "M3.5 14.2H20.5V17H3.5ZM3.5 18.6H20.5V21.6H3.5Z";

export const DRAWN: GlyphSet = {
  // What she has and spends.
  health: { svg: cut("M12 21.8L3.4 12.5C1.2 9.9 1.7 5.9 4.6 4.1C7.2 2.5 10.3 3.4 12 6.3C13.7 3.4 16.8 2.5 19.4 4.1C22.3 5.9 22.8 9.9 20.6 12.5Z"), title: "Health" },
  energy: { svg: cut("M12 1.2L21.4 6.6V17.4L12 22.8L2.6 17.4V6.6ZM12 3.4L4.5 7.7V16.3L12 20.6L19.5 16.3V7.7Z", "M12 5.4L17.8 8.7V15.3L12 18.6L6.2 15.3V8.7Z"), title: "Energy" },
  // A pearl in the lower half of its oyster: `gold` is what the core calls what she pays with.
  gold: { svg: cut("M12 1.4A7.4 7.4 0 0 0 5.4 12.2L7.4 12.6A5.4 5.4 0 1 1 16.6 12.6L18.6 12.2A7.4 7.4 0 0 0 12 1.4Z", "M.6 11.2C3.4 14 7.4 14 9 15.2L12 14.6L15 15.2C16.6 14 20.6 14 23.4 11.2C23.4 18 18.6 22.6 12 22.6C5.4 22.6 .6 18 .6 11.2Z"), title: "Pearls" },
  guard: { svg: cut(SHELL), title: "Shell" },
  grit: { svg: cut("M1.4 8.4H4.8V17.6H1.4Z", "M6.2 7C8 3.9 11.4 2.4 15 2.8C19.6 3.2 22.8 6 22.8 9.8L20.6 11.6L18.6 10.2L16.6 12L14.6 10.8L12 12.8L22 13.6C21.8 17.4 18.8 20.4 14.6 21C11 21.4 8 20.2 6.2 18Z"), title: "Might" },
  moult: { svg: `${both("M8.9 3.6C4.7 4.8 2 8.2 1.6 12.4C1.4 16.6 3.7 20.2 8.4 22.4L7 12.6Z")}${cut("M12 1.2L15.2 8.2L14.1 19.2L12 22.6L9.9 19.2L8.8 8.2Z")}`, title: "Moult" },
  cast: { svg: `${line("M9.6 3.2C5.6 4.4 3.1 7.7 2.7 12C2.5 15.9 4.4 19 8.6 21.1L7 12.2Z", 1.9)}${line("M14.4 3.2C18.4 4.4 20.9 7.7 21.3 12C21.5 15.9 19.6 19 15.4 21.1L17 12.2Z", 1.9)}`, title: "Cast" },
  stand: { svg: `${line("M12 3C16 3.2 19 5.4 19.6 9C20.2 13 18 16.6 14.6 18.6H9.4C6 16.6 3.8 13 4.4 9C5 5.4 8 3.2 12 3ZM12 3V13", 1.9)}${cut("M2.6 20H21.4V22.4H2.6Z")}`, title: "Old shell, standing" },
  // An arm with its claw on.
  limb: { svg: cut("M1.6 22.6V14.6L7.6 12.4L9.4 22.6ZM2 13L4 7.8L10.6 6.4L12 10.6L7.6 10.9Z", "M12 5.8L13.4 11.6C16.8 14 22 12.2 22.8 6.4L19.4 8.8L17.6 6.6C17.2 4.6 18.4 2.8 20.6 1.4C15.8 0.6 12.6 2.4 12 5.8Z"), title: "Limb" },
  soft: { svg: line("M12 2.8C16.4 3 19.2 6 19.4 10C19.6 14.8 16.8 18.9 12 21.4C7.2 18.9 4.4 14.8 4.6 10C4.8 6 7.6 3 12 2.8ZM8 9.4C9.6 8 11 10.6 12.6 9.2C13.8 8.2 14.8 8.6 16 9.4M8.6 14C10 12.8 11.2 15 12.6 13.8C13.6 13 14.4 13.2 15.4 14", 1.9), title: "Soft" },
  // Marks.
  exposed: { svg: cut("M2.6 3.8L12.4 1.6L9.8 7.8L12.8 11L8.2 15.6L10.8 22.4C5.6 19.8 2.6 15.6 2.6 10Z", "M14.8 1.6L21.4 3.8V10C21.4 15.4 18.4 19.8 13.4 22.4L10.8 16L15.6 11L12.6 7.6Z"), title: "Cracked" },
  shaken: { svg: cut("M2 4.2L11 2.6C15.6 2.2 18.2 4.4 18.2 8.6L18 11C20.9 12.1 22.2 14.8 21.3 18.3L19.3 22.6L17.8 18L15.7 22C13.3 19.9 12.2 16.9 13 14.2C13.4 12.8 14.2 11.7 14.9 11L15 8.9C15 6.8 13.8 5.9 11.5 6.1L2.6 7.6Z"), title: "Numb" },
  bleeding: { svg: cut("M2.4 1.8L10.8 3.8H13.2L21.6 1.8V5.2L13.4 7H10.6L2.4 5.2Z", "M12 8.8C15.3 13.4 17.4 15.2 17.4 17.8A5.4 5 0 0 1 6.6 17.8C6.6 15.2 8.7 13.4 12 8.8Z"), title: "Leaking" },
  // What is done, by her and by them.
  hit: { svg: both(JAW), title: "Hit" },
  act: { svg: cut("M12 9.4L14.6 12L12 14.6L9.4 12ZM5 9.4L7.6 12L5 14.6L2.4 12ZM19 9.4L21.6 12L19 14.6L16.4 12Z"), title: "Acts" },
  smell: { svg: cut("M10.6 22.6L9.4 14.8L11.8 14.2L13.2 22.6ZM8.6 13.4L2 10.4L3.2 7.8L10 11.6ZM9.6 11L5.4 4.4L7.8 2.8L11.6 10.2ZM12 10L11.6 1.6L14.4 1.4L14.2 10ZM14.8 10.8L17.8 3L20.4 4.2L16 11.8Z"), title: "Smells her" },
  slip: { svg: cut("M2 6.4H13V9H2ZM5 11H16V13.6H5ZM2 15.6H11V18.2H2ZM15.4 4.6L22.4 12L15.4 19.4L17.6 12Z"), title: "Misses" },
  grip: { svg: cut("M11.8 22.4L13.8 18.6C18.4 18.4 21.6 15 21.6 10.6C21.6 6.4 18.6 3.2 14.4 2.6C12.6 2.4 10.8 2.8 9.6 3.6C13.2 4.6 15.4 7 15.4 10.2C15.4 11.6 14.8 12.8 13.8 13.4C11.4 12.8 9.6 10.8 9.2 8L6.8 7C5.2 10.4 6 14.2 9 16.8L5.6 21Z"), title: "Holding on" },
  arrive: { svg: cut("M2 9.8H11V5.4L18 12L11 18.6V14.2H2ZM19.4 2.6H22V21.4H19.4Z"), title: "Arrives" },
  flee: { svg: cut("M22 9.8H13V5.4L6 12L13 18.6V14.2H22ZM2 2.6H4.6V21.4H2Z"), title: "Flees" },
  upgrade: { svg: cut("M12 1.6L21.4 10V14.8L12 6.6L2.6 14.8V10ZM12 9.4L21.4 17.8V22.6L12 14.4L2.6 22.6V17.8Z"), title: "Upgrade" },
  // Cards.
  deck: { svg: cut("M8 2H20.6V18.2H18.6V4H8ZM3.4 5.8H16.6V22H3.4Z"), title: "Deck" },
  draw: { svg: cut(PILE, "M12 1.4L18 7.8H14.2V12.6H9.8V7.8H6Z"), title: "Draw pile" },
  discard: { svg: cut(PILE, "M12 12.6L18 6.2H14.2V1.4H9.8V6.2H6Z"), title: "Discard pile" },
  goes: { svg: cut("M3.4 2H12L10.4 7L13.6 11L9.8 16L11.6 22H3.4ZM14.2 2H20.6V6.4L15 7.8ZM16.2 9.6L20.6 8.6V14L15.4 12.6ZM13.4 16.6L20.6 16V22H14.6Z"), title: "Gone once played" },
  junk: { svg: cut("M7.4 3.4L12.4 5.2L13 10L8.4 12L3.8 9.4L4 5.4ZM15.4 9.8L20.4 12L20.8 17.2L16.4 19L13 15.8ZM5.6 14.2L10.4 14.6L12 18.6L8.4 21.6L4 19.4Z"), title: "Grit" },
  habit: { svg: cut("M12 2.2A9.8 9.8 0 1 0 12.01 2.2ZM12 5A7 7 0 1 1 11.99 5Z", "M12 7.6A4.4 4.4 0 1 0 12.01 7.6Z"), title: "Stays in play" },
  relic: { svg: cut("M3 5H21V19H3ZM6 8V16H18V8Z", "M10.6 1.8H13.4V13.4L12 15.4L10.6 13.4Z"), title: "Relic" },
  // The stops of the map.
  fight: { svg: both(JAW), title: "Fight" },
  hard: { svg: `${both(ANTLER)}${cut("M7.8 15.9C10.4 14 13.6 14 16.2 15.9L17.6 19.6L12 22.8L6.4 19.6Z")}`, title: "Hard fight" },
  event: { svg: cut("M4 6.8C8 5.8 8.2 1.6 12 1.6C15.8 1.6 16 5.8 20 6.8L19.4 8.4H4.6ZM8.4 9.8H15.6C15.6 12.4 14.2 13.9 12 13.9C9.8 13.9 8.4 12.4 8.4 9.8ZM12 15.2C17.2 15.2 20 17.6 20.8 22.4H3.2C4 17.6 6.8 15.2 12 15.2Z"), title: "Event" },
  shop: { svg: cut("M10.8 1.6H13.2V4.6L21.6 5.8V8L13.2 6.8V19.4H17.4V22.2H6.6V19.4H10.8V6.5L2.4 5.4V3.2L10.8 4.3Z", "M4.8 7L8.8 13.6C8.2 16.4 1.4 16.4 0.8 13.6ZM4.8 9.8L2.8 13.2H6.8Z", "M19.2 9L23.2 15.6C22.6 18.4 15.8 18.4 15.2 15.6ZM19.2 11.8L17.2 15.2H21.2Z"), title: "Shop" },
  rest: { svg: `${cut("M12.6 1.4C13 5.6 18.6 8 18.6 13.2C18.6 16.6 16 18.4 12 18.4S5.4 16.6 5.4 13.2C5.4 10.6 7 9.4 7.8 7.2C9 8.2 9.6 9.2 9.8 10.4C11.6 8 12.8 5 12.6 1.4ZM12.2 11.6C11.4 13.2 9.8 13.8 9.8 15.4C9.8 16.6 10.6 17 12 17S14.2 16.6 14.2 15.4C14.2 13.8 12.6 13.2 12.2 11.6Z")}${line("M2.6 18.6L21.4 22.8M21.4 18.6L2.6 22.8", 2.2)}`, title: "Rest" },
  chest: { svg: cut("M1.2 14.4C.7 11.2 1.6 9.6 3.1 8.8C3.5 5.6 5.4 4.6 7.7 4.5C9.3 1.7 11.3 1.4 13.5 2.2C15.6 1 17.2 .9 18.4 1.6L17.4 4C11.6 5.8 7.2 9.4 5 14.8Z", "M1.2 16C7 18.6 17 18.4 22.8 14.4C23 16.8 22.2 17.8 20.8 18.4C20.6 20.8 19 21.4 16.6 21.4L13.4 23.2L9.3 22C5.6 22.6 3.8 21.6 3.4 19.4C1.8 18.6 1.2 17.6 1.2 16Z", "M13.6 10.2H18.4V14.6C16.8 15.3 15.2 15.6 13.6 15.6Z"), title: "Oyster" },
  last: { svg: cut("M12 1.4C14 1.4 15.2 2.6 15.4 4.4H8.6C8.8 2.6 10 1.4 12 1.4ZM8 5.8H16L17.4 9.4H6.6ZM6.4 10.8H11.3V22.6C8 21 6 17.4 6.4 10.8ZM12.7 10.8H17.6C18 17.4 16 21 12.7 22.6ZM5.8 9.6L1.6 6.6L2.6 5.2L6.6 7.8ZM18.2 9.6L22.4 6.6L21.4 5.2L17.4 7.8ZM5 12.2L1 12.6V14.4L5 14ZM19 12.2L23 12.6V14.4L19 14ZM5.6 16.2L2 19.6L3.2 21L6.4 18ZM18.4 16.2L22 19.6L20.8 21L17.6 18Z"), title: "Boss" },
  unknown: { svg: cut("M6.6 8.6C6.6 4.6 9 2 12.4 2C15.8 2 18 4.2 18 7.4C18 11 14 11.6 13.6 15.4H10.4C10.4 10.6 14.4 10.6 14.4 7.6C14.4 6 13.6 5 12.2 5C10.6 5 9.8 6.2 9.8 8.6ZM12 17.6L14.4 20L12 22.4L9.6 20Z"), title: "Unknown" },
  map: { svg: cut("M2 5L8 2.4V19L2 21.6ZM9.4 2.4L14.6 5V21.6L9.4 19ZM16 5L22 2.4V19L16 21.6Z"), title: "Map" },
  down: { svg: cut("M9.8 2H14.2V12.6H20.4L12 21.8L3.6 12.6H9.8Z"), title: "More below" },
  dig: { svg: cut("M9.8 2H14.2V12.4H19L12 19.6L5 12.4H9.8ZM3 20.4H21V22.6H3Z"), title: "On" },
  left: { svg: cut("M3 18C8 17 11.4 14.6 13.4 11L10.6 10L18.4 4.4L19.6 13.8L16.4 12.4C14 17 9.6 20 3.8 21Z"), title: "Left behind" },
  waits: { svg: cut("M12 2.2A9.8 9.8 0 1 0 12.01 2.2ZM12 5A7 7 0 1 1 11.99 5Z", "M10.8 7H13.2V11.6L16.6 13.8L15.4 15.8L10.8 13Z"), title: "Waiting" },
};
/**
 * The beasts' quiet moves (mechanics/beasts.ts `SAYS`), by the word each comes under in an intent. A blow still to come is
 * the hit's own jaws thrown wide and dashed, so it cannot be taken for one that lands now.
 */
const MOVES: GlyphSet = {
  winds: { svg: ["translate(2.9 3.2) scale(.76) rotate(-27 11 22)", "matrix(-1 0 0 1 24 0) translate(2.9 3.2) scale(.76) rotate(-27 11 22)"].map((t) => `<path d="${JAW}" transform="${t}" fill="none" stroke="currentColor" stroke-width="2.3" stroke-dasharray="4.4 2.7" stroke-linejoin="round"/>`).join(""), title: "Next turn" },
  // A beetle on its back, legs up.
  lies: { svg: cut("M13.4 10.4C18.6 10.4 22.2 12.4 22.2 15.2S18.6 20 13.4 20S4.8 18 4.8 15.2S8.2 10.4 13.4 10.4ZM2.8 14.2A2.2 2.2 0 1 1 2.79 14.2ZM1 21.4H23V23.2H1Z") + line("M9.2 11.4L8.6 6.4L3.4 4.2M13.6 11V5.8L10.6 1.4M18 11.4L18.8 6.4L23 3.4", 2), title: "On its back" },
  // A man down, on one arm.
  tumbles: { svg: `${cut("M5.4 6.2A3 3 0 1 1 5.39 6.2ZM1.2 20.4H22.8V22.8H1.2Z")}${line("M6.6 12.8L13.4 16.2L18.4 13L22.4 18.2M8.4 13.6L5.4 19.2M13.2 16.4L15.4 19.2", 2.8)}`, title: "Falls out of it" },
  spent: { svg: cut("M11.2 2.4V7L9 9L11.2 11.4L9 13.8L11.2 16.2V21.6C6 20.6 2.6 16.8 2.6 12S6 3.4 11.2 2.4ZM12.8 2.4C18 3.4 21.4 7.2 21.4 12S18 20.6 12.8 21.6V16.6L15 14.2L12.8 11.8L15 9.4L12.8 7Z"), title: "Has bitten" },
  body: { svg: cut("M9 7.4C13 7.4 15.6 10.4 15.6 14.6S13 22 9 22S2.4 18.8 2.4 14.6S5 7.4 9 7.4ZM4.4 13.2V15.4H13.6V13.2ZM17.2 1.6H19.6V4.8H22.8V7.2H19.6V10.4H17.2V7.2H14V4.8H17.2Z"), title: "Another body" },
  buries: TRAIT_MARKS["buries"]!,
  rolls: { svg: TRAIT_MARKS["ball"]!.svg, title: "Rolls the ball back" },
  regrows: { svg: TRAIT_MARKS["pairs"]!.svg, title: "Legs grow back" },
  names: { svg: TRAIT_MARKS["measures"]!.svg, title: "Names an amount of Shell" },
  feelers: { svg: `${line("M9.6 15C8.8 8.6 6.4 4.4 1.4 2.4M14.4 15C15.2 8.6 17.6 4.4 22.6 2.4", 2.2)}${cut("M12 11.6C16 11.6 18.4 14.2 18.4 17.6V22.4H5.6V17.6C5.6 14.2 8 11.6 12 11.6Z")}`, title: "Cleans its feelers" },
  watches: { svg: `${cut("M6.6 2.2A4.6 4.6 0 1 1 6.59 2.2ZM17.4 2.2A4.6 4.6 0 1 1 17.39 2.2ZM6.6 5.2A1.6 1.6 0 1 0 6.61 5.2ZM17.4 5.2A1.6 1.6 0 1 0 17.41 5.2Z")}${line("M6.6 11V15.4L10 21.8M17.4 11V15.4L14 21.8", 2.4)}`, title: "Watches" },
  back: { svg: `${line("M4 9.4C4.6 5.6 7.8 3 12 3S19.4 5.6 20 9.4", 1.8)}${cut("M2.9 11.8C9 10.2 15 10.2 21.1 11.8L20.5 15.4C15 13.8 9 13.8 3.5 15.4ZM4 17.2C9 15.6 15 15.6 20 17.2C18.6 20 15.6 21.8 12 22.8C8.4 21.8 5.4 20 4 17.2Z")}`, title: "The back half" },
  front: { svg: `${cut("M12 1.4C16.6 1.4 20.2 3.8 21.1 7.6L21.4 10.4C15 8.6 9 8.6 2.6 10.4L2.9 7.6C3.8 3.8 7.4 1.4 12 1.4Z")}${line("M3.4 13.6C4 18 7.4 20.8 12 21.8C16.6 20.8 20 18 20.6 13.6", 1.8)}`, title: "The front half" },
  strips: { svg: cut("M9.4 4C13 4 15.8 5.8 16.5 8.8C11.6 7.6 7.2 7.6 2.3 8.8C3 5.8 5.8 4 9.4 4ZM2.2 10.6C7.2 9.4 11.6 9.4 16.6 10.6L16 14C11.6 12.8 7.2 12.8 2.8 14ZM3.2 15.8C7.4 14.6 11.4 14.6 15.6 15.8C14.4 18.4 12.4 19.8 9.4 20.6C6.4 19.8 4.4 18.4 3.2 15.8ZM18 8.4L23 12.4L18 16.4Z"), title: "Takes your Shell" },
  trips: { svg: `${cut("M5.4 6.2L15.6 2.4L20.6 16L10.4 19.8ZM8 7.6L12.2 17L18 14.8L14 4.8Z")}${line("M2 21.4H22", 2.2)}`, title: "One card fewer" },
  shut: { svg: TRAIT_MARKS["lid"]!.svg, title: "Behind its lid" },
  out: { svg: cut("M22.4 1.6L20 11L16.9 7.9L7.2 17.6L8 21L5.6 22.4L4.2 19.8L1.6 18.4L3 16L6.4 16.8L16.1 7.1L13 4Z"), title: "Dart drawn" },
  still: { svg: line("M1.8 8.4C5 13.8 8.4 16 12 16S19 13.8 22.2 8.4M5.6 13.2L3 17.4M12 16V21M18.4 13.2L21 17.4", 2.5), title: "Does nothing" },
  listens: { svg: `${line("M6.4 10.4C6.4 5.4 9.2 2.4 13 2.4C17 2.4 19.8 5.2 19.8 9C19.8 13.8 15.2 14.8 14.4 18.6C13.8 21.2 12 22.2 9.4 21.4", 2.8)}${line("M10.6 10.6C10.6 7.8 11.8 6.6 13.2 6.6C15 6.6 15.8 8 15.6 9.6C15.4 11.8 12.4 12 12 15", 2)}`, title: "Listens" },
  blunders: { svg: `${line("M3 1.6L7 12H15.6", 3.6)}${cut("M14.6 6.6H18.4V17.4H14.6Z")}${line("M20 6L23.2 3.6M20.6 12H23.8M20 18L23.2 20.4", 2)}`, title: "Kicks another foe" },
  rakes: { svg: cut("M10.6 1H13.4V11H22V14H19.6V21H16.8V14H13.4V21H10.6V14H7.2V21H4.4V14H2V11H10.6Z"), title: "Rakes the fire" },
  // The soles of two bare feet, one before the other.
  goes: { svg: cut("M7.4 7.6C9.8 7.6 10.8 9.8 10.4 12.4C10.2 14 9.8 15 9.6 16.6H5.2C5 15 4.6 14 4.4 12.4C4 9.8 5 7.6 7.4 7.6ZM5.4 18H9.4C9.6 20.8 9 22.4 7.4 22.4S5.2 20.8 5.4 18ZM16.6 1.6C19 1.6 20 3.8 19.6 6.4C19.4 8 19 9 18.8 10.6H14.4C14.2 9 13.8 8 13.6 6.4C13.2 3.8 14.2 1.6 16.6 1.6ZM14.6 12H18.6C18.8 14.8 18.2 16.4 16.6 16.4S14.4 14.8 14.6 12Z"), title: "Leaves" },
  // Her old shell, on its way to her.
  tosses: { svg: cut("M9 10.4H5.4V7.4L0.8 12L5.4 16.6V13.6H9ZM15 2.6L14 7.4L16 11.4L13.8 15.6L15.6 21.4C11.8 19.6 10.2 16 10.2 12S11.6 4.4 15 2.6ZM18.6 2.6C22 4.4 23.4 8 23.4 12S21.8 19.6 18 21.4L16.6 16L18.8 11.4L16.8 7Z"), title: "Throws your old shell" },
  busy: { svg: cut("M3 13H21C21 18.4 17.4 22 12 22S3 18.4 3 13ZM6.4 2.4L12.4 5L13 10.8L8.2 11.4L4.6 7.6ZM15.4 5.6L19.6 7L19 11.2L14.8 11Z"), title: "Eating" },
};
/** The moves that do what a mark or a move above says already, by its name: the same glyph, each with its own words in the tooltip. */
const DOING: Readonly<Record<string, string>> = {
  looks: "sees", next: "winds", behind: "shutDoor", ropes: "levers", cleans: "still", lies_up: "still", sits: "still", steps: "winds", sharpens: "edge", trims: "barbers", stands: "doors", pours: "sours", coming: "scratches", scrapes: "scratches", cutsOther: "heads", snatches: "robs", eats: "busy", wantsCast: "toCast", gives: "offers",
};
/** Names the shell and the core ask for, and moves and states that are what she has too, each drawn by one of the above. */
const ALSO: Readonly<Record<string, string>> = { elite: "hard", prize: "chest", potion: "unknown", eyes: "guard", split: "moult", holds: "guard", block: "guard", decoy: "cast", decoys: "cast", pinch: "hit", barely: "limb", misses: "slip", empty: "stand", mends: "health", feeds: "health", waves: "health", fans: "guard", visor: "guard", dons: "guard", sheds: "moult" };
const DONE: GlyphSet = { ...TRAIT_MARKS, ...MOVES };
const ALL: GlyphSet = { ...DONE, ...Object.fromEntries(Object.entries(DOING).map(([k, of]) => [k, DONE[of]!])), ...Object.fromEntries(Object.entries(ALSO).map(([k, of]) => [k, DRAWN[of]!])), ...DRAWN };

/** The glyphs, each status's under the name the game gives it, in the hand the page is made in. */
export const glyphs: GlyphSet = inManner({ ...ALL, ...Object.fromEntries((game.statuses ?? []).flatMap((d) => (ALL[d.id] === undefined ? [] : [[d.id, { ...ALL[d.id]!, title: d.name }]]))) });

/** The glyph of a word of a module's: its own, else its module's, else the plain mark. */
export const wordGlyph = (word: string, module: string): string => (word in glyphs ? word : module in glyphs ? module : "act");
