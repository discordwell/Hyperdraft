
import type { GlyphSet } from "../../../packages/shell/src/game.ts";
import { road } from "../content/road.ts";
import { MARKS } from "./road/skin/marks.ts";

const fill = (d: string): string => `<path d="${d}" fill="currentColor"/>`;
const line = (d: string): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;

const LANTERN = "M9 5a3 3 0 0 1 6 0M7 7h10M8 7l-1.5 11h11L16 7M6 21h12";

/** The kinds of stop, each by its sign on the chart, which is drawn on a ground of 64. */
const stops: GlyphSet = Object.fromEntries(Object.entries(road.kinds).map(([kind, k]) => [`stop-${kind}`, { svg: `<g transform="scale(0.375)">${MARKS[kind]!}</g>`, title: k.word }]));
export const STOP_GLYPHS: Readonly<Record<string, string>> = Object.fromEntries(Object.keys(road.kinds).map((kind) => [kind, `stop-${kind}`]));

export const glyphs: GlyphSet = {
  ...stops,
  lantern: { svg: line(LANTERN) + fill("M12 9.5c.6 2 2.6 2.9 2.6 5a2.6 2.6 0 0 1-5.2 0c0-1.7 1.7-2.5 2.6-5Z"), title: "Lantern lit" },
  "lantern-out": { svg: line(LANTERN), title: "Lantern out" },
  health: { svg: fill("M12 21C5 15 2 11 2 7.5A5 5 0 0 1 12 6a5 5 0 0 1 10 1.5C22 11 19 15 12 21Z"), title: "Health" },
  gold: { svg: line("M12 2.8a9.2 9.2 0 1 0 0.01 0Z") + [[8.8, 8.8], [15.2, 8.8], [8.8, 15.2], [15.2, 15.2]].map(([x, y]) => fill(`M${x! - 1.7} ${y}a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0-3.4 0Z`)).join(""), title: "Buttons" },
  deck: { svg: line("M6 4h11v16H6zM9 2h11v16"), title: "Deck" },
  // A candle: energy is so many small flames by the hand (afloat.tsx), and a card costs as many. Flame has a flame alone.
  energy: { svg: fill("M12 1.500c.6 2.600 3.600 3.800 3.600 6.900a3.600 3.600 0 0 1-7.200 0C8.400 5.300 11.400 4.100 12 1.500ZM9.300 13.500h5.400V19H9.300Z") + line("M4.500 18.500c1 2.500 14 2.500 15 0"), title: "Energy" },
  draw: { svg: line("M5 5h10v14H5zM19 9v10M17 17l2 2 2-2"), title: "Draw pile" },
  discard: { svg: line("M9 5h10v14H9zM5 9v10M3 11l2-2 2 2"), title: "Discard pile" },
  exhausted: { svg: line("M6 3h12v11H6zM4 20h16M9 17l-1 1M14 17l1 1M9 6l6 5M9 11l6-5"), title: "Burned" },
  habit: { svg: line("M4 12a8 8 0 0 1 14-5l1 2m-5-1 5 1 1-5M20 12a8 8 0 0 1-14 5l-1-2m5 1-5-1-1 5") + fill("M12 8l3 4-3 4-3-4Z"), title: "Power" },
  later: { svg: line("M4 5h11v14H4zM10 12h11m-3-3 3 3-3 3"), title: "Next turn" },
  hesitate: { svg: line("M12 3a9 9 0 1 1 0 18 9 9 0 1 1 0-18M9.5 8v8m5-8v8"), title: "Hesitate" },
  hit: { svg: line("M4 20L18 6M13 4h7v7M7 13l4 4"), title: "Hit" },
  guard: { svg: fill("M12 2L21 5.5V12c0 5-4 9-9 10C7 21 3 17 3 12V5.5Z"), title: "Block" },
  // Three tongues and a dark heart: as one tongue it was read as a drop of water (two strangers, 2026-12-23).
  grit: { svg: `<path fill-rule="evenodd" d="M12.500 1c.6 3.400 3.400 5 4.700 7.400.7-.8 1-1.600 1-2.700C20.500 8.300 21.500 11 21.500 13.800A9.500 9.300 0 0 1 2.500 13.800C2.500 10.700 4 8.400 6 6.200c.1 1.700.6 2.900 1.700 3.700C8 6.300 9.700 3.200 12.500 1ZM12 20.300a3.700 3.600 0 0 0 3.700-3.700c0-2.300-2-3.300-3.400-5.700-1.600 1.900-4 3.300-4 5.700A3.700 3.600 0 0 0 12 20.300Z" fill="currentColor"/>`, title: "Flame" },
  exposed: { svg: line("M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 9v3l2 2"), title: "Exposed" },
  shaken: { svg: line("M4 8c3-3 5 3 8 0s5 3 8 0M4 16c3-3 5 3 8 0s5 3 8 0"), title: "Shaken" },
  bleeding: { svg: fill("M12 2C8 8 6 11 6 14.5A6 6 0 0 0 18 14.5C18 11 16 8 12 2Z"), title: "Bleeding" },
  arrive: { svg: line("M3 12h13M11 6l6 6-6 6M21 4v16"), title: "Arrives" },
  flee: { svg: line("M21 12H8M13 6l-6 6 6 6M3 4v16"), title: "Flees" },
  // A card gone black: as a dustbin beside "Soot" it read as "takes your Soot away" (a stranger, 2026-12-23).
  junk: { svg: line("M5 3h14v18H5z") + fill("M12.200 6.500c1.900 0 3.200 1.300 3.300 2.900 1.500.7 1.800 2.600.8 3.700.3 1.700-1 3-2.600 2.800-.9 1.300-2.900 1.300-3.800.1-1.700.1-2.800-1.300-2.400-2.800-1-1.200-.6-3 .8-3.600.2-1.800 1.900-3.100 3.900-3.100Z"), title: "Junk" },
  // For the plates that stand where a sentence stood (token.tsx).
  foe: { svg: fill("M3.500 2.500c1 3 2.300 4.600 4.300 5.500a8 8 0 0 1 8.400 0c2-.9 3.300-2.500 4.300-5.500.9 4.200.2 7.300-1.700 9.300.2 4.900-2.700 9.700-6.800 9.700s-7-4.800-6.800-9.700C3.300 9.800 2.600 6.700 3.500 2.500ZM7.600 12.600c.1 1.800 1.200 2.900 3.100 2.900-.2-1.700-1.300-2.700-3.100-2.900ZM16.400 12.600c-1.800.2-2.900 1.200-3.100 2.900 1.900 0 3-1.100 3.100-2.900Z").replace("/>", ' fill-rule="evenodd"/>'), title: "Foes" },
  fights: { svg: line("M3.500 3.500L16.500 16.500M20.500 3.500L7.500 16.500M18.800 13.200l-4.600 4.600M5.200 13.200l4.600 4.600M17 17l3.500 3.500M7 17l-3.500 3.500"), title: "Next fight" },
  beacon: { svg: line("M9.500 10L8 21h8l-1.500-11M8.500 10h7M10 10V6h4v4M9.500 6L12 3l2.500 3M8.700 15.500h6.600M2 5l4 1.500M22 5l-4 1.500"), title: "At the beacon" },
  win: { svg: line("M7.500 3.500h9V10a4.500 4.500 0 0 1-9 0ZM7.500 5.500H4c0 3.200 1.200 5 3.700 5.400M16.500 5.500H20c0 3.200-1.200 5-3.700 5.400M12 14.500V18M8.500 20.500h7"), title: "A win" },
  book: { svg: line("M12 6.5C9.5 4.700 6 4.300 3 5v13.500c3-.7 6.500-.3 9 1.500 2.500-1.800 6-2.200 9-1.500V5c-3-.7-6.500-.3-9 1.500ZM12 6.500V20"), title: "Its page" },
  turn: { svg: line("M6.500 3h11M6.500 21h11M8 3c0 5 2.500 6.500 4 9-1.500 2.500-4 4-4 9M16 3c0 5-2.500 6.500-4 9 1.500 2.500 4 4 4 9") + fill("M12 15.500c-1.300 1.300-2.300 2.500-2.600 4.300h5.200c-.3-1.800-1.300-3-2.600-4.300Z"), title: "The turn's end" },
  twice: { svg: line("M4 7h10v13H4zM8.500 4H18v13"), title: "Happens twice" },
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
  // The card played last: an attack, or none.
  "last-attack": { svg: line("M4 2h16v20H4zM8 16.500L15 7M11.500 6.500H15.500V10.500M9 12.500l3 2.200"), title: "After an attack" },
  "last-other": { svg: line("M4 2h16v20H4zM8.500 8.500l7 7M15.500 8.500l-7 7"), title: "After no attack" },
  "goes-under": { svg: line("M12 2.500v11.500M7 9.500l5 5 5-5M3 20c2-2 4-2 6 0s4 2 6 0 4-2 6 0"), title: "Falls first" },
  act: { svg: `<circle cx="12" cy="12" r="3" fill="currentColor"/>${line("M12 3v3M12 18v3M3 12h3M18 12h3")}`, title: "Acts" },
  // A foe's own rule, on its plate (mechanics/foes.ts): each named by the rule.
  "foe-guard": { svg: line("M12 3L19 6v6c0 4-3 7-7 9-4-2-7-5-7-9V6ZM7.5 12h8M12.5 9l3 3-3 3"), title: "Guard" },
  "foe-crust": { svg: line("M12 3l8 4.5v9L12 21l-8-4.5v-9ZM12 8l3.5 2v4L12 16l-3.5-2v-4Z"), title: "Crust" },
  "foe-hide": { svg: line("M4 8a4 4 0 0 0 8 0a4 4 0 0 0 8 0M4 8V4h16v4M8 14a4 4 0 0 0 8 0M4 12v2a4 4 0 0 0 4 4M20 12v2a4 4 0 0 1-4 4"), title: "Hide" },
  // A card with a shell on it: so many of them till it opens.
  "foe-shut": { svg: line("M4.500 2h15v20h-15Z") + fill("M10.400 17.500L7 11.200C6.800 8.200 8.200 6.700 9.600 6.300L11.200 16.600ZM12 16.500L10.800 6C11.600 5.700 12.400 5.700 13.200 6ZM13.600 17.500L17 11.200C17.200 8.200 15.800 6.700 14.400 6.300L12.800 16.600ZM9.800 18h4.400v1.500H9.800Z"), title: "Shut" },
  // A blow that grows, and one struck out: as rays and as arrows they said nothing ("A sun with 0 ... arrows with 22", a stranger, 2026-12-23).
  "foe-swells": { svg: line("M2 20.500L12 10.500M6.500 8.500H14V16M4 14l4.500 4.500M19 20V4.500M15.500 8L19 4.500 22.500 8"), title: "Swells" },
  "foe-echoes": { svg: line("M8 12H2M5 8.5L1.5 12L5 15.5M11 8.5a5 5 0 0 1 0 7M14.5 5.5a9.5 9.5 0 0 1 0 13M18.5 3a14 14 0 0 1 0 18"), title: "Echoes" },
  "foe-spines": { svg: fill("M12 1l2 7 5-4-3 6 7 2-7 2 3 6-5-4-2 7-2-7-5 4 3-6-7-2 7-2-3-6 5 4Z"), title: "Spines" },
  "foe-heavy": { svg: line("M12 3a2 2 0 1 0 .01 0M12 7v13M8 10h8M5 14c0 4 3 6 7 6s7-2 7-6"), title: "Heavy" },
  // A blade broken off: struck through, it was the crossed blades of a fight (the film's judge, 2026-12-23).
  "foe-flinches": { svg: line("M3.500 20.500L11 13M5 13l6 6M14 13.500l-3-.500.200-3M17 10l4-4V3h-3l-4 4"), title: "Flinches" },
  "foe-counts": { svg: line("M8 3h8l4 18H4ZM12 17L17 6M7 14h10"), title: "Counts" },
  "foe-thief": { svg: line("M19 3h-5v10a5 5 0 0 1-10 0v-2M4 11l-2 3M4 11l3 2"), title: "Thief" },
  "foe-drinks": { svg: line("M5 10h14l-2 11H7ZM3 10h18") + fill("M12 1c.5 2 2.5 2.6 2.5 4.4a2.5 2.5 0 0 1-5 0C9.5 4 11 3 12 1Z"), title: "Drinks light" },
  "foe-fears": { svg: line("M2 10c3 4 6 6 10 6s7-2 10-6M6 14l-2 3M12 16v4M18 14l2 3"), title: "Fears light" },
  "foe-tolls": { svg: line("M6 17V11a6 6 0 0 1 12 0v6l2 2H4ZM10 22h4M12 5V2"), title: "Tolls" },
  "foe-twin": { svg: line("M8.5 6.5a5.5 5.5 0 1 0 .01 0ZM15.5 6.5a5.5 5.5 0 1 0 .01 0Z"), title: "Twin" },
  "foe-arms": { svg: line("M2 20c3-2 5-2 8 0s6 2 12-.5M6.5 18C5 9 9 3 13 3c4 0 5 3 2.5 5.5M13 9.5h5.5v6H13Z") + fill("M15.7 10.9a1.6 1.6 0 1 0 .01 0Z"), title: "Arms up" },
  "foe-splits": { svg: line("M10 4L5 8v8l5 4V15l-2-3 2-3ZM14 4l5 4v8l-5 4V15l2-3-2-3Z"), title: "Splits" },
  "foe-rights": { svg: line("M5 14a7 7 0 0 0 14 0ZM12 14V8M20 9a8.5 8.5 0 0 0-14-3.5M6 2v4h4") + fill("M12 3.5a2 2 0 1 0 .01 0Z"), title: "Rights itself" },
  "foe-falls": { svg: line("M12 2C9 6 8 8 8 9.5a4 4 0 0 0 8 0C16 8 15 6 12 2ZM5 15c-1.5 2-2 3-2 4a2 2 0 0 0 4 0c0-1-.5-2-2-4ZM19 15c-1.5 2-2 3-2 4a2 2 0 0 0 4 0c0-1-.5-2-2-4Z"), title: "Falls apart" },
  "foe-joins": { svg: line("M6 4c-2 3-3 4-3 5.5a3 3 0 0 0 6 0C9 8 8 7 6 4ZM18 4c-2 3-3 4-3 5.5a3 3 0 0 0 6 0C21 8 20 7 18 4ZM12 22a4 4 0 0 0 4-4c0-2-1.5-3.500-4-7-2.500 3.500-4 5-4 7a4 4 0 0 0 4 4Z"), title: "Joins" },
  "foe-shoal": { svg: line("M3 7c3-3 6-3 8 0-2 3-5 3-8 0ZM11 7l3-2v4ZM9 17c3-3 6-3 8 0-2 3-5 3-8 0ZM17 17l3-2v4Z"), title: "Shoal" },
  "foe-cornered": { svg: line("M4 20L13 4M11 20L20 4M3 9l4 2M17 13l4 2"), title: "Cornered" },
  "foe-asleep": { svg: line("M4 4h8l-8 9h8M14 12h6l-6 7h6"), title: "Asleep" },
  "foe-baits": { svg: line("M5 20.5C4.5 9 9 3.5 14.5 3.5c2.6 0 4 1.6 4 4.5M3 20.5h4.5") + fill("M18.5 8.8a3.1 3.1 0 1 1 0 6.2 3.1 3.1 0 0 1 0-6.2Z"), title: "Bait" },
  "foe-mends": { svg: line("M12 20C6 15 3 12 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5c0 3.5-3 6.5-9 11.5ZM12 10v5M9.5 12.5h5"), title: "Mends" },
  "foe-last": { svg: line("M4 21h16M8 21v-5l5-1 1-5M13 15l4 2v4M14 10L9 7M14 10l6-7M17 2.500l3 .500-.500 3") + fill("M11.500 3.500a2.200 2.200 0 1 0 .01 0Z"), title: "Last stand" },
  "foe-down": { svg: line("M3 21h18M5 21l3-5 5 1 4-3M13 17l2 4M4 6l4 4M8 6l-4 4") + fill("M18.500 10.200a2.200 2.200 0 1 0 .01 0Z"), title: "Down" },
  "foe-rings": { svg: line("M8 16V11a4 4 0 0 1 8 0v5l1.500 2h-11ZM10.500 21h3M12 7V5M4.500 7a7 7 0 0 0 0 8M2 5a11 11 0 0 0 0 12M19.500 7a7 7 0 0 1 0 8M22 5a11 11 0 0 1 0 12"), title: "Rings" },
  "foe-eats": { svg: line("M2 11c3 12 17 12 20 0M2 11l4 2M22 11l-4 2M9 18l1-3M15 18l-1-3") + fill("M12 1c.8 3 4 4.5 4 8a4 4 0 0 1-8 0c0-2 1-2.8 1.6-4 .6 1 .9 1.4 1.4 1.6C10.8 4.8 11.2 3 12 1Z"), title: "Eats Flame" },
  "foe-dims": { svg: line("M12 2c1 4 5.5 6 5.5 11a5.5 5.5 0 0 1-11 0c0-3 1.5-4 2.5-6 .8 1.3 1.5 1.8 2 2C11.5 6.5 11.5 4 12 2ZM3 3l18 18"), title: "Puts out Flame" },
  "foe-mourns": { svg: line("M4 21c0-11 3-17 8-17s8 6 8 17M8 12c1 1.5 2 1.5 3 0M13 12c1 1.5 2 1.5 3 0") + fill("M9.5 15c-1 1.6-1.5 2.3-1.5 3a1.5 1.5 0 0 0 3 0c0-.7-.5-1.4-1.5-3Z"), title: "Mourns" },
  "foe-leads": { svg: line("M4 20h16M4 16L3 6l5 4 4-7 4 7 5-4-1 10Z"), title: "Leads" },
  "foe-answers": { svg: line("M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"), title: "Answers" },
  "foe-dial": { svg: line("M12 3a9 9 0 1 0 .01 0Z") + fill("M15.5 5.5l-1.3 8.2-5.7 4.8 1.3-8.2Z"), title: "Turns" },
  "foe-calls": { svg: line("M9 18V6.500l9-2.500v11.500M9 10l9-2.500") + fill("M6.500 15.600a2.600 2.200 0 1 0 .01 0ZM15.500 13.100a2.600 2.200 0 1 0 .01 0Z"), title: "Sings" },
  "foe-hushed": { svg: line("M9 18V6.500l9-2.500v11.500M9 10l9-2.500M3 3l18 18") + fill("M6.500 15.600a2.600 2.200 0 1 0 .01 0ZM15.500 13.100a2.600 2.200 0 1 0 .01 0Z"), title: "Silent" },
  "foe-withdraws": { svg: line("M7 16.500a7 7 0 0 1 14 0ZM7 15c-2.500 0-4.500-1.200-4.500-3.600a2.100 2.100 0 0 1 4.200 0c0 .8.300 1.300 1.100 1.600M10 16.500v3M18 16.500v3M12.500 10.200l-1 6.300M15.800 10.200l1 6.300"), title: "Head out" },
  "foe-drawn": { svg: line("M3 18a9 9 0 0 1 18 0ZM9.800 9.400L8.500 18M14.200 9.400L15.500 18M4.500 13.500h15M3 21h18"), title: "Drawn in" },
  "foe-nails": { svg: line("M3 13.500L20 10.500v5.500L3 19ZM7 5.500h6M10 5.500V11") + fill("M6 15.200a1.200 1.200 0 1 0 .01 0ZM17 13.200a1.200 1.200 0 1 0 .01 0Z"), title: "Boards up" },
  "foe-planks": { svg: line("M5 7l14 8M8 3.500l13.500 7.700M3 21c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 5.500V15M3 15l3-3M3 15L.5 12"), title: "Planks" },
  "foe-learns": { svg: line("M3 20h10a8 8 0 1 0-8-8c0 3 2 5 4.500 5s4.500-2 4.500-4.500S12 9 10.500 9M13 20c-1-1-1.500-2-1.500-3.500M20.500 14c-2 .5-4 0-6-1.500M17 5c-1 1-2 2.500-3 5.500"), title: "Remembers" },
  "foe-fog": { svg: line("M3 6.500c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 18h9M15.500 18H21M6 21.500h12") + fill("M8.500 10.800a1.800 1.800 0 1 0 .01 0ZM15.500 10.800a1.800 1.800 0 1 0 .01 0Z"), title: "Fog" },
  "foe-locks": { svg: line("M5 11h14v10H5ZM8 11V7.5a4 4 0 0 1 8 0V11M12 17v2") + fill("M12 13.6a1.7 1.7 0 1 0 .01 0Z"), title: "Locks" },
  "foe-swallows": { svg: line("M2 13c2.500-5 6-7 10-7s7.500 2 10 7c-2 5.500-5.500 8-10 8s-8-2.500-10-8ZM2 13c6-1.500 14-1.500 20 0M12 1v8M9 6.500L12 9.500l3-3"), title: "Swallows" },
  "foe-belly": { svg: line("M3 13c0-5 4-8.500 9-8.500s9 3.500 9 8.500-4 8.500-9 8.500-9-3.500-9-8.500Z") + fill("M10.600 8.500l5.600 1.500-1.900 7.200-5.600-1.500Z"), title: "In its belly" },
  "foe-caged": { svg: line("M12 19C7.500 15.500 5.500 13 5.500 10A3.300 3.300 0 0 1 12 8.800 3.300 3.300 0 0 1 18.500 10c0 3-2 5.500-6.500 9ZM2 2c2.500 6 2.500 14 0 20M22 2c-2.500 6-2.500 14 0 20M12 2v4M12 19.500V22"), title: "Caged" },
  // A candle marked for the hours, its flame on it, and the wax that has run off it.
  "foe-pulls": { svg: line("M1.500 21.800c1.800-1.700 3.400-1.700 5.200 0s3.500 1.700 5.300 0 3.400-1.700 5.200 0 3.500 1.700 5.300 0M4 18.500v-6.500M1.800 14l2.200-2.300L6.200 14M20 18.500v-6.500M17.800 14l2.200-2.300L22.200 14M12 15.200a6.400 6.400 0 1 1 0-12.800 6.400 6.400 0 0 1 0 12.800ZM10 6.700h.100M14 9.200h.100M10.600 11.300h.100"), title: "Spring tide" },
  "foe-buries": { svg: line("M1.500 21.500h21M3.500 21.500c1.500-4.500 4.500-6 8.500-6s7 1.500 8.500 6M9 15.600L7.500 5.500L15 4.200L16.600 15.800M18.500 1.500v7M16.200 8.500h4.600v3.500c0 1.500-1 2.300-2.300 2.700c-1.300-.400-2.300-1.200-2.300-2.700ZM16.500 1.500h4"), title: "Buries" },
  "foe-burns": { svg: line("M8 21.500V11.500h8v10M3 21.500h18M8 15.200h3.200M8 18.400h3.200M18.800 21c0-1.900-1.200-2-1.200-4.500") + fill("M12 .800c.700 2.700 3.500 4 3.500 6.500a3.500 3.300 0 0 1-7 0C8.500 4.800 11.300 3.500 12 .800Z"), title: "Burns down" },
  "foe-returns": { svg: line("M3 19c2-2 4-2 6 0s4 2 6 0 4-2 6 0M12 15V3M7.5 7.5L12 3l4.5 4.5"), title: "Comes back" },
  "foe-next": { svg: line("M9 21c0-5 2-8 5.5-8s5.5 3 5.5 8M14.5 10a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4M3 21c0-3.5 1-5.5 3-6.6M8 12a2.3 2.3 0 1 1 1-4.4"), title: "More to come" },
  "foe-tide": { svg: line("M5.500 21V14.500c-1.500-1-2-2.500-2-4 0-1.500.5-2.500 1.500-3l-2.500-.500L5 3l3 1 2.500 3.500h6c2.500 0 4 1.500 4 4V21M9 21v-6h7.500v6M8 4l1-2.500M20.500 10c1.500 1 2 2.500 2 4.500"), title: "On four legs" },
  "foe-wave": { svg: line("M1.500 21C5 20 6.500 16 7.500 12.500 9 7 12.500 3 17 3c3 0 5 2 5 4.500 0 2-1.500 3.500-3.200 3.500-1.500 0-2.600-1-2.600-2.300M7.500 12.500C10 11 12.500 12.500 13 15c.6 3 3 5.500 9.500 6M1.500 21h21"), title: "All wave" },
  "foe-hatches": { svg: line("M12 2.500C8 2.500 5 9 5 14a7 7 0 0 0 14 0C19 9 16 2.500 12 2.500ZM5.200 12.500L8 15l2.500-3 3 3 2.500-3 2.800 2.500"), title: "Hatches" },
  "foe-wing": { svg: line("M3 5c1 8 5 12 11 13.500M3 5c5 0 9 1.500 12 4l6.500 7M3 5c0 3 .5 5 1.500 7l3.500.500M6.500 15l4 .5M10.500 18l3.500.500 7.500-2.500"), title: "Takes wing" },
  "foe-aloft": { svg: line("M1.500 7.500C5 4.500 8.500 5 12 9.500 15.500 5 19 4.500 22.500 7.500M7 20h10M9.500 22.500h5") + fill("M12 8.200c1.500 0 2.200 1.500 2.200 3 0 1.800-1 3.200-2.200 4.300-1.200-1.100-2.200-2.500-2.200-4.300 0-1.500.7-3 2.200-3Z"), title: "In the air" },
  "foe-rising": { svg: line("M12 21V9M7 14l5-5 5 5M4 4h16"), title: "Rising" },
  "foe-new": { svg: line("M12 3.5a8.5 8.5 0 1 0 0.01 0ZM12 7.5V12l3 2.5"), title: "Just in" },
};
