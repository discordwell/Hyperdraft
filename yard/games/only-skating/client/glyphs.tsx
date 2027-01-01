// Only Skating's glyphs (packages/shell/src/game.ts `GlyphSet`; T7 r1, the look unit, 2026-12-14; brought to the kept look
// `vigil` by T7 r5's look unit, 2026-12-20): every name of shape.tsx `GLYPHS` and every party's face (`PARTY_FACES`),
// each an SVG body in a 24-unit box. A title is the word a person would say for it, a tooltip's and label mode's.
//
// The look's own symbols (client/skin/ui.ts `icons`, its kinds' `symbols` and the gods' `godMark`) are drawn under the
// client's names (packet-vigil.md section 14), so a player sees one drawing for each thing on the composed screens and
// in the played game (LN617):
// - Each kind of trick is its one symbol in its one ink (flip a board going over in pale blue, spin an arrow going round in pale
//   gold, grind a rail on two posts in amber, Hands an open hand in pale olive), wherever it is shown, and a skate spot's
//   shape is drawn as the symbol of the kind it helps (the pack's `SHAPE_KIND`; LN616, LN617, LN638).
// - Each god's mark is its kind's symbol cut as the gods' crack, black at heart and edged in violet (LN624); a debt and a
//   Bailiff's Dues wear the crack. No other glyph wears the gods' violet.
// - Scuff's own (her health, the map's pen) are her verdigris; every other glyph is the current colour alone, so the page
//   says whose it is.
// Inks come from the skin (the colour lint).

import type { GlyphSet } from "../../../packages/shell/src/game.ts";
import { gods, parties } from "../bible/story.ts";
import { KINDS, SHAPE_KIND } from "../mechanics/types.ts";
import { notThingGlyph, thingGlyph } from "./place-marks.ts";
import type { GlyphName, Kind, PartyId, SpotShape } from "./shape.tsx";
import { partyGlyph } from "./shape.tsx";
import { KIND_INK, PALETTE } from "./skin.tsx";
import { SIGN_RED } from "./skin/palette.ts";
import { godMark, icons } from "./skin/flat.ts";
import { MARKS, NET_RIM, THINGS, THING_NAMES, struck } from "./skin/spot-things.ts";
import type { SpotThing } from "./skin/spot-things.ts";
import { splash } from "./skin/splash.ts";
import { STOP_SIGNS, UNDERCITY_SIGN, cut, dot } from "./skin/stop-signs.ts";

type G = { readonly svg: string; readonly title: string };

// One make for every sign (the owner, 2026-12-23, "icons of two kinds in one row"): flat shapes cut out with a knife, in
// one weight, that are still themselves at 24 px. What is inside a shape is cut out of it (`cut`), and what is long and
// narrow is a strip with square ends, never a line drawn round something.
const strip = (d: string, w = 3.6): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;
/** The same with round ends: a cord, a finger. */
const lash = (d: string, w: number): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ring = (cx: number, cy: number, r: number, w = 3.4): string => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;
/** A star of `n` points, `R` to their ends and `r` between them. */
const burst = (n: number, R: number, r: number, cx = 12, cy = 12): string =>
  `M${Array.from({ length: 2 * n }, (_, i) => { const a = (Math.PI * i) / n - Math.PI / 2, l = i % 2 === 0 ? R : r; return `${(cx + l * Math.cos(a)).toFixed(2)} ${(cy + l * Math.sin(a)).toFixed(2)}`; }).join("L")}Z`;
const DISC = "M12 1a11 11 0 1 0 0 22 11 11 0 1 0 0-22Z";
/** The dark gods' crack: black at its heart and violet at its edges (packet section 1). */
const crack = (d: string, w = 1.6): string => `<path d="${d}" fill="none" stroke="${PALETTE.violet}" stroke-width="${w + 2.6}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${PALETTE.pitch}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** One of the look's symbols (client/skin/ui.ts `icons`, a box of about 28 round its centre) in the glyph's 24, filled. */
const look = (name: string, ink = "currentColor", k = 0.8): string => `<path fill-rule="evenodd" transform="translate(12 12) scale(${k})" d="${icons[name]}" fill="${ink}"/>`;

/** A kind of trick: its one symbol in its one ink (LN617). */
const kind = (k: Kind): string => look(k, KIND_INK[k]);

/** A god's mark: its kind's symbol cut as the gods' crack (the look's `godMark`, LN624). */
const god = (k: Kind): string => `<g transform="translate(12 12) scale(0.76)">${godMark(k)}</g>`;

/** A fly from above, its head at `turn` degrees. */
const fly = (x: number, y: number, turn: number, k: number): string => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${cut("M0-9.600a2.700 2.700 0 0 1 2.500 3.700C3.300-5 3.600-3.400 3.600-1.400c0 5-1.300 9.600-3.600 9.600s-3.600-4.600-3.600-9.600c0-2 .3-3.600 1.100-4.500A2.700 2.700 0 0 1 0-9.600Z") + cut("M-4.400-3.800L-8.600 5.600c-.7 2.400 1.800 3.600 3.300 2L-3.600 4.400C-4.400 1.800-4.700-1-4.400-3.800ZM4.400-3.800L8.600 5.600c.7 2.400-1.800 3.600-3.300 2L3.600 4.400C4.400 1.800 4.700-1 4.400-3.800Z")}</g>`;

/** The gods' crack through a dark ring: a Bailiff's Dues (the look's chip). */
const dues = `<g transform="translate(12 12) scale(0.76)"><path fill-rule="evenodd" d="${icons["dues"]}" fill="${PALETTE.pitch}" stroke="${PALETTE.violet}" stroke-width="2"/><path d="M-4-14L1-6L-3 0L3 4L1 14" fill="none" stroke="${PALETTE.violet}" stroke-width="4"/><path d="M-4-14L1-6L-3 0L3 4L1 14" fill="none" stroke="${PALETTE.pitch}" stroke-width="1.45"/></g>`;

/** A skate spot's shape, drawn as the symbol of the kind it helps (the pack's `SHAPE_KIND`; LN617, LN638). */
const spot = (shape: SpotShape, title: string): G => ({ svg: kind(SHAPE_KIND[shape]), title });

/** A kind of trick that is not to be done: The Great No's sign. */
const NO = Object.fromEntries(KINDS.map((k) => [`no-${k}`, { svg: struck(kind(k)), title: `No ${k === "hands" ? "Hands" : `${k}s`}` }])) as { readonly [K in Kind as `no-${K}`]: G };

/** The Huntsman's net round a kind of trick: its rim and its weights, as his own sign has them, and the symbol whole inside it. Regression (2026-12-24, on the page at 30 px): with all its cords drawn over the symbol nobody could say which kind it was. */
const NETTED = Object.fromEntries(KINDS.map((k) => [`net-${k}`, { svg: look(k, KIND_INK[k], 0.56) + `<path d="${NET_RIM}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>` + [[2.6, 2.6], [21.4, 2.6], [2.6, 21.4], [21.4, 21.4]].map(([x, y]) => dot(x!, y!, 2.2)).join(""), title: `${k === "hands" ? "Hands" : `${k.charAt(0).toUpperCase()}${k.slice(1)}s`} under a net` }])) as { readonly [K in Kind as `net-${K}`]: G };

/** A god's name as a title, the story's (bible `gods`): "the Carver" said as "The Carver". */
const godTitle = (k: keyof typeof gods): string => `${gods[k].name.charAt(0).toUpperCase()}${gods[k].name.slice(1)}`;

/** A skateboard deck seen side-on, its two wheels under it. */
const board = (y = 14, x0 = 4, x1 = 20): string => cut(`M${x0 - 1.5} ${y - 3}h3.6l1.8 2H${x1 - 3.9}l1.8-2h3.6l-3.2 5.4H${x0 + 1.7}ZM${x0 + 2.6} ${y + 3}h3.4v3h-3.4ZM${x1 - 6} ${y + 3}h3.4v3H${x1 - 6}Z`);

/** What a sign strikes out as well as shows. */
const UNKNOWN = cut("M5.5 8.5C5.5 4 8.2 1.5 12.2 1.5c4 0 6.8 2.4 6.8 6 0 4-4.7 5-4.7 8h-4.6c0-5 4.6-5.3 4.6-7.7 0-1.3-.9-2.1-2.2-2.1-1.5 0-2.3 1-2.3 2.8ZM9.7 17.8h4.6v4.7H9.7Z");
const LANDS = cut("M10 1h4v6h4l-6 6.5L6 7h4Z") + board(17);
/** The splash that stands over a foe, in the glyph's 24. */
const splashed = (struck?: boolean): string => `<g transform="translate(12 12) scale(.225 .205)">${splash(struck)}</g>`;
const HIT = splashed(), TRICK = board(13);
/** A fist, closed on what stands out of it: he has it until he falls. */
const inFist = (held: string, how: string): string => `${held}<g transform="${how} translate(-12 -12)">${look("fist")}</g>`;
/** Fewer of what stands before it: under it, and beside it. */
const FEWER = cut("M12.5 19.8H23.5V23.4H12.5Z"), LESS = cut("M15.2 9.3H24V14.5H15.2Z");
/** Three cards of her hand. */
const FAN = cut("M8.7 2.5h6.6v18H8.7ZM.8 7.5L6.9 5.3v14.9l-2.3.8ZM23.2 7.5l-6.1-2.2v14.9l2.3.8Z");
/** A wheel of the four inks. */
const KINDS_ROUND = KINDS.map((k, i) => `<path d="M12 4.5A7.5 7.5 0 0 1 19.5 12" fill="none" stroke="${KIND_INK[k]}" stroke-width="4.5" transform="rotate(${i * 90} 12 12)"/>`).join("");
/** Somebody on their feet, `x` their middle; and the board that is long enough for two of them. */
const SOMEONE = (x: number): string => dot(x, 3, 2.5) + cut(`M${x - 2.3} 6.6H${x + 2.3}V12.5L${x + 2.8} 18H${x + 0.6}L${x} 13.6L${x - 0.6} 18H${x - 2.8}L${x - 2.3} 12.5Z`);
const LONG_BOARD = cut("M0 17.2L1.6 16.4L3 18.8H21L22.4 16.4L24 17.2L22 21.2H2Z") + dot(6.5, 22.4, 1.6) + dot(17.5, 22.4, 1.6);
/** Stop: the road's own plate for it, in the red of whatever forbids. */
const STOP = cut("M7.4.8H16.6L23.2 7.4V16.6L16.6 23.2H7.4L.8 16.6V7.4ZM4.5 9.4V14.6H19.5V9.4Z", SIGN_RED);
/** A card with nothing on it. */
const CARD = cut("M5.3.6H18.7A2 2 0 0 1 20.7 2.6V21.4A2 2 0 0 1 18.7 23.4H5.3A2 2 0 0 1 3.3 21.4V2.6A2 2 0 0 1 5.3.6ZM7 4.3V19.7H17V4.3Z");
/** One of theirs, from the front; and one of the worst of them, his spikes round him. */
/** A link of a chain that hangs across the box from corner to corner. */
const LINK = (at: number): string => `<rect x="-3.4" y="-5" width="6.8" height="10" rx="3.4" transform="translate(${at} ${at}) rotate(-45)" fill="none" stroke="currentColor" stroke-width="2.7"/>`;
/** A hit with what differs of it in its corner. */
const hitWith = (corner: string): string => `<g transform="translate(-1.6 -1.6) scale(.84)">${HIT}</g><g transform="translate(17.4 17.4) scale(.5) translate(-12 -12)">${corner}</g>`;

const SHAPE: { readonly [K in GlyphName]: G } = {
  // ---- the run bar, the piles and the shell's parts ----
  health: { svg: look("heart", PALETTE.verdigris), title: "Health" },
  gold: { svg: look("coin"), title: "Coin" },
  deck: { svg: look("cards"), title: "Deck" },
  map: { svg: cut("M1.5 6l6.2-3v15.5l-6.2 3ZM8.9 3l6.2 3v15.5l-6.2-3ZM16.3 6l6.2-3v15.5l-6.2 3Z"), title: "Map" },
  energy: { svg: cut("M13.2.8L3.8 13.6H10L7.6 23.2L20.2 9.4H13.6L18.2.8Z"), title: "Energy" },
  // The pile she draws from is shut, its cards face down; what she has played lies loose, face up.
  draw: { svg: cut("M8.6.6H23V16.8H8.6ZM15.8 4.2L11.9 8.7L15.8 13.2L19.7 8.7ZM4.9 3.4H7V18.4H20.2V20.5H4.9ZM1.2 6.4H3.3V21.7H17.2V23.8H1.2Z"), title: "Draw pile" },
  discard: { svg: cut("M.4 7.6L9.2 5.1L13.2 19L4.4 21.5ZM3.2 9.4L7.8 8L9.2 12.8L4.6 14.2ZM14.9 2.5L23.7 5.2L19.5 19.1L10.7 16.4ZM16.3 5.5L20.9 6.9L19.4 11.7L14.9 10.3Z"), title: "Discard pile" },
  relic: { svg: `<g transform="translate(12 7.3)">${cut("M-1.33 -5.03L-1.21 -7.3L1.21 -7.3L1.33 -5.03L2.61 -4.5L4.3 -6.02L6.02 -4.3L4.5 -2.61L5.03 -1.33L7.3 -1.21L7.3 1.21L5.03 1.33L4.5 2.61L6.02 4.3L4.3 6.02L2.61 4.5L1.33 5.03L1.21 7.3L-1.21 7.3L-1.33 5.03L-2.61 4.5L-4.3 6.02L-6.02 4.3L-4.5 2.61L-5.03 1.33L-7.3 1.21L-7.3 -1.21L-5.03 -1.33L-4.5 -2.61L-6.02 -4.3L-4.3 -6.02L-2.61 -4.5ZM0-2.3A2.3 2.3 0 1 0 0 2.3A2.3 2.3 0 1 0 0-2.3Z")}</g>` + board(18.4, 2, 22), title: "Board part" },
  guard: { svg: look("shield"), title: "Block" },
  hit: { svg: HIT, title: "Hit" },
  arrive: { svg: cut("M.8.8H15.4V23.2H12.9V3.3H3.3V23.2H.8ZM5.1 11H11.1V17H10.2V23.2H8.9V18.2H7.3V23.2H6V17H5.1ZM17.2 2.6L23.4.2V23.9L17.2 21.8ZM18.9 11V14.2H20.9V11Z") + dot(8.1, 7.6, 2.5), title: "Comes in" },
  flee: { svg: dot(16.2, 3.6, 3) + strip("M14 7.8L10.3 14L15.6 17.2L13.8 23.2M10.8 13.2L7.6 18.6H1M13.4 8.4L17.4 12.2L22.6 10.6M14.4 8.6L8 7.6L4.8 11.8", 3.2), title: "Leaves" },
  junk: { svg: cut("M3.5 8L9 2.5l7 1 5 4.5 1 6.5-4.5 6-7 1.5-6.5-3.5L1.5 13ZM7.5 9.5l5.5 1.8-.8 2.2-5.5-1.8ZM15 6.5l2.3-.5.9 5.5-2.3.5ZM9.5 16.5l6-1.2.5 2.2-6 1.2Z"), title: "Junk" },
  act: { svg: cut("M12 7l5 5-5 5-5-5ZM10.2.8h3.6v4.7h-3.6ZM10.2 18.5h3.6v4.7h-3.6ZM.8 10.2h4.7v3.6H.8ZM18.5 10.2h4.7v3.6h-4.7Z"), title: "Acts" },
  upgrade: { svg: cut("M22.3 6.2l-4.6 4.3-3.2-.9-.9-3.2L18 1.7C14.5.6 10.9 2.3 9.6 5.5c-.5 1.3-.5 2.6-.2 3.9L1.8 17v5.2H7l7.6-7.6c1.3.4 2.7.3 3.9-.2 3.2-1.3 4.9-4.7 3.8-8.2Z"), title: "Fix a card" },
  rest: { svg: STOP_SIGNS.rest, title: "Rest" },
  // One sign for one thing: a card, and a present on it. (Somebody new, 2026-12-25, read a card, a present and +1 as two prizes.)
  prize: { svg: cut("M4.3.2H19.7A2 2 0 0 1 21.7 2.2V21.8A2 2 0 0 1 19.7 23.8H4.3A2 2 0 0 1 2.3 21.8V2.2A2 2 0 0 1 4.3.2ZM5.1 8.8L11 8.8L11 11.8L5.1 11.8ZM13 8.8L18.9 8.8L18.9 11.8L13 11.8ZM6.1 12.8L11 12.8L11 19.1L6.1 19.1ZM13 12.8L17.9 12.8L17.9 19.1L13 19.1ZM11.7 8L6.7 7.8L8.4 4.9ZM12.3 8L17.3 7.8L15.6 4.9Z"), title: "A rare card" },
  last: { svg: cut("M2.5 1.5h4v21h-4ZM8 2.5h15l-4.5 5.5 4.5 5.5H8Z"), title: "Last fight" },
  unknown: { svg: UNKNOWN, title: "Unknown" },
  elite: { svg: STOP_SIGNS.hard, title: "Hard fight" },
  // ---- the line ----
  line: { svg: strip("M2 19L8.5 9l7 6L22 4") + dot(8.5, 9.5, 3.2) + dot(15.5, 14.5, 3.2), title: "Line" },
  spin: { svg: kind("spin"), title: "Spin" },
  grind: { svg: kind("grind"), title: "Grind" },
  hands: { svg: kind("hands"), title: "Hands" },
  flip: { svg: kind("flip"), title: "Flip" },
  // Any kind but the one named beside it: a wheel of the four inks.
  trick: { svg: TRICK, title: "Trick" },
  // The multiplier, in its own gold.
  times: { svg: `<g color="${KIND_INK.spin}">${strip("M5 5l14 14M19 5L5 19", 5)}</g>`, title: "The multiplier" },
  otherkind: { svg: KINDS_ROUND, title: "Any other kind" },
  plain: { svg: CARD, title: "Plain card" },
  // LN600: Grip is a count of its own beside the bar, a closed fist; no gods' light (it is no blessing).
  grip: { svg: look("grip"), title: "Grip" },
  // Whoever comes at her, and which way (the owner's sheet, 2026-12-24).
  closing: { svg: dot(17.6, 5.2, 2.7) + cut("M13.4 22V11.6q0-2.6 2.6-2.6h3.2q2.6 0 2.6 2.6V22h-3v-6h-2.4v6z") + cut("M10.6 8.6v3.2H11v3H10.6v3.2L2 13.3z"), title: "Closing in" },
  held: { svg: cut("M10.9 0H13.1V2.4H22L19 6.2Q15.6 6.4 15.3 9.4H18V12.6H6V9.4H8.7Q8.4 6.8 2 5.6V2.4H10.9ZM5 24Q5.2 21.2 8.5 21.2H15.5Q18.8 21.2 19 24Z") + dot(12, 17.6, 2.8), title: "Hanging" },
  decay: { svg: KINDS.map((k, i) => cut(`M${0.6 + 6 * i} ${5.5 + 5 * i}H${5.4 + 6 * i}V23.4H${0.6 + 6 * i}Z`, KIND_INK[k])).join("") + strip("M8.5 1.4L17.5 8.5", 3.2) + cut("M22.8 3.5V13.5L13 11.6Z"), title: "Decay" },
  // She lies there, and her board is over her with its wheels up.
  wipeout: { svg: `<g transform="translate(1.5 -.2) rotate(12 12 5) matrix(1 0 0 -1 0 12.5)">${board(6.5, 3, 21)}</g>` + cut("M8.8 22L12.5 16L16 15L22.5 22Z") + dot(4.7, 19.5, 3.2), title: "Wipe-out" },
  ultimate: { svg: cut(burst(5, 12, 5.2, 12, 12.8)), title: "Ultimate" },
  land: { svg: LANDS, title: "Land" },
  "no-land": { svg: struck(LANDS), title: "No landing yet" },
  // Two sorts of card that hit her at the Last Park: one that comes down with the board, and those still in her hand.
  landed: { svg: cut("M5.5.5h13v13.5h-13ZM10.3 2.5v4H7.5L12 11.5l4.5-5h-2.8v-4Z") + board(18.3), title: "Cards you land" },
  inhand: { svg: FAN, title: "Cards in your hand" },
  ride: { svg: look("ride"), title: "Ride on" },
  "no-ride": { svg: struck(look("ride")), title: "No riding on" },
  skate: { svg: SOMEONE(6.3) + SOMEONE(17.7) + strip("M8 8.2L12 11.2L16 8.2", 2.3) + LONG_BOARD, title: "Skate with her" },
  // The Last Park's crowd: three of them, arms up.
  crowd: { svg: cut("M1.2 13.8h6v8.7h-6ZM16.8 13.8h6v8.7h-6ZM8.3 11h7.4v11.5H8.3Z") + dot(4.2, 11, 2.2) + dot(19.8, 11, 2.2) + dot(12, 7.5, 2.7) + strip("M9.5 12.5L6.8 1.5M14.5 12.5L17.2 1.5", 2.6), title: "The crowd" },
  // The Pay Wagon, a strongbox on wheels: a man she stops tears a plate off it.
  plate: { svg: cut("M.8 2H23.2V5.4H.8ZM2 6.6H22V17H2ZM12 8A2.2 2.2 0 0 0 10.9 12.1L10.2 15.4H13.8L13.1 12.1A2.2 2.2 0 0 0 12 8Z") + dot(6.4, 19.9, 3.5) + dot(17.6, 19.9, 3.5), title: "Tears a plate off" },
  // The place, and what it gives gone from it.
  cleared: { svg: cut("M7.2 1A6.4 6.4 0 0 1 13.6 7.4C13.6 12.2 9.4 16.4 7.2 23.2C5 16.4 .8 12.2 .8 7.4A6.4 6.4 0 0 1 7.2 1ZM7.2 4.9A2.5 2.5 0 1 0 7.2 9.9A2.5 2.5 0 1 0 7.2 4.9Z") + LESS, title: "Takes the place's bonus" },
  sand: { svg: cut("M.8 22.5L8.5 13h7l7.7 9.5ZM10.3 2h3.4v3.4h-3.4ZM4.5 5h3v3h-3ZM16.5 5.5h3v3h-3ZM10.3 8.3h3.4v3.2h-3.4Z"), title: "Sand" },
  seized: { svg: `<g transform="translate(6.6 12) rotate(-7) scale(.96)">${cut("M-5.6-10.5H5.6V10.5H-5.6ZM0-5L-3.6 0L0 5L3.6 0Z")}</g>` + LESS, title: "Takes a trick" },
  // A trick of hers in somebody's fist: he has it until he falls. And whoever stands where no landing comes: a man behind a wall.
  kept: { svg: inFist(`<g transform="translate(13.5 8) rotate(12)">${cut("M-6-7.5H6V3H-6ZM-3.2-4.8V.2H3.2V-4.8Z")}</g>`, "translate(11 17) scale(.7)"), title: "Seized" },
  unreached: { svg: dot(12, 4.9, 4.3) + cut("M4.6 11.8Q5.2 9.8 8 9.8H16Q18.8 9.8 19.4 11.8ZM.8 13.2H11V17.3H.8ZM13 13.2H23.2V17.3H13ZM.8 19.2H5.6V23.3H.8ZM7.6 19.2H16.4V23.3H7.6ZM18.4 19.2H23.2V23.3H18.4Z"), title: "Out of reach" },
  // Somebody told that he is doing great, and held to his weakest hit for it: a thumb up.
  // A door that is to, its knob at the side.
  shut: { svg: cut("M3.6.8H20.4V21H23V23.4H1V21H3.6ZM6 3.2V21H18V3.2ZM8 5.2H16V10.6H8ZM8 12.8H16V18.8H8Z") + dot(16.6, 11.8, 1.3), title: "Shut" },
  praised: { svg: cut("M1.2 10.4H6.2V22H1.2ZM8 10.2L11.6 2.4Q12.4 .9 14.1 1.4Q16.2 2.1 15.8 4.4L14.9 8.6H20.6Q23 8.8 22.7 11.1L21.3 19.7Q20.9 22 18.6 22H8Z"), title: "You're Doing Great" },
  // ---- the gods: a debt is a note of hand torn off along their crack, each gift its own mark edged in their light ----
  debt: { svg: cut("M1 3H23V15.6L19.4 18L15.7 14.6L12 18L8.3 14.6L4.6 18L1 15.6ZM3.6 5.3H6V13.3H3.6ZM11 5.3A3.3 3.3 0 0 0 7.7 8.6V10A3.3 3.3 0 0 0 14.3 10V8.6A3.3 3.3 0 0 0 11 5.3ZM11 7.7A.9.9 0 0 1 11.9 8.6V10A.9.9 0 0 1 10.1 10V8.6A.9.9 0 0 1 11 7.7ZM15.8 5.3H18.1V10A.8.8 0 0 0 19.1 10V5.3H21.4V10A2.8 2.8 0 0 1 15.8 10Z") + crack("M2.2 18.4L4.6 20.2L8.3 17L12 20.2L15.7 17L19.4 20.2L21.8 18.4", 1.5), title: "Debt" },
  // ---- the gods: each one's mark is its kind's symbol cut as their crack (LN624, LN617) ----
  "god-spin": { svg: god("spin"), title: godTitle("spin") },
  "god-grind": { svg: god("grind"), title: godTitle("grind") },
  "god-hands": { svg: god("hands"), title: godTitle("hands") },
  "god-flip": { svg: god("flip"), title: godTitle("flip") },
  // ---- what each god hangs over a fight that is his daemon's: an axe on a chain, flies, a whip, a long arm with its hand open ----
  /** Somebody with horns, and nobody says who: who collects in the last fight. */
  horned: { svg: cut("M6.500 10.500C6.500 7 9 5.200 12 5.200s5.500 1.800 5.500 5.300c0 3.400-.9 5.300-2.100 6.700 3.600.7 6.100 2.600 6.600 6.300H2c.5-3.700 3-5.600 6.600-6.300-1.200-1.400-2.100-3.300-2.100-6.700Z") + strip("M8 8.500C5 7.500 4 4.500 5.400 1M16 8.500c3-1 4-4 2.600-7.500", 2.8), title: "Somebody" },
  "mark-spin": { svg: cut("M10.600 0h2.800v1.600h-2.800ZM9.400 2.200h5.200v4.600H9.400ZM11.100 3.700v1.600h1.800V3.700ZM10.400 7.400h3.200v5h-3.200Z") + cut("M4.200 11.400h15.600l3.200 7.400C19.800 22 16.200 23.600 12 23.600S4.200 22 1 18.800Z"), title: "The axe" },
  "mark-grind": { svg: fly(9.6, 13, -28, 1) + fly(19, 5.2, 30, 0.46), title: "Flies" },
  "mark-flip": { svg: strip("M1.600 22.400L7.200 15.400", 4.2) + lash("M7 15.800C10.600 10.600 2.600 7.400 7.400 3.400c4.400-3.400 10.600.2 9 4.800-1.300 3.700-5.400 4.400-4.200 7.800 1 2.700 4.800 2.700 7.400.6", 2.5) + lash("M20.200 11.800l.5 2.300M23.300 14.700l-1.500.8M23 19.400l-1.600-1.200", 1.7), title: "The whip" },
  "mark-hands": { svg: `<g transform="translate(9.800 14.400) rotate(-132) scale(.94)">${strip("M0 3V22", 4) + cut("M-4.300-4.600h8.600l.4 6.600c-.6 2.400-2.400 3.600-4.700 3.600s-4.100-1.200-4.700-3.600Z") + lash("M-3.300-3.600L-4.400-10.200M-1.100-4L-1.400-12M1.100-4L1.600-11.800M3.300-3.600L4.600-9.600", 1.9) + lash("M4 2.200L8.600-2.400", 2.2)}</g>`, title: "The arm" },
  // ---- statuses on a foe, and her marks ----
  dues: { svg: dues, title: "Dues" },
  grows: { svg: cut("M8.5 1.8h13.7v13.7h-4.8V10L5.3 22.1 1.9 18.7 14 6.6H8.5Z"), title: "Next turn" },
  grabbed: { svg: inFist(dot(11, 3.6, 3.3) + strip("M8.4 9.8L3.4 2.2M13.6 9.8L18.6 2.2", 2.8) + cut("M7.4 8.2H14.6V9.4H7.4Z"), "translate(11.4 17) scale(.875 .7)"), title: "Grabbed" },
  roped: { svg: `<path d="M1.5 6.5H22.5V10H20V21H16.4V10H7.6V21H4V10H1.5Z" fill="${KIND_INK.grind}"/>` + strip("M10.6 1.5V3.6C10.6 6.2 15.4 5.8 15.4 8.5S8.6 10.5 8.6 13.3S15.4 15.2 15.4 18V23", 3), title: "Roped" },
  // The Lantern Men's lamp (2 harder for each blessing she holds) and the Oathless's broken oath (3 harder for each debt).
  lantern: { svg: cut("M9.5.8h5v2.7h-5ZM5 4.5h14l1.5 3.2h-17ZM5.5 9h13v9.5h-13ZM3.5 19.8h17V23h-17Z") + crack("M12 10.8v5.4", 1.4), title: "Lantern" },
  oath: { svg: LINK(6.7) + LINK(17.3) + strip("M9 9L15 15", 3), title: "Oath" },
  // What it would have hit with, broken: its deed is off this turn.
  yanked: { svg: cut("M3 14.2H16.6V17.4H3ZM8.1 17.4H11.5V23.4H8.1ZM6.6 14.2V8.6L8.9 10.6L10.9 7.7L13 9.7V14.2Z") + `<g transform="translate(17.6 6.6) rotate(48)">${cut("M-3.2 4.8V-2.6L0-7L3.2-2.6V3.2L1.1 5.4L-1 2.8Z")}</g>`, title: "Disarmed" },
  // Her Highness's: what her line has made her hits harder by, in the middle of her leap; and the Block she takes, in a grab (an open hand under it gives).
  interest: { svg: `<circle cx="12" cy="3.600" r="2.700" fill="currentColor"/>` + cut("M9.800 7h4.400l.8 5.200h-6ZM6.200 11.200h11.600l1.700 3H4.500Z") + strip("M1.500 17.500Q7.500 16.800 12 14.200Q16.500 16.800 22.500 17.500", 3.200) + strip("M3.200 5.200Q6.500 9 10.500 8.600M20.800 5.200Q17.500 9 13.500 8.600", 2.200), title: "Her Line" },
  "no-guard": { svg: struck(look("shield")), title: "Takes all your Block first" },
  collect: { svg: `<g transform="translate(6.6 12) scale(.62)"><path fill-rule="evenodd" d="${icons["shield"]}" fill="currentColor"/></g>` + LESS, title: "Takes your Block" },
  marked: { svg: `<g transform="translate(12.5 10.5) rotate(-36)">${cut("M-11.5-4.2h3.6l1.8 2H6.1l1.8-2h3.6L8.3 1.2H-8.3ZM-7.4 1.8h4v3.6h-4ZM3.4 1.8h4v3.6h-4Z")}</g>` + strip("M1 22.3H23", 2), title: "Off Balance" },
  aim: { svg: ring(12, 12, 6.8, 3.4) + cut("M10.3.5h3.4v6h-3.4ZM10.3 17.5h3.4v6h-3.4ZM.5 10.3h6v3.4h-6ZM17.5 10.3h6v3.4h-6Z"), title: "Aim" },
  // Two alike, and the second struck out.
  heckled: { svg: cut("M6 5.500L11.500 12 6 18.500 .5 12ZM18 5.500L23.500 12 18 18.500 12.500 12Z") + `<path d="M12.800 19.500L23.200 4.500" stroke="${SIGN_RED}" stroke-width="3" stroke-linecap="round"/>`, title: "Seen Before" },
  // It goes down: the same card again counts for less.
  stale: { svg: strip("M1.2 4.2L8 11L12.6 6.8L19 14", 3.8) + cut("M23.2 10.5V21.5H12.2Z"), title: "Stale" },
  // A wheel from the side, worn flat where it was slid on: the tread, and the end of the axle in its bearing.
  wheel: { svg: cut("M12 .6A11.400 11.400 0 1 0 19.500 20.600L22.900 15.300A11.400 11.400 0 0 0 12 .6ZM12 6.200A5.800 5.800 0 1 1 12 17.800 5.800 5.800 0 1 1 12 6.200Z") + dot(12, 12, 3), title: "Round" },
  // A card fewer in the hand she is about to be dealt.
  shorthanded: { svg: `<g transform="translate(-.4 -1.5) scale(.84)">${FAN}</g>` + FEWER, title: "Shorthanded" },
  // His lifting magnet on its cable, and her board on it.
  framed: { svg: strip("M12 0V4", 2.200) + cut("M5 3.500h14l2.500 6.500h-19Z") + board(15), title: "Stuck to Him" },
  // The undercity's (line/habits.ts), and the bosses': a belly half full, a number struck out, a kind of trick forbidden, a card on its way out of her hand.
  fat: { svg: cut("M10 1c4.5 5.8 7.5 9.5 7.5 13.5a7.5 7.5 0 0 1-15 0C2.5 10.5 5.5 6.8 10 1ZM5.7 14.5a4.3 4.3 0 0 0 4.3 4.3v-2.5a1.8 1.8 0 0 1-1.8-1.8ZM19.7 3.5c1.9 2.4 3 4 3 5.5a3 3 0 0 1-6 0c0-1.5 1.1-3.1 3-5.5Z"), title: "Hot Fat" },
  falls: { svg: cut("M.8 20.9H23.2V23.7H.8ZM8 15.2H14L18.2 5.6L21.2 7L16.5 19.5H8Z") + dot(4, 16.2, 3.3) + strip("M16.8 18.6L22.8 12.4", 2.8), title: "Goes Down" },
  gets_up: { svg: cut("M.8 20.8H23.2V23.6H.8ZM5.5 8.4H11.5L12 12.6L9.7 13.4L15 15V20H11.8V17.2L6.5 16.5L5.8 18.8H2V16L4.2 15.6ZM18.4 1.4L23.6 7.2H20.1V14H16.7V7.2H13.2Z") + dot(8.2, 4.2, 3.2), title: "Gets Back Up" },
  // The best landing he has seen.
  seen: { svg: cut("M.6 12Q6 4 12 4T23.4 12Q18 20 12 20T.6 12ZM12 6.6A5.4 5.4 0 1 0 12 17.4A5.4 5.4 0 1 0 12 6.6Z") + dot(12, 12, 2.9), title: "Seen Better" },
  // A tick's belly, half full: it drinks the turns she has ridden on.
  up_late: { svg: ring(12, 14, 6.9, 2.2) + cut("M6.6 14.300h10.800a5.400 5.400 0 0 1-10.800 0ZM9.500 6.400L10.300 2.600L11.200 4.200H12.800L13.700 2.600L14.500 6.400Z") + strip("M5.900 10L2.300 7.300M4.700 14H1M5.900 18L2.300 21M18.100 10l3.600-2.700M19.300 14H23M18.100 18l3.600 3", 1.8), title: "Filling Up" },
  hush: { svg: cut("M3.500 1h17v22h-17ZM8 5V12.800h5.200a1.900 1.900 0 0 1 0 3.800H8V19.400h5.400a4.700 4.700 0 0 0 0-9.400H10.900V7.800H16V5Z") + `<path d="M1.500 18.500L22.500 5.500" stroke="${SIGN_RED}" stroke-width="3.200" stroke-linecap="round"/>`, title: "Scores Nothing" },
  ...NO,
  ...NETTED,
  // ---- what a place's rule does ----
  spares: { svg: splashed(true), title: "Doesn't hit you" },
  strikes: { svg: MARKS.strikes, title: "Hits them" },
  over: { svg: MARKS.over, title: "The fight is over" },
  // Somebody, head and shoulders, struck out: the man in his door is a blot under the red.
  nobody: { svg: struck(dot(12, 5, 4.4) + cut("M2.5 23.6V17A6 6 0 0 1 8.5 11H15.5A6 6 0 0 1 21.5 17V23.6Z")), title: "Nobody else comes in" },
  "no-trick": { svg: struck(TRICK), title: "Not here" },
  heavier: { svg: cut("M2.500 1.500h19v10.500h-19Z") + strip("M12 12V23", 3.8), title: "Heavier" },
  lighter: { svg: cut("M6 9.500h12v6.500h-12Z") + strip("M12 16V23", 2.6), title: "Lighter" },
  eaten: { svg: cut("M4.500 12.500h15V23h-15ZM12 .6L18 7H13.900V11H10.100V7H6Z"), title: "Taken next" },
  worm: { svg: strip("M2 20.5c3-5 5.5-4.5 7 0 1.2 3 5.5 2 6-2 .4-3.5-3-6-2-10 .9-3.7 4-5 7.5-5", 4.6) + dot(20.3, 3.7, 2.7), title: "Eaten for good if you play it first" },
  put_by: { svg: cut("M5.3.6H18.7A2 2 0 0 1 20.7 2.6V21.4A2 2 0 0 1 18.7 23.4H5.3A2 2 0 0 1 3.3 21.4V2.6A2 2 0 0 1 5.3.6ZM7 4.6V7L10.5 12L7 17V19.4H17V17L13.5 12L17 7V4.6Z"), title: "Left in your hand, it waits, and goes off once more for every turn it does" },
  stamped: { svg: cut("M12 .8C16.800 .8 20.600 8 20.600 14.200A8.600 9 0 0 1 3.400 14.200C3.400 8 7.200 .8 12 .8ZM3.700 11.600L7.400 14.500L10.200 11L13.600 14.900L16.600 11.400L20.300 13.900V16.300L16.800 14.100L13.600 17.800L10.200 13.900L7.500 17.200L3.500 14.300Z"), title: "It hatched into this: it costs nothing" },
  chip: { svg: `<g transform="translate(11 12.5) rotate(-8)">${cut("M-9.5-10.5L-1-10.5L-2.5-6L.5-2.5L-2.5 1.5L-.5 5L-2.5 9.5H-9.5Z")}</g><g transform="translate(13 12.5) rotate(8)">${cut("M1.5-10.5H9.5V9.5H.5L2.5 5L.5 1.5L3.5-2.5L.5-6Z")}</g>`, title: "Out of the Wood Chipper: one free play, then it's gone" },
  whistled: { svg: STOP, title: "Whistled" },
  // ---- intents, by the parties' wants and acts ----
  whistle: { svg: STOP, title: "Whistle" },
  armour: { svg: look("shield"), title: "Block" },
  mend: { svg: cut("M8.7 1.5h6.6v7.2h7.2v6.6h-7.2v7.2H8.7v-7.2H1.5V8.7h7.2Z"), title: "Mend" },
  cue: { svg: [[7.4, 7.4], [16.4, 16.4]].map(([x, y]) => `<g transform="translate(${x} ${y}) scale(.66) translate(-12 -12)">${HIT}</g>`).join(""), title: "Hit, twice if you ride" },
  fee: { svg: cut("M1.5 2h15v9.5a7 7 0 0 0-6 9.5h-9ZM4.5 5.5v2.4h9V5.5ZM4.5 10v2.4h5V10ZM17 13a5.3 5.3 0 1 0 0 10.6A5.3 5.3 0 1 0 17 13ZM17 15.9a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 1 1 0-4.8Z"), title: "Fee" },
  sign: { svg: cut("M16.5.8l5.3 3.7-8.5 12.7L7 19.5l.8-6.5ZM1.5 20h15v3h-15Z"), title: "Sign here" },
  heave: { svg: look("heave"), title: "Heave" },
  first: { svg: cut("M6.5 5.5L12.5 1H16v15h-5V7.5l-2.5 1.8ZM3 18.5h18V22.5H3Z"), title: "At the front" },
  letter: { svg: THINGS.letter!, title: "Bad news" },
  // The Pay Wagon pays its own health for each Trooper it calls (T7 r2, looker-rules 3: the call drew a question mark):
  // a minus before a cracked heart, so it never reads as a heal (T7 r6, first-timer 8: a plain heart and 13 read as one).
  // Scout the Spot: a look at the draw pile (T7 r2, looker-rules 6: it wore the Block shield).
  scout: { svg: ring(9.5, 9.5, 6.7, 3.6) + cut("M13.5 16.3l2.8-2.8 7 7-2.8 2.8Z"), title: "Look" },
  // ---- a hit that is more than a hit: it takes coin where it gets through, and it hits once for every trick she played ----
  hit_coin: { svg: hitWith(look("coin")), title: "Hit, and takes coin" },
  penance: { svg: `<g transform="rotate(8 12 12)">${cut("M4 .7H20V23.3H4Z")}</g><g transform="translate(12 12) scale(.62) translate(-12 -12)">${HIT}</g>`, title: "Hit for each trick" },
  // ---- the map: each kind of stop, and each spot's shape ----
  fight: { svg: STOP_SIGNS.fight, title: "Fight" },
  hard: { svg: STOP_SIGNS.hard, title: "Hard fight" },
  stash: { svg: STOP_SIGNS.stash, title: "Stash" },
  shop: { svg: STOP_SIGNS.shop, title: "Shop" },
  boss: { svg: STOP_SIGNS.boss, title: "Boss" },
  stairs: spot("stairs", "Stairs"),
  rail: spot("rail", "Rail"),
  ledges: spot("ledges", "Ledges"),
  bowl: spot("bowl", "Bowl"),
  ramp: spot("ramp", "Ramp"),
  gap: spot("gap", "Gap"),
  floor: spot("floor", "Floor"),
};

/**
 * The shell's defaults beside the closed list, and the names the look's symbols stand for (packet-vigil.md section 14,
 * the graphics lane's): `grab` for Hands (the art pose keeps the word), and the look's `rattled` and `slowed` chips,
 * which no status of the pack wears since T4 r4 (the next screen stage brings the look's chips to the pack's).
 */
const MORE: Readonly<Record<"unread" | "left" | "turns" | "grab" | "rattled" | "slowed", G>> = {
  unread: { svg: UNKNOWN, title: "Hidden" },
  left: { svg: cut("M1.5 14.5L9.5 7.5 7 5l9-2-2 9-2.3-2.3L4.5 18.5ZM18.5 2h4v20h-4Z"), title: "Left behind" },
  turns: { svg: cut(DISC + "M10.3 5v7.8l5.3 3.7 1.9-2.8-3.8-2.6V5Z"), title: "Turns to wait" },
  grab: { svg: kind("hands"), title: "Hands" },
  rattled: { svg: look("rattled"), title: "Rattled" },
  slowed: { svg: look("slowed"), title: "Slowed" },
};

/** A party's face, as each stop of its fights wears it on the map (packet section 5). Each the trope's own head. */
const FACE: { readonly [P in PartyId]: string } = {
  // a round pot helmet with a brim over a face
  conscripts: cut("M12 1.5c5.5 0 9 3.5 9 8.5h2v3H1v-3h2c0-5 3.5-8.5 9-8.5ZM5.5 14.5h13V17q-1 5.5-6.5 5.5T5.5 17Z"),
  // a plain peaked cap
  officers: cut("M3.5 9C4 3.5 7.5 1.5 12 1.5S20 3.5 20.5 9v3.5H1l2.5-2ZM5.5 14h13v2.5q-1 6-6.5 6t-6.5-6Z"),
  // a tall starched headdress, two stiff wings
  nuns: cut("M1.5 1.5L12 6.5 22.5 1.5 19 13H5ZM6.5 14.5h11q0 5-5.5 5t-5.5-5ZM3 23q9-4.5 18 0Z"),
  // a sooty hood with two round lenses in it
  priests: cut("M12 .8c6 4 9.5 13 9 22H3C2.5 13.8 6 4.8 12 .8ZM8.600 10.200a2.900 2.900 0 1 0 0 5.800 2.900 2.900 0 1 0 0-5.800ZM15.400 10.200a2.900 2.900 0 1 0 0 5.800 2.900 2.900 0 1 0 0-5.800Z") + dot(8.600, 13.100, 1.200) + dot(15.400, 13.100, 1.200),
  // a smooth bell helm with no face
  knights: cut("M10.5.5h3v2.2c4 .6 6 3.5 6 7.3v8l2.5 5H2l2.5-5v-8c0-3.8 2-6.7 6-7.3Z"),
  // a blank steel skull with one dark slit in it, on a neck of cables
  keepers: cut("M12 1c5 0 8.300 3.500 8.300 8.300v4.200L17.500 17h-11l-2.800-3.500V9.300C3.700 4.500 7 1 12 1ZM6.300 8.700v2.900h11.400V8.700Z") + strip("M8.500 18.200V23M12 18.200V23M15.500 18.200V23", 1.900),
  // a wide jaw of square teeth
  brutes: cut("M12 1.5c6 0 9.5 3.5 9.5 7.5v3h-19V9c0-4 3.5-7.5 9.5-7.5ZM6.5 6v3h3.2V6ZM14.3 6v3h3.2V6ZM1.5 13.5h4v3h3v-3h2v3h3v-3h2v3h3v-3h4V19q-1 3.5-5 3.5h-11q-4 0-5-3.5Z"),
  // a pale crawling thing
  swarm: cut("M12 6.5c4.5 0 6.5 2.5 6.5 5.5s-2 5.5-6.5 5.5S5.5 15 5.5 12 7.5 6.5 12 6.5Z") + strip("M8.5 8.5L4 3M15.5 8.5L20 3M8.5 15.5L4 21M15.5 15.5L20 21M6 12H.5M18 12h5.5", 2.8),
  // a skater the price landed on
  debtors: board(18, 3, 21) + cut("M8.5 8.2h7l1.8 6.6H6.7Z") + dot(12, 4.2, 3.3) + crack("M12.5 8.2l-1.5 2.3 2 1.5-1.2 2.6", 1.1),
  // a licence with a seal as big as a plate
  privateers: cut("M4 .8h16v13.700H4ZM6.800 3.600v1.800h10.400V3.600ZM6.800 7.200V9h10.400V7.200ZM6.800 10.800v1.800h5.600v-1.800Z") + cut("M15.500 10.800a5.200 5.200 0 0 1 2.700 9.600l1.300 3-4-1.300-4 1.300 1.300-3a5.200 5.200 0 0 1 2.700-9.600ZM15.500 13.600a2.400 2.400 0 1 0 0 4.800 2.400 2.400 0 1 0 0-4.800Z"),
  // the wheels his coat is made of
  hunter: ring(7.200, 7, 4.600, 2.600) + ring(17, 7, 4.600, 2.600) + ring(12.100, 16.700, 4.900, 2.600) + dot(7.200, 7, 1.400) + dot(17, 7, 1.400) + dot(12.100, 16.700, 1.500),
  // the same skull between the two plates of a press
  troupe: cut("M.8 1h22.4v5.400H.8ZM.8 17.600h22.4V23H.8Z") + cut("M8.700 7.400h6.600l1.600 2.200v3.600l-2.200 3.400H9.300l-2.200-3.400V9.600ZM8.700 10.200v1.900h6.600v-1.900Z"),
  // a soldier's helmet in a glass case
  preserved: cut("M2.5 1h19v18.500h-19ZM5.300 3.800v12.900h13.400V3.800Z") + cut("M12 6.300c2.900 0 4.700 2 4.700 5h1v1.900H6.300v-1.900h1c0-3 1.800-5 4.700-5Z") + cut("M.8 20.500h22.400V23H.8Z"),
  // a great helm split down its middle by the gods' light
  turncoats: cut("M4 1.5h16V18l-4.5 5h-7L4 18ZM6.5 8.5v3h11v-3Z") + crack("M12 2.5l-1 6 1.5 4-1 9", 1.2),
  // a high closed helm of horn with no eyeholes
  seers: cut("M12 .5C18 5 18.5 15.5 17 23H7C5.500 15.500 6 5 12 .5ZM11.200 5.500V19h1.600V5.500ZM8.200 19.800v1.500h7.600v-1.500Z"),
  undercity: UNDERCITY_SIGN,
  // curled horns over a long face, and a slot in it like a collecting box's
  collectors: cut("M6.500 9h11l-1.200 7.500-4.300 6-4.300-6ZM8.300 11.400l.6 2.300 2.400.4ZM15.700 11.400l-.6 2.300-2.400.4Z") + strip("M8 9.500C5 7.500 3.800 4.500 4.600 1.500M16 9.500c3-2 4.200-5 3.400-8", 3),
};

/** A party's name as a title: "the Levy" said as "The Levy". */
const titled = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1);

const FACES: Readonly<Record<string, G>> = Object.fromEntries((Object.keys(FACE) as PartyId[]).map((p) => [partyGlyph(p), { svg: FACE[p], title: titled(parties[p].name) }]));

/** The things of the places, each by the name its place gives it, and struck out for whoever the place's rule passes over. */
const AT: Readonly<Record<string, G>> = Object.fromEntries(Object.entries(THINGS).flatMap(([k, svg]) => { const name = THING_NAMES[k as SpotThing] ?? k.replaceAll("-", " "); return [[thingGlyph(k), { svg, title: titled(name) }], [notThingGlyph(k), { svg: struck(svg), title: "Not one of them" }]]; }));

export const glyphs: GlyphSet = { ...SHAPE, ...MORE, ...FACES, ...AT };
