// Only Skating's glyphs (packages/shell/src/game.ts `GlyphSet`; T7 r1, the look unit, 2026-12-14): every name of
// shape.tsx `GLYPHS` and every party's face (`PARTY_FACES`), each an SVG body in a 24-unit box drawn in the current
// colour, in the packet's line (docs/yard/only-skating/style/packet-hot-rose.md section 4): heavy, round-ended, a cut-out
// shape more than a diagram. A title is the word a person would say for it, a tooltip's and label mode's.
//
// A chip has one ink, and whose it is shows in its glyph (packet section 4): the dark gods' (a debt, each gift, Dues)
// carry a crack edged in ultraviolet; Scuff's own (her health, Energy) carry her rose. Every other glyph is the current
// colour alone, so it reads on paper and on the key ink alike. Inks come from the skin (the colour lint).
//
// Beside `GLYPHS`, three names the shell draws by default (`unread`, an intent hidden; `left` and `waits`, the map's marks)
// and the names the look's symbols stand for (`grab`, `rattled`, `slowed`; packet-vigil.md section 14).

import type { GlyphSet } from "../../../packages/shell/src/game.ts";
import { gods, parties } from "../bible/story.ts";
import type { GlyphName, PartyId } from "./shape.tsx";
import { partyGlyph } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";

type G = { readonly svg: string; readonly title: string };

const fill = (d: string): string => `<path d="${d}" fill="currentColor"/>`;
const pen = (d: string, w = 2.2): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ring = (cx: number, cy: number, r: number, w = 2.2): string => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;
const dot = (cx: number, cy: number, r: number): string => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor"/>`;
/** A shape cut out in an ink of its own, its line the current colour. */
const inked = (d: string, ink: string, w = 1.8): string => `<path d="${d}" fill="${ink}" stroke="currentColor" stroke-width="${w}" stroke-linejoin="round"/>`;
/** The dark gods' crack: the current colour's line with ultraviolet at its edges (packet section 1). */
const crack = (d: string, w = 1.6): string => `<path d="${d}" fill="none" stroke="${PALETTE.uv}" stroke-width="${w + 2.6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** A strike's three short marks at a glyph's top right corner: what a hit wears beside its party's picture. */
const STRIKE = pen("M17 6.5l3-3M19 9.5l4-1M15 4.5l.5-3.5", 1.8);

/** Each kind's symbol as one path (LN617: one symbol a kind everywhere), so its god's mark is the same symbol cut as the gods' crack. */
const KIND_D = {
  spin: "M19 12a7 7 0 1 1-2.6-5.4",
  grind: "M2 15.5h20M5.5 15.5v5M18.5 15.5v5",
  hands: "M11 15V7.5a1.6 1.6 0 0 1 3.2 0V12",
  flip: "M5 7.5a8 5 0 0 1 14 0",
} as const;

/** A god's name as a title, the story's (bible `gods`): "the Carver" said as "The Carver". */
const godTitle = (k: keyof typeof gods): string => `${gods[k].name.charAt(0).toUpperCase()}${gods[k].name.slice(1)}`;

/** A skateboard deck seen side-on, its two wheels under it. */
const board = (y = 14, x0 = 4, x1 = 20): string => pen(`M${x0} ${y - 1.5}q1 1.5 3 1.5h10q2 0 3 -1.5`) + dot(x0 + 4, y + 2.6, 1.8) + dot(x1 - 4, y + 2.6, 1.8);

const SHAPE: { readonly [K in GlyphName]: G } = {
  // ---- the run bar, the piles and the shell's parts ----
  health: { svg: inked("M12 20.5C5.5 15 2.5 11.2 2.5 7.8A4.7 4.7 0 0 1 12 6.3a4.7 4.7 0 0 1 9.5 1.5c0 3.4-3 7.2-9.5 12.7Z", PALETTE.rose), title: "Health" },
  gold: { svg: ring(12, 12, 8.6) + ring(12, 12, 5, 1.6) + pen("M12 9.5v5", 1.8), title: "Coin" },
  deck: { svg: pen("M8 3.5h10.5v14H8z") + pen("M5.5 6.5H8M5.5 6.5v14H16v-3"), title: "Deck" },
  map: { svg: pen("M3 5.5l9 1.5l9-1.5v13l-9 1.5l-9-1.5z") + pen("M12 7v13", 1.6) + `<path d="M5.5 14.5q2-3 4-1" fill="none" stroke="${PALETTE.rose}" stroke-width="2" stroke-linecap="round"/>`, title: "Map" },
  energy: { svg: ring(12, 12, 9.2, 2.4) + `<circle cx="12" cy="12" r="4.6" fill="${PALETTE.rose}" stroke="currentColor" stroke-width="1.8"/>` + dot(12, 12, 1.6), title: "Energy" },
  draw: { svg: pen("M5 4h9.5v13H5z") + pen("M19 8v11M16.5 16.5L19 19l2.5-2.5"), title: "Draw pile" },
  discard: { svg: pen("M9.5 4H19v13H9.5z") + pen("M5 8v11M2.5 10.5L5 8l2.5 2.5"), title: "Discard pile" },
  relic: { svg: pen("M3 9.5h18l-3 4H6z") + pen("M10 9.5V6h4v3.5") + ring(6.5, 17, 2.6, 2) + ring(17.5, 17, 2.6, 2), title: "Board part" },
  guard: { svg: inked("M12 2.5l8.5 3V12c0 4.8-3.8 8.5-8.5 9.5C7.3 20.5 3.5 16.8 3.5 12V5.5Z", PALETTE.cyan), title: "Block" },
  hit: { svg: fill("M12 1.5l2.2 6 5.6-2.8-2.4 5.8 5.6 2.5-6 1.8 2.2 6-5.3-3.2L12 22.5l-1.9-5.4-5.3 3.2 2.2-6-6-1.8 5.6-2.5-2.4-5.8 5.6 2.8Z"), title: "Hit" },
  arrive: { svg: pen("M3 12h12M10 6.5l5.5 5.5-5.5 5.5M20.5 4v16"), title: "Comes in" },
  flee: { svg: pen("M21 12H9M14 6.5L8.5 12l5.5 5.5M3.5 4v16"), title: "Leaves" },
  junk: { svg: inked("M5 16.5c-1.5-4 1-9 6-10.5c4.5-1.3 8.5 1.5 8.5 6c0 4.5-3.5 7.5-8 7.5c-3 0-5.5-1-6.5-3Z", "none", 2.2) + pen("M9 11.5l3 1.5M13.5 9l1 3", 1.4), title: "Junk" },
  act: { svg: dot(12, 12, 3.2) + pen("M12 3v3.5M12 17.5V21M3 12h3.5M17.5 12H21"), title: "Acts" },
  upgrade: { svg: pen("M14.5 4.5a4.5 4.5 0 0 0-4.2 6.1L4 16.9V20h3.1l6.3-6.3a4.5 4.5 0 0 0 6.1-4.2l-2.7 2.7-2.8-.6-.6-2.8Z"), title: "Fix a card" },
  rest: { svg: pen("M3 17.5h15.5a2.5 2.5 0 0 0 0-5H8.5a3 3 0 0 0-3 3") + ring(6, 10.5, 2.6, 2) + pen("M15 4h4l-4 4h4", 1.8), title: "Rest" },
  prize: { svg: pen("M4 10h16v10H4zM3 6.5h18V10H3zM12 6.5V20") + pen("M12 6.5c-2-4-6-3-5 0M12 6.5c2-4 6-3 5 0", 1.8), title: "Prize" },
  last: { svg: pen("M5 21V3.5M5 4h12l-3 4 3 4H5"), title: "Last fight" },
  unknown: { svg: pen("M8.5 9a3.5 3.5 0 1 1 5.2 3c-1 .6-1.7 1.3-1.7 2.6M12 18.5v.5", 2.6), title: "Unknown" },
  elite: { svg: ring(12, 12, 10, 1.8) + ring(12, 12, 7, 1.8) + fill("M12 7.5l1.3 3.2 3.2-1-1.8 2.8 2.8 1.8-3.3.4.2 3.3-2.4-2.3-2.4 2.3.2-3.3-3.3-.4 2.8-1.8-1.8-2.8 3.2 1Z"), title: "Hard fight" },
  // ---- the line ----
  line: { svg: pen("M3 17c4-1 4-8 9-8s5 6 9 4", 2) + dot(3.5, 17, 2.3) + dot(12, 9, 2.3) + dot(20.5, 13, 2.3), title: "Line" },
  spin: { svg: pen(KIND_D.spin, 2.4) + fill("M14 3.5l6 1.2-2.6 5.4Z"), title: "Spin" },
  grind: { svg: board(9) + pen(KIND_D.grind, 2.4), title: "Grind" },
  hands: { svg: board(15) + pen(KIND_D.hands, 2.2) + pen("M8 5l-2-2M16 5l2-2", 1.4), title: "Hands" },
  flip: { svg: board(14) + pen(KIND_D.flip, 2) + fill("M19.5 4.5l.5 4.5-4-1.5Z"), title: "Flip" },
  plain: { svg: board(17) + pen("M12 3v7M9 7l3 3 3-3", 2), title: "Plain card" },
  // LN600: Grip is a count of its own beside the bar, a closed fist; no gods' light (it is no blessing).
  grip: { svg: pen("M6 11V8.5a1.5 1.5 0 0 1 3 0V10M9 9.5V7a1.5 1.5 0 0 1 3 0v2.5M12 9.5V7.5a1.5 1.5 0 0 1 3 0V10M15 10a1.5 1.5 0 0 1 3 0v3.5c0 4-2.6 7-6.6 7S5 17.6 5 14.2V12a1.5 1.5 0 0 1 3 0v1", 1.9), title: "Grip" },
  closing: { svg: pen("M3 5l9 14 9-14", 2.2) + pen("M7 5l5 7.5L17 5", 1.4) + dot(12, 19.5, 1.8), title: "Closing in" },
  held: { svg: pen("M3 4h18", 2.6) + pen("M12 4v4.5", 2) + fill("M12 10l1.4 3.4 3.4-1.2-1.8 3.1 3 2-3.6.3.4 3.4-2.8-2.2-2.8 2.2.4-3.4-3.6-.3 3-2-1.8-3.1 3.4 1.2Z"), title: "Hanging" },
  decay: { svg: pen("M3 7h18", 2.4) + dot(7, 12, 1.4) + dot(12, 14.5, 1.4) + dot(17, 12, 1.4) + dot(9.5, 18.5, 1.2) + dot(14.5, 20, 1.2), title: "Decay" },
  wipeout: { svg: pen("M5 7.5q1-1.5 3-1.5h8q2 0 3 1.5", 2) + dot(9, 3.6, 1.8) + dot(15, 3.6, 1.8) + fill("M12 11l1.4 3.4 3.4-1.2-1.8 3.1 3 2-3.6.3.4 3.4-2.8-2.2-2.8 2.2.4-3.4-3.6-.3 3-2-1.8-3.1 3.4 1.2Z"), title: "Wipe-out" },
  ultimate: { svg: fill("M12 1.5l2.5 7 7.5.5-6 4.6 2.2 7.4L12 16.8 5.8 21l2.2-7.4-6-4.6 7.5-.5Z"), title: "Ultimate" },
  land: { svg: board(12) + pen("M12 2.5v4.5M9.5 5l2.5 2.5L14.5 5", 2) + pen("M3 21l3-3M21 21l-3-3M12 21.5v-2.5", 1.6), title: "Land" },
  ride: { svg: board(15, 3, 16) + pen("M15 8h6.5M18.5 5l3 3-3 3", 2), title: "Ride on" },
  skate: { svg: board(9, 2, 14) + board(17, 10, 22), title: "Skate with her" },
  sand: { svg: ring(12, 15, 6, 2.2) + dot(12, 15, 1.8) + dot(6, 4, 1.3) + dot(10, 3, 1.3) + dot(14.5, 4.5, 1.3) + dot(18.5, 3, 1.3) + dot(8, 7, 1.1) + dot(16.5, 7.5, 1.1), title: "Sand" },
  seized: { svg: pen("M10 5h10v14H10z") + pen("M6 3v8a3 3 0 0 1-3 3", 2.4) + pen("M6 11h5", 2), title: "Seized" },
  // ---- the gods: a debt is a crack, each gift its own mark edged in their light ----
  debt: { svg: ring(12, 12, 9.5, 2) + crack("M8 4.5l3 4.5-2.5 3 4 3.5-1.5 4.5"), title: "Debt" },
  // ---- the gods: each one's mark is its kind's symbol cut as their crack (LN624, LN617) ----
  "god-spin": { svg: crack(KIND_D.spin, 1.8), title: godTitle("spin") },
  "god-grind": { svg: crack(KIND_D.grind, 1.8), title: godTitle("grind") },
  "god-hands": { svg: crack(KIND_D.hands, 1.6), title: godTitle("hands") },
  "god-flip": { svg: crack(KIND_D.flip, 1.8), title: godTitle("flip") },
  // ---- statuses on a foe, and her marks ----
  strongbox: { svg: pen("M3.5 9h17v11h-17zM5 9V6.5a1.5 1.5 0 0 1 1.5-1.5h11A1.5 1.5 0 0 1 19 6.5V9") + fill("M10 12h4v4h-4z"), title: "Strongbox" },
  dues: { svg: ring(12, 12, 9, 2) + ring(12, 12, 5.5, 1.4) + crack("M9 3.5l2 5-2 3.5 3 3-1 5.5", 1.3), title: "Dues" },
  grabbed: { svg: pen("M4 20V11a2 2 0 0 1 4 0M8 11V6.5a2 2 0 0 1 4 0V11M12 10V5a2 2 0 0 1 4 0v6M16 10a2 2 0 0 1 4 0v3c0 4-3 7-7 7H8", 2), title: "Grabbed" },
  roped: { svg: pen("M4 21V7M20 21V7", 2.4) + dot(4, 5.5, 2.2) + dot(20, 5.5, 2.2) + pen("M4 9q8 9 16 0", 3), title: "Roped" },
  // The Lantern Men's lamp (2 harder for each blessing she holds) and the Oathless's broken oath (3 harder for each debt).
  lantern: { svg: pen("M9 4h6M10 4v2.5M14 4v2.5M8 7h8l1 10H7z", 2) + crack("M12 9.5v5", 1.4) + pen("M9 20h6", 2), title: "Lantern" },
  oath: { svg: pen("M6 3.5h12v17H6z", 2) + pen("M9 8h6M9 11.5h6", 1.4) + crack("M8 20l8-8", 1.4), title: "Oath" },
  marked: { svg: ring(12, 12, 8.5, 2) + crack("M7 17L17 7", 1.6), title: "Marked" },
  whistled: { svg: pen("M3 11h9.5a4.5 4.5 0 1 1-4.3 5.8H3z", 2) + pen("M15 6.5l2-3M18.5 8.5l3-1.5M19 12h2.5", 1.6), title: "Whistled" },
  // ---- intents, by the parties' wants and acts ----
  sack: { svg: pen("M6.5 8h11l2.5 12.5H4Z") + pen("M8.5 5l3.5 3 3.5-3", 2), title: "Takes coin" },
  jaw: { svg: pen("M3 10a9 7 0 0 1 18 0zM3 13h18a9 7 0 0 1-18 0") + fill("M6 10h2.2v-2.4H6zM10.9 10h2.2V7.2h-2.2zM15.8 10H18V7.6h-2.2zM6 13h2.2v2.4H6zM10.9 13h2.2v2.8h-2.2zM15.8 13H18v2.4h-2.2z"), title: "Hit" },
  broom: { svg: pen("M3.5 3.5l9 9", 2.6) + pen("M11 11l3-1.5 6.5 9.5-5.5 2.5-5.5-7.5Z", 2) + pen("M13.5 14l3.5 6M16 12.8l3.5 6", 1.4), title: "Polish" },
  bell: { svg: pen("M5 17.5h14l-1.5-2V10a5.5 5.5 0 0 0-11 0v5.5ZM12 4.5V3") + dot(12, 20, 1.9), title: "Per trick" },
  burst: { svg: dot(9, 14, 5) + pen("M15 9l4-4M16.5 13h5M15 17l4 3", 2), title: "Hit" },
  whistle: { svg: pen("M3 11h9.5a4.5 4.5 0 1 1-4.3 5.8H3z", 2.4) + dot(10, 15.5, 1.4), title: "Whistle" },
  wheel: { svg: pen("M12 2v5", 1.6) + ring(12, 14, 7, 2.4) + ring(12, 14, 2.6, 1.8), title: "Seize" },
  hammer: { svg: pen("M17 7L5 20.5", 2.6) + inked("M13.5 4.8c2.3-2.3 5.4-2.6 7 .9l1 1-4.2 4.2-1-1c-3.5-1.6-3.2-4.7-2.8-5.1Z", "none", 2), title: "Hit" },
  armour: { svg: pen("M6 3.5h12l1.5 6-2 10.5h-11l-2-10.5Z") + pen("M12 4v16M7 9h10", 1.4), title: "Armour" },
  mend: { svg: pen("M12 4v16M4 12h16", 2.6) + pen("M8.5 6.5l1.5 1.5M14 16l1.5 1.5M16 6.5L14.5 8M9.5 16L8 17.5", 1.4), title: "Mend" },
  cue: { svg: pen("M4 20L14 6M8 20l10-14", 2.6) + pen("M17 3.5l3-1.5M19 7.5l3 .5", 1.6), title: "Cue" },
  fee: { svg: pen("M3.5 6h13v12h-13z") + pen("M6.5 9.5h7M6.5 13h5", 1.4) + ring(17.5, 16.5, 4, 2), title: "Fee" },
  net: { svg: pen("M4 4c6 2 10 2 16 0M5 9.5c5 1.5 9 1.5 14 0M6 15c4 1.2 8 1.2 12 0M7 20.5c3 .8 7 .8 10 0M4 4l3 16.5M12 5.5v15.5M20 4l-3 16.5", 1.6), title: "Net" },
  sign: { svg: pen("M3 20h11", 1.8) + pen("M14 15l6.5-11 1.5 1-6.5 11-2.5 1.5Z", 2), title: "Sign here" },
  heave: { svg: pen("M2 18c3-4 5-4 7 0s5 4 7 0 4-4 6 0", 2.2) + pen("M12 13V3M8.5 6.5L12 3l3.5 3.5", 2.2), title: "Heave" },
  // The Pay Wagon pays its own health for each Trooper it calls (T7 r2, looker-rules 3: the call drew a question mark).
  wages: { svg: pen("M12 20.5C5.5 15 2.5 11.2 2.5 7.8A4.7 4.7 0 0 1 12 6.3a4.7 4.7 0 0 1 9.5 1.5c0 3.4-3 7.2-9.5 12.7Z", 2) + pen("M8 11.5h8", 2.6), title: "Pays health" },
  // Scout the Spot: a look at the draw pile (T7 r2, looker-rules 6: it wore the Block shield).
  scout: { svg: pen("M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12Z") + ring(12, 12, 3.2, 2) + dot(12, 12, 1.3), title: "Look" },
  // ---- a hit by the party's want, as the sack, the broom and the bell are drawn, each titled "Hit" (T7 r1 p1 fixer) ----
  // Each wears the strike's three marks at its corner, so a party's hit is never its own move's picture (T7 r2,
  // looker-rules 17: a Sister's hit and her penance were two like bells).
  sack_hit: { svg: pen("M5.5 10h10l2.3 11H3.2Z") + pen("M7.5 7l3 3 3-3", 2) + STRIKE, title: "Hit" },
  broom_hit: { svg: pen("M2.5 6.5l8 8", 2.6) + pen("M9 13l2.8-1.4 5.8 8.4-5 2.2-4.8-6.6Z", 2) + pen("M11.3 15.8l3 5.2M13.6 14.7l3 5.2", 1.4) + STRIKE, title: "Hit" },
  bell_hit: { svg: pen("M3.5 18.5h13l-1.4-1.8v-5a5 5 0 0 0-10 0v5ZM10 6.7V5.3") + dot(10, 21, 1.8) + STRIKE, title: "Hit" },
  // ---- the map: each kind of stop, and each spot's shape ----
  fight: { svg: ring(12, 12, 9.5, 2) + fill("M12 6l1.4 3.3 3.4-1-1.8 3 2.9 2-3.5.3.3 3.5-2.7-2.3-2.7 2.3.3-3.5-3.5-.3 2.9-2-1.8-3 3.4 1Z"), title: "Fight" },
  hard: { svg: ring(12, 12, 10.5, 2.4) + ring(12, 12, 7.5, 2) + fill("M12 7.5l1.2 2.8 3-.9-1.6 2.6 2.5 1.7-3 .3.2 3-2.3-2-2.3 2 .2-3-3-.3 2.5-1.7-1.6-2.6 3 .9Z"), title: "Hard fight" },
  stash: { svg: pen("M5 5l14 14M19 5L5 19", 3.6), title: "Stash" },
  shop: { svg: ring(12, 12, 9, 2.6) + ring(12, 12, 2.4, 2) + pen("M12 3v6.6M12 14.4V21M3 12h6.6M14.4 12H21", 1.6), title: "Shop" },
  boss: { svg: pen("M4 21V9l3-2 2 2V5.5l3-2.5 3 2.5V9l2-2 3 2v12z", 2.2) + fill("M10.5 21v-4.5a1.5 1.5 0 0 1 3 0V21z"), title: "Boss" },
  stairs: { svg: pen("M3 20h4.5v-4h4.5v-4h4.5v-4H21", 2.4), title: "Stairs" },
  rail: { svg: pen("M2.5 8h19M5.5 8v12M18.5 8v12M12 8v12", 2.4) + pen("M2 20.5h20", 1.6), title: "Rail" },
  ledges: { svg: pen("M2.5 20.5h19M4 20.5v-6h6v6M13 20.5V10h7v10.5", 2.2), title: "Ledges" },
  bowl: { svg: pen("M3 5v4a9 9 0 0 0 18 0V5", 2.6) + pen("M1.5 5h4M18.5 5h4", 2), title: "Bowl" },
  ramp: { svg: pen("M2.5 20h19V8Z", 2.4), title: "Ramp" },
  gap: { svg: pen("M2 20.5V11h6v9.5M16 20.5V11h6v9.5", 2.4) + pen("M9.5 8q2.5-4 5 0", 1.6), title: "Gap" },
  floor: { svg: pen("M2 18.5h20", 2.6) + board(13, 7, 17), title: "Floor" },
};

/**
 * The shell's defaults beside the closed list, and the names the look's symbols stand for (packet-vigil.md section 14,
 * the graphics lane's): `grab` for Hands (the art pose keeps the word), and the look's `rattled` and `slowed` chips,
 * which no status of the pack wears since T4 r4 (the next screen stage brings the look's chips to the pack's).
 */
const MORE: Readonly<Record<"unread" | "left" | "waits" | "grab" | "rattled" | "slowed", G>> = {
  unread: { svg: pen("M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12Z") + pen("M3 21L21 3", 2.4), title: "Hidden" },
  left: { svg: pen("M4 18c4-1 7-5 9-10M13 8l-4 1M13 8l1 4M17 4v16"), title: "Left behind" },
  waits: { svg: ring(8, 7, 2.5, 2) + pen("M5 20v-5a3 3 0 0 1 6 0v5") + ring(16, 7, 2.5, 2) + pen("M13 20v-5a3 3 0 0 1 6 0v5"), title: "Waiting" },
  grab: { svg: board(15) + pen(KIND_D.hands, 2.2) + pen("M8 5l-2-2M16 5l2-2", 1.4), title: "Hands" },
  rattled: { svg: dot(12, 13, 3) + pen("M5 6l2.5 2.5M19 6l-2.5 2.5M3.5 13h3M17.5 13h3M5.5 20l2.5-2.5M18.5 20L16 17.5", 1.8), title: "Rattled" },
  slowed: { svg: pen("M5 5l7 6 7-6M5 12l7 6 7-6", 2.4), title: "Slowed" },
};

/** A party's face, as each stop of its fights wears it on the map (packet section 5). Each the trope's own head. */
const FACE: { readonly [P in PartyId]: string } = {
  // a round pot helmet with a brim over a face
  conscripts: inked("M4 11.5a8 7.5 0 0 1 16 0z", "none", 2) + pen("M2.5 11.5h19", 2.4) + pen("M7 13.5v3a5 5 0 0 0 10 0v-3", 2),
  // a plain peaked cap
  officers: pen("M5 11c0-5 3-7 7-7s7 2 7 7z", 2) + pen("M4 11h16M3 13.5l6-1", 2.4) + pen("M7.5 14v2a4.5 4.5 0 0 0 9 0v-2", 2),
  // a tall starched headdress, two stiff wings
  nuns: pen("M7 14L5 3l7 5 7-5-2 11", 2.2) + pen("M7.5 14a4.5 4.5 0 0 0 9 0", 2) + pen("M6 20.5c2-2 10-2 12 0", 1.8),
  // a plain pointed hood, the face in its shadow
  priests: pen("M4.5 21C4 14 7 6 12 2.5 17 6 20 14 19.5 21z", 2.2) + fill("M9 12.5q3-3 6 0v4.5q-3 2-6 0z"),
  // a smooth bell helm with no face
  knights: pen("M5 20.5l1-3V10a6 6 0 0 1 12 0v7.5l1 3z", 2.2) + pen("M12 4V2.5", 2),
  // a skull built of metal plates, its seam and rivets, under a peaked cap
  keepers: pen("M6.5 13a5.5 5.5 0 0 1 11 0v3l-1.5 2h-8L6.5 16z", 2) + dot(10, 14, 1.4) + dot(14, 14, 1.4) + pen("M9.5 18v2.5h5V18", 1.6) + pen("M5.5 8.5c1-3 3.5-4.5 6.5-4.5s5.5 1.5 6.5 4.5z", 2) + pen("M4 9h16", 2.2),
  // a wide jaw of square teeth
  brutes: pen("M4 9a8 6 0 0 1 16 0v4H4z", 2) + pen("M3 13h18v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3z", 2) + fill("M6.5 13h2v2h-2zM11 13h2v2h-2zM15.5 13h2v2h-2z") + dot(9, 7.5, 1.3) + dot(15, 7.5, 1.3),
  // a pale crawling thing
  swarm: pen("M7 12a5 3.6 0 1 0 10 0a5 3.6 0 1 0-10 0", 2) + pen("M9 9l-3-3M15 9l3-3M9 15l-3 3M15 15l3 3M7 12H3M17 12h4", 1.6) + dot(5.5, 12, 1.6),
  // a skater the price landed on
  debtors: board(19, 5, 19) + pen("M12 14V8.5M12 9.5l-4 3M12 9.5l4-2", 1.8) + dot(12, 5.5, 2) + crack("M10.5 3.5l2 3-1.5 2.5", 1.1),
  // a wide plain hat and a seal on a ribbon
  privateers: pen("M2.5 9.5q9.5-6 19 0M7 8.5q.5-5 5-5t5 5", 2) + pen("M8 11.5v2a4 4 0 0 0 8 0v-2", 2) + pen("M10 18.5l2 2.5 2-2.5", 1.6) + dot(12, 21, 1.6),
  // a tall mask, longer than a face
  hunter: pen("M8 21.5C7 15 7.5 6 12 2.5c4.5 3.5 5 12.5 4 19z", 2.2) + pen("M10 9.5h1.5M13.5 9.5h.5", 2.4),
  // a painted mask with a grin under a cap of points and bells
  troupe: pen("M5 11h14l-1 6-3 2.5-3-1.5-3 1.5-3-2.5z", 2) + pen("M5 11L3 5.5l5 2 4-4.5 4 4.5 5-2-2 5.5", 1.8) + dot(3, 5, 1.5) + dot(12, 3, 1.5) + dot(21, 5, 1.5) + pen("M9 15q3 2 6 0", 1.4),
  // a great helm split down its middle by the gods' light
  turncoats: pen("M5.5 3.5h13V18l-3 3h-7l-3-3z", 2) + pen("M8 10h3.5", 2.2) + crack("M12 3.5l-1 5 1.5 4-1 8.5", 1.2),
  // a long mask whose eyeholes sit too high
  seers: pen("M8.5 21.5C7.5 14 8 6 12 2.5c4 3.5 4.5 11.5 3.5 19z", 2.2) + fill("M10.2 5.5h1.4v2.6h-1.4zM12.6 5.5H14v2.6h-1.4z"),
  // curled horns over a long face
  collectors: pen("M8 7C5 3 2 5 3.5 8.5M16 7c3-4 6-2 4.5 1.5", 2) + pen("M7 8.5h10l-1 9-4 3-4-3z", 2) + dot(10, 12, 1.3) + dot(14, 12, 1.3),
};

/** A party's name as a title: "the Levy" said as "The Levy". */
const titled = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1);

const FACES: Readonly<Record<string, G>> = Object.fromEntries((Object.keys(FACE) as PartyId[]).map((p) => [partyGlyph(p), { svg: FACE[p], title: titled(parties[p].name) }]));

export const glyphs: GlyphSet = { ...SHAPE, ...MORE, ...FACES };
