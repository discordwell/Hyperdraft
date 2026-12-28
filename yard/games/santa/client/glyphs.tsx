// The template's glyphs (packages/shell/src/game.ts `GlyphSet`): each an SVG body in a 24-unit box in the current
// colour, with its name for a tooltip and label mode. Intents, statuses, the bar's items and a card's picture window
// draw from it. A status is drawn by the glyph of its id. A word or a count of the game's own rule (content/index.ts) is
// drawn by the glyph of its name, where there is one.

import { WORD } from "./word-signs.ts";
import type { GlyphSet } from "../../../packages/shell/src/game.ts";
import { game } from "../content/index.ts";

const fill = (d: string): string => `<path d="${d}" fill="currentColor"/>`;
const line = (d: string): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;

const DRAWN: GlyphSet = {
  health: { svg: fill("M12 21C5 15 2 11 2 7.5A5 5 0 0 1 12 6a5 5 0 0 1 10 1.5C22 11 19 15 12 21Z"), title: "Health" },
  gold: { svg: `<path fill-rule="evenodd" d="M12 2.5a9.5 9.5 0 1 0 9.5 9.5a4.3 4.3 0 0 1-5-4.2A4.3 4.3 0 0 1 12 2.5ZM8.5 7a1.6 1.6 0 1 0 .01 0ZM7.5 13a1.6 1.6 0 1 0 .01 0ZM13.2 14.8a1.6 1.6 0 1 0 .01 0ZM12.7 10a1.2 1.2 0 1 0 .01 0Z" fill="currentColor"/>`, title: "Cookies" },
  deck: { svg: line("M6 4h11v16H6zM9 2h11v16"), title: "Deck" },
  energy: { svg: `<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 .01 0ZM12 5.200a6.800 6.800 0 1 1-.01 0ZM12 7.600a4.400 4.400 0 1 0 .01 0Z" fill="currentColor"/>`, title: "Tokens" },
  // The clock over the hand, by the turn it stands at, and as it resets.
  reset: { svg: line("M12 3a9 9 0 1 0 .01 0ZM12 7v5"), title: "Reset" },
  full: { svg: line("M12 3a9 9 0 1 0 .01 0ZM12 3v9"), title: "The full turn" },
  middle: { svg: line("M12 3a9 9 0 1 0 .01 0Z") + fill("M12 12V3A9 9 0 0 1 19.8 16.500Z"), title: "The middle turn" },
  dry: { svg: line("M12 3a9 9 0 1 0 .01 0Z") + fill("M12 12V3A9 9 0 1 1 4.2 16.500Z"), title: "The dry turn" },
  sent: { svg: line("M4 12h12M11 6l6 6-6 6M21 4v16"), title: "Subagent" },
  draw: { svg: line("M5 5h10v14H5zM19 9v10M17 17l2 2 2-2"), title: "Draw pile" },
  discard: { svg: line("M9 5h10v14H9zM5 9v10M3 11l2-2 2 2"), title: "Discard pile" },
  hit: { svg: line("M4 20L18 6M13 4h7v7M7 13l4 4"), title: "Hit" },
  guard: { svg: fill("M12 2L21 5.5V12c0 5-4 9-9 10C7 21 3 17 3 12V5.5Z"), title: "Block" },
  grit: { svg: fill("M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7Z"), title: "Extra damage" },
  exposed: { svg: line("M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 9v3l2 2"), title: "Takes 50% more" },
  shaken: { svg: line("M4 8c3-3 5 3 8 0s5 3 8 0M4 16c3-3 5 3 8 0s5 3 8 0"), title: "Shaken" },
  bleeding: { svg: fill("M12 2C8 8 6 11 6 14.5A6 6 0 0 0 18 14.5C18 11 16 8 12 2Z"), title: "Fault" },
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
  prize: { svg: line("M4 10h16v10H4zM3 6h18v4H3zM12 6v14M12 6c-2-4-6-3-5 0M12 6c2-4 6-3 5 0"), title: "Present" },
  event: { svg: line("M12 3v18M12 5h7l2 2.5-2 2.5h-7M12 11H5l-2 2.5L5 16h7"), title: "Event" },
  relic: { svg: line("M12 2l3 6 6 1-4.5 4.5L18 20l-6-3-6 3 1.5-6.5L3 9l6-1Z"), title: "Relic" },
  left: { svg: line("M4 18c4-1 7-5 9-10M13 8l-4 1M13 8l1 4M17 4v16"), title: "Left behind" },
  waits: { svg: line("M8 7a2.5 2.5 0 1 0 .01 0M5 20v-5a3 3 0 0 1 6 0v5M16 7a2.5 2.5 0 1 0 .01 0M13 20v-5a3 3 0 0 1 6 0v5"), title: "Waiting" },
  cold: { svg: line("M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8M9.5 3.8L12 6l2.5-2.2M9.5 20.2L12 18l2.5 2.2"), title: "Cold" },
  warm: { svg: line("M12 3C13 7 18 9 18 14A6 6 0 0 1 6 14C6 11.5 7.5 10 8.5 9C9 11 10 11.5 10.5 11.5C11.5 9 10.5 6 12 3Z"), title: "Warm" },
  // The stops of the map as they stand on it: one floor, two floors, the clock over the door, the machine, the skylight in the roof.
  house: { svg: line("M2.500 12.500L12 4.500l9.500 8M5 10.500V21h14V10.500M10 21v-5.500h4V21"), title: "House" },
  tall: { svg: line("M4 8L12 2l8 6M6 6.800V22h12V6.800M6 14h12M10 22v-4h4v4M9.500 10.300h5"), title: "Hacker house" },
  office: { svg: line("M2.500 11L12 3.500 21.500 11M5 9.500V21h14V9.500M12 9.500a4.500 4.500 0 1 0 .01 0ZM12 11.800v2.400h2"), title: "Office" },
  machine: { svg: line("M5 2.500h14v19H5ZM8 5.500h5.500v9H8ZM8 10h5.500M16.300 6v3M8 18.200h8"), title: "Vending machine" },
  skylight: { svg: line("M2 20L7 5h10l5 15ZM9.500 15.500l1-5.500h5l1 5.500Z") + fill("M9.500 15.500l1-5.500h5l1 5.500Z"), title: "Skylight" },
  // What the foes of this game do and carry (content/ways.ts), by its word there.
  eats: { svg: line("M4 3h16v18H4ZM12 3v18M4 11h16") + fill("M12 11h8v10h-8Z"), title: "Takes tokens" },
  owes: { svg: line("M4 3h16v18H4ZM12 3v18M4 11h16M1 22L23 2"), title: "Fewer tokens at the clock reset" },
  letters: { svg: line("M3 5h18v14H3ZM3 6l9 7 9-7"), title: "Letters" },
  around: { svg: line("M12 9v6M9 12h6M4 6L1 12l3 6M20 6l3 6-3 6"), title: "Every other foe too" },
  warms: { svg: fill("M12 2C13 7 19 9 19 15A7 7 0 0 1 5 15C5 12 7 10 8 9C9 11 10 12 10.5 12C11.500 9 10.500 6 12 2Z"), title: "Warms" },
  gone: { svg: line("M6 6l12 12M18 6L6 18"), title: "Is gone" },
  rises: { svg: line("M4 21h16M12 17V4M6 10l6-6 6 6"), title: "Goes up" },
  tap: { svg: line("M3 9h11a4 4 0 0 1 4 4v2M9 9V4M5 4h8") + fill("M18 17c2 2.500 2 5 0 5s-2-2.500 0-5Z"), title: "The tap" },
  time: { svg: line("M5 3h14M5 21h14M7 3c0 6 10 6 10 9s-10 3-10 9M17 3c0 6-10 6-10 9s10 3 10 9"), title: "Its time" },
  wants: { svg: line("M3 12h18c0 5-3 8-9 8s-9-3-9-8ZM8 8V4M12 8V3M16 8V4"), title: "Wants" },
  cord: { svg: line("M4 4c10 0 2 8 9 8s3 8 7 8"), title: "A cord that does nothing" },
  cordnext: { svg: line("M3 5h8v6H3ZM13 14h8v6h-8ZM7 11v6h6"), title: "It hits another drawer" },
  cordyou: { svg: line("M12 2v11M7 9l5 5 5-5") + fill("M12 16a3 3 0 1 0 .01 0Z"), title: "It hits you" },
  bannerback: { svg: line("M3 4h18M4 4v14c3-2 5 2 8 0s5 2 8 0V4"), title: "The banner is coming back" },
  open: { svg: line("M4 21V4h9v17M13 4l7 3v14h-7M10 12.500v1M2 21h20"), title: "Open" },
  steps: { svg: line("M3 20h5v-5h5v-5h5V5h4"), title: "Steps" },
  lamp: { svg: line("M9 18h6M10 21h4M9 15c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7Z"), title: "One more lamp" },
  above: { svg: line("M6 18a4.200 4.200 0 0 1 0-8.400 6 6 0 0 1 11.500-1A4.700 4.700 0 0 1 18 18ZM12 15v-4.500M10 12.300l2-2 2 2"), title: "Up in the cloud" },
  flap: { svg: line("M4 10h16v11H4ZM12 10v11M4 15.500h16M12 1.500v5.500M9.500 4.700L12 7.200l2.500-2.500"), title: "In the flap" },
  says: { svg: line("M3.500 4h17v11.500H11l-5 5v-5H3.500ZM8 9.700h8"), title: "Somebody says something" },
  barred: { svg: line("M6 3h12v18H6ZM6 21L18 3"), title: "A card you cannot play" },
  ant: { svg: fill("M12 2.500a2.500 2.500 0 1 0 .01 0ZM12 8a2.200 2.200 0 1 0 .01 0ZM12 12.800a4 4 0 1 0 .01 0Z") + line("M9.500 9.500L4 6.500M14.500 9.500L20 6.500M9 13l-5 2.500M15 13l5 2.500"), title: "Ants" },
  copies: { svg: line("M8 3h11v13H8ZM5 8v13h11M11 7.500h5M11 11h5"), title: "Copies" },
  root: { svg: line("M12 2.500v8.500M12 11c0 4-5 4-7 9.500M12 11c0 4 5 4 7 9.500M12 11v10.500"), title: "The root" },
  remembers: { svg: line("M6 3h12v18H6ZM12 7.500v4.500l2.500 2"), title: "Remembers a card" },
  behind: { svg: line("M3 7h18v5.500H3ZM7 12.500V21M17 12.500V21M7 12.500L11 7M13 12.500L17 7"), title: "You cannot hit it now" },
  // One that becomes two.
  splits: { svg: line("M12 21v-8L5 6M12 13l7-7M5 11V5h6M19 11V5h-6"), title: "How many it becomes" },
  // At most so many, where `steps` is exactly so many.
  atmost: { svg: line("M18 4L6 10.500l12 6M6 21h12"), title: "At most" },
  wagon: { svg: line("M2 7h17v9H2ZM19 13h3M6.500 16.500a2 2 0 1 0 .01 0M14.500 16.500a2 2 0 1 0 .01 0"), title: "Carriages" },
  lane: { svg: line("M8 3L3 21M16 3l5 18M12 3v3.500M12 10v4M12 17.500V21"), title: "In the lane" },
  knocks: { svg: line("M4 12h16l-2 9H6ZM12 9V2.500M8.500 6L12 2.500 15.500 6"), title: "Still to knock out" },
  flat: { svg: line("M12 2v10M8 8l4 4 4-4M3 17h18M3 21h18"), title: "The parcels are gone" },
  pours: { svg: line("M4 9h16M6 13l-2 5M12 13l-2 7M18 13l-2 5M5 9a4 4 0 0 1 4-5 5 5 0 0 1 9 2"), title: "You get them all back" },
  // What his cards have set going (kept.tsx).
  sitsout: { svg: line("M5 4v16M5 14h12v6M17 14V9H8") + fill("M3 3h4v4H3Z"), title: "You have ended your turn" },
  shift: { svg: line("M4 9a8.500 8.500 0 1 1-.5 6M4 3v6h6") + line("M12 9v6M9 12h6"), title: "One more turn" },
  alarm: { svg: line("M12 6a7.500 7.500 0 1 0 .01 0ZM12 9.500V14l3 2M4 6l3-3M20 6l-3-3"), title: "A scheduled task" },
  clicks: { svg: line("M4 10a8 8 0 0 1 16 0v4a8 8 0 0 1-16 0ZM12 2V5M8 11h8v4H8Z"), title: "Click Counter" },
  pushes: { svg: line("M3 12h11M10 7l5 5-5 5M19 4v16"), title: "The next hit" },
  grown: { svg: line("M4 20L18 6M18 6h-6M18 6v6M4 10V4h6"), title: "Your attacks deal more" },
  taught: { svg: line("M12 6L2 10l10 4 10-4zM6 12v5c3 3 9 3 12 0v-5"), title: "Your subagents deal more" },
  lightson: { svg: fill("M12 2a7 7 0 0 1 4 12.700V17H8v-2.300A7 7 0 0 1 12 2Z") + line("M9 20h6"), title: "Block stays" },
  fine: { svg: line("M10 3a7 7 0 1 0 .01 0ZM15 15l6 6M7 8.500h6M7 11.500h4"), title: "The fine print" },
  reads: { svg: line("M5 3h14v18l-3.500-2-3.500 2-3.500-2L5 21ZM8.500 8h7M8.500 12h5"), title: "Puts cards on his list" },
  takes: { svg: line("M4 10h16l-2 11H6ZM4 10c2-3 14-3 16 0M12 2v5M9.500 5L12 7.500 14.500 5"), title: "Takes a card" },
  links: { svg: line("M9.500 14.500L14.500 9.500M10.500 6.500L13 4a4.950 4.950 0 0 1 7 7l-2.500 2.500M13.500 17.500L11 20a4.950 4.950 0 0 1-7-7l2.500-2.500"), title: "More links" },
  act: { svg: `<circle cx="12" cy="12" r="3" fill="currentColor"/>${line("M12 3v3M12 18v3M3 12h3M18 12h3")}`, title: "Acts" },
};

// A plate tells its marks apart by their glyphs, so the steps of each turn have one of their own (content/green.ts `stairs`).
const STEPS: GlyphSet = Object.fromEntries([1, 2, 3].map((i) => [`steps${i}`, { ...DRAWN["steps"]!, title: "Steps after that" }]));

/** The glyphs, each status's under the name the game gives it. */
export const glyphs: GlyphSet = { ...DRAWN, ...STEPS, ...Object.fromEntries((game.statuses ?? []).flatMap((d) => (DRAWN[d.id] === undefined ? [] : [[d.id, { ...DRAWN[d.id]!, title: d.name }]]))) };

/** The glyph of a mark a foe carries, by the trait's id. What a boss carries is drawn on the boss (carried.tsx). */
const MARK: Readonly<Record<string, string>> = { tap: "tap", up: "rises", time: "time", post: "letters", catch: "fine", wants: "wants", cord_nothing: "cord", cord_pulled: "cord", cord_next: "cordnext", cord_you: "cordyou", cord_limit: "eats", banner_back: "bannerback", gift: "letters", bin: "junk", locked: "time", byturns: "act", inside: "arrive", upright: "rises", steps0: "steps", steps1: "steps1", steps2: "steps2", steps3: "steps3", carriages: "wagon", zone: "time", glass: "open", above: "above", string: "eats", ants: "ant", root: "root", behind: "behind", clear: "open",
  due: "time", copies: "copies", warming: "time", printing: "copies", bar: "atmost", opens: "time", ajar: "open", down: "time", weak: "open", quiet: "says", sleeve: "barred", nobody: "eats", rings: "arrive", floor: "steps", sooner: "time", flap: "flap", lane: "atmost", waiting: "time", line: "lane", vote: "eats", outsoon: "time", knocks: "knocks", remembers: "remembers" };
export const markOf = (t: { readonly id: string; readonly n?: number }): { readonly glyph: string; readonly n: number | null } | null => (t.id in MARK ? { glyph: MARK[t.id]!, n: t.n ?? null } : null);


/** The glyph of a word of a module's: its own, else its module's, else the plain mark. */
export const wordGlyph = (word: string, module: string): string => (word in WORD ? WORD[word]! : word in glyphs ? word : word.startsWith("warms") ? "warms" : module in glyphs ? module : "act");
