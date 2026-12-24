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
import { thingGlyph } from "./place-marks.ts";
import type { GlyphName, Kind, PartyId, SpotShape } from "./shape.tsx";
import { partyGlyph } from "./shape.tsx";
import { KIND_INK, PALETTE } from "./skin.tsx";
import { godMark, icons } from "./skin/flat.ts";
import { MARKS, THINGS, struck } from "./skin/spot-things.ts";

type G = { readonly svg: string; readonly title: string };

// One make for every sign (the owner, 2026-12-23, "icons of two kinds in one row"): flat shapes cut out with a knife, in
// one weight, that are still themselves at 24 px. What is inside a shape is cut out of it (`cut`), and what is long and
// narrow is a strip with square ends, never a line drawn round something.
const cut = (d: string): string => `<path fill-rule="evenodd" d="${d}" fill="currentColor"/>`;
const strip = (d: string, w = 3.6): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;
const ring = (cx: number, cy: number, r: number, w = 3.4): string => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;
const dot = (cx: number, cy: number, r: number): string => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor"/>`;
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

/** The gods' crack through a dark ring: a Bailiff's Dues (the look's chip). */
const dues = `<g transform="translate(12 12) scale(0.76)"><path fill-rule="evenodd" d="${icons["dues"]}" fill="${PALETTE.pitch}" stroke="${PALETTE.violet}" stroke-width="2"/><path d="M-4-14L1-6L-3 0L3 4L1 14" fill="none" stroke="${PALETTE.violet}" stroke-width="4"/><path d="M-4-14L1-6L-3 0L3 4L1 14" fill="none" stroke="${PALETTE.pitch}" stroke-width="1.45"/></g>`;

/** A skate spot's shape, drawn as the symbol of the kind it helps (the pack's `SHAPE_KIND`; LN617, LN638). */
const spot = (shape: SpotShape, title: string): G => ({ svg: kind(SHAPE_KIND[shape]), title });

/** A kind of trick that is not to be done: Old No's sign. */
const NO = Object.fromEntries(KINDS.map((k) => [`no-${k}`, { svg: struck(kind(k)), title: `No ${k === "hands" ? "Hands" : `${k}s`}` }])) as { readonly [K in Kind as `no-${K}`]: G };

/** A god's name as a title, the story's (bible `gods`): "the Carver" said as "The Carver". */
const godTitle = (k: keyof typeof gods): string => `${gods[k].name.charAt(0).toUpperCase()}${gods[k].name.slice(1)}`;

/** A skateboard deck seen side-on, its two wheels under it. */
const board = (y = 14, x0 = 4, x1 = 20): string => cut(`M${x0 - 1.5} ${y - 3}h3.6l1.8 2H${x1 - 3.9}l1.8-2h3.6l-3.2 5.4H${x0 + 1.7}ZM${x0 + 2.6} ${y + 3}h3.4v3h-3.4ZM${x1 - 6} ${y + 3}h3.4v3H${x1 - 6}Z`);

/** What a sign strikes out as well as shows. */
const UNKNOWN = cut("M5.5 8.5C5.5 4 8.2 1.5 12.2 1.5c4 0 6.8 2.4 6.8 6 0 4-4.7 5-4.7 8h-4.6c0-5 4.6-5.3 4.6-7.7 0-1.3-.9-2.1-2.2-2.1-1.5 0-2.3 1-2.3 2.8ZM9.7 17.8h4.6v4.7H9.7Z");
const LANDS = cut("M10 1h4v6h4l-6 6.5L6 7h4Z") + board(17);
const HIT = look("sword"), TRICK = board(13), ARRIVE = cut("M.5 9.8h8.5V4.5l8.5 7.5-8.5 7.5v-5.3H.5ZM19.5 2.5h4v19h-4Z");
const WRENCH = cut("M22.3 6.2l-4.6 4.3-3.2-.9-.9-3.2L18 1.7C14.5.6 10.9 2.3 9.6 5.5c-.5 1.3-.5 2.6-.2 3.9L1.8 17v5.2H7l7.6-7.6c1.3.4 2.7.3 3.9-.2 3.2-1.3 4.9-4.7 3.8-8.2Z");
/** A card with nothing on it. */
const CARD = cut("M5.3.6H18.7A2 2 0 0 1 20.7 2.6V21.4A2 2 0 0 1 18.7 23.4H5.3A2 2 0 0 1 3.3 21.4V2.6A2 2 0 0 1 5.3.6ZM7 4.3V19.7H17V4.3Z");
/** One of theirs, from the front; and one of the worst of them, his spikes round him. */
const HEAD = "M12 1C5.8 1 2.6 5 2.6 10.5V15L5.4 17.2V23H18.6V17.2L21.4 15V10.5C21.4 5 18.2 1 12 1ZM5.8 9.8L10.7 12.4V15.6H7.6ZM18.2 9.8L13.3 12.4V15.6H16.4Z";
const HARD = `<g transform="translate(12 15.2) scale(.74) translate(-12 -12)">${cut(HEAD)}</g>` + cut("M10.2 5.7L12 .3L13.8 5.7ZM4.8 9.6L2.9 2.5L8.3 6.5ZM19.2 9.6L21.1 2.5L15.7 6.5ZM3.2 14.8L.2 9.3L3.7 10.6ZM20.8 14.8L23.8 9.3L20.3 10.6Z");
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
  relic: { svg: look("parts"), title: "Board part" },
  guard: { svg: look("shield"), title: "Block" },
  hit: { svg: HIT, title: "Hit" },
  arrive: { svg: ARRIVE, title: "Comes in" },
  flee: { svg: dot(16.2, 3.6, 3) + strip("M14 7.8L10.3 14L15.6 17.2L13.8 23.2M10.8 13.2L7.6 18.6H1M13.4 8.4L17.4 12.2L22.6 10.6M14.4 8.6L8 7.6L4.8 11.8", 3.2), title: "Leaves" },
  junk: { svg: cut("M3.5 8L9 2.5l7 1 5 4.5 1 6.5-4.5 6-7 1.5-6.5-3.5L1.5 13ZM7.5 9.5l5.5 1.8-.8 2.2-5.5-1.8ZM15 6.5l2.3-.5.9 5.5-2.3.5ZM9.5 16.5l6-1.2.5 2.2-6 1.2Z"), title: "Junk" },
  act: { svg: cut("M12 7l5 5-5 5-5-5ZM10.2.8h3.6v4.7h-3.6ZM10.2 18.5h3.6v4.7h-3.6ZM.8 10.2h4.7v3.6H.8ZM18.5 10.2h4.7v3.6h-4.7Z"), title: "Acts" },
  upgrade: { svg: WRENCH, title: "Fix a card" },
  rest: { svg: cut("M.8 5h3.7v9h18.7v8h-3.7v-3.5h-15V22H.8ZM6 8.5h6V12.5H6ZM14.5 1.5h8v2.7l-4.2 4.3h4.2v2.8h-8.3V8.6l4.3-4.3h-4Z"), title: "Rest" },
  prize: { svg: cut("M1.5 7h9v4.5h-9ZM13.5 7h9v4.5h-9ZM3 13h7.5v9.5H3ZM13.5 13H21v9.5h-7.5ZM11.5 5.8L4 5.5 6.5 1ZM12.5 5.8l7.5-.3L17.5 1Z"), title: "Prize" },
  last: { svg: cut("M2.5 1.5h4v21h-4ZM8 2.5h15l-4.5 5.5 4.5 5.5H8Z"), title: "Last fight" },
  unknown: { svg: UNKNOWN, title: "Unknown" },
  elite: { svg: HARD, title: "Hard fight" },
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
  otherkind: { svg: KINDS.map((k, i) => `<path d="M12 4.5A7.5 7.5 0 0 1 19.5 12" fill="none" stroke="${KIND_INK[k]}" stroke-width="4.5" transform="rotate(${i * 90} 12 12)"/>`).join(""), title: "Any other kind" },
  plain: { svg: CARD, title: "Plain card" },
  // LN600: Grip is a count of its own beside the bar, a closed fist; no gods' light (it is no blessing).
  grip: { svg: look("grip"), title: "Grip" },
  // Whoever comes at her, and which way (the owner's sheet, 2026-12-24).
  closing: { svg: dot(17.6, 5.2, 2.7) + cut("M13.4 22V11.6q0-2.6 2.6-2.6h3.2q2.6 0 2.6 2.6V22h-3v-6h-2.4v6z") + cut("M10.6 8.6v3.2H11v3H10.6v3.2L2 13.3z"), title: "Closing in" },
  held: { svg: cut("M1.5 1.5h21V5.5h-21ZM10.5 5.5h3v3.5h-3Z" + burst(7, 7.2, 3.2, 12, 15.6)), title: "Hanging" },
  decay: { svg: cut("M1.5 2h21v5h-21ZM4 10h4v4H4ZM11 11.5h4v4h-4ZM17.5 9.5h3.5V13h-3.5ZM7 17.5h3.5V21H7ZM15.5 18.5h3v3h-3Z"), title: "Decay" },
  wipeout: { svg: `<g transform="matrix(1 0 0 -1 0 13)">${board(6.5, 3, 21)}</g>` + cut(burst(7, 6.8, 3, 12, 16.8)), title: "Wipe-out" },
  ultimate: { svg: cut(burst(5, 12, 5.2, 12, 12.8)), title: "Ultimate" },
  land: { svg: LANDS, title: "Land" },
  "no-land": { svg: struck(LANDS), title: "No landing yet" },
  // Two sorts of card that hit her at the Last Park: one that comes down with the board, and those still in her hand.
  landed: { svg: cut("M5.5.5h13v13.5h-13ZM10.3 2.5v4H7.5L12 11.5l4.5-5h-2.8v-4Z") + board(18.3), title: "Cards you land" },
  inhand: { svg: cut("M8.7 2.5h6.6v18H8.7ZM.8 7.5L6.9 5.3v14.9l-2.3.8ZM23.2 7.5l-6.1-2.2v14.9l2.3.8Z"), title: "Cards in your hand" },
  ride: { svg: look("ride"), title: "Ride on" },
  "no-ride": { svg: struck(look("ride")), title: "No riding on" },
  skate: { svg: board(6, 1, 16) + board(17.5, 8, 23), title: "Skate with her" },
  // The Last Park's crowd: three of them, arms up.
  crowd: { svg: cut("M1.2 13.8h6v8.7h-6ZM16.8 13.8h6v8.7h-6ZM8.3 11h7.4v11.5H8.3Z") + dot(4.2, 11, 2.2) + dot(19.8, 11, 2.2) + dot(12, 7.5, 2.7) + strip("M9.5 12.5L6.8 1.5M14.5 12.5L17.2 1.5", 2.6), title: "The crowd" },
  // The Pay Wagon's men: a crowbar, for the plate a man she stops tears off it.
  plate: { svg: strip("M5 20.5L15.5 7.5q2.2-2.7 4.7-1.2 2.3 1.6.8 5", 4) + cut("M.8 17.5l3-2.6 6.7 5.9-3 2.7Z"), title: "Tears a plate off" },
  sand: { svg: cut("M.8 22.5L8.5 13h7l7.7 9.5ZM10.3 2h3.4v3.4h-3.4ZM4.5 5h3v3h-3ZM16.5 5.5h3v3h-3ZM10.3 8.3h3.4v3.2h-3.4Z"), title: "Sand" },
  seized: { svg: cut("M3 10h18v12.5H3ZM10.3 13.5v5.5h3.4v-5.5Z") + strip("M7 11V7.5a5 5 0 0 1 10 0V11", 3.6), title: "Takes a trick" },
  // A trick of hers in somebody's fist: he has it until he falls. And whoever stands where no landing comes: a man behind a wall.
  kept: { svg: `<g transform="translate(13.5 8) rotate(12)">${cut("M-6-7.5H6V3H-6ZM-3.2-4.8V.2H3.2V-4.8Z")}</g><g transform="translate(11 17) scale(.7) translate(-12 -12)">${look("grip")}</g>`, title: "Seized" },
  unreached: { svg: dot(12, 4.9, 4.3) + cut("M4.6 11.8Q5.2 9.8 8 9.8H16Q18.8 9.8 19.4 11.8ZM.8 13.2H11V17.3H.8ZM13 13.2H23.2V17.3H13ZM.8 19.2H5.6V23.3H.8ZM7.6 19.2H16.4V23.3H7.6ZM18.4 19.2H23.2V23.3H18.4Z"), title: "Out of reach" },
  // Over a foe its two halves stand side by side (does.tsx).
  fixed_card: { svg: `<g transform="translate(-2 -2) scale(.86)">${look("cards")}</g><g transform="translate(12.5 12.5) scale(.5)">${WRENCH}</g>`, title: "A fixed card" },
  // ---- the gods: a debt is a crack, each gift its own mark edged in their light ----
  debt: { svg: dot(12, 12, 10.8) + crack("M8 3.5l3.5 5-3 3.5 4.5 4-2 5"), title: "Debt" },
  // ---- the gods: each one's mark is its kind's symbol cut as their crack (LN624, LN617) ----
  "god-spin": { svg: god("spin"), title: godTitle("spin") },
  "god-grind": { svg: god("grind"), title: godTitle("grind") },
  "god-hands": { svg: god("hands"), title: godTitle("hands") },
  "god-flip": { svg: god("flip"), title: godTitle("flip") },
  // ---- statuses on a foe, and her marks ----
  dues: { svg: dues, title: "Dues" },
  grows: { svg: cut("M8.5 1.8h13.7v13.7h-4.8V10L5.3 22.1 1.9 18.7 14 6.6H8.5Z"), title: "Next time" },
  grabbed: { svg: `<g transform="translate(12.5 6.8) scale(.625) translate(-12 -12)">${look("hands")}</g>` + cut("M9.5 20.6H16V23.8H9.5ZM1 12.8H20.3A1.7 1.7 0 0 1 20.3 16.2H7.5V16.9H20.3A1.7 1.7 0 0 1 20.3 20.1H3.5L1 17.5Z"), title: "Grabbed" },
  roped: { svg: `<path d="M1.5 6.5H22.5V10H20V21H16.4V10H7.6V21H4V10H1.5Z" fill="${KIND_INK.grind}"/>` + strip("M10.6 1.5V3.6C10.6 6.2 15.4 5.8 15.4 8.5S8.6 10.5 8.6 13.3S15.4 15.2 15.4 18V23", 3), title: "Roped" },
  // The Lantern Men's lamp (2 harder for each blessing she holds) and the Oathless's broken oath (3 harder for each debt).
  lantern: { svg: cut("M9.5.8h5v2.7h-5ZM5 4.5h14l1.5 3.2h-17ZM5.5 9h13v9.5h-13ZM3.5 19.8h17V23h-17Z") + crack("M12 10.8v5.4", 1.4), title: "Lantern" },
  oath: { svg: LINK(6.7) + LINK(17.3) + strip("M9 9L15 15", 3), title: "Oath" },
  // What it would have hit with, broken: its deed is off this turn.
  yanked: { svg: cut("M3 14.2H16.6V17.4H3ZM8.1 17.4H11.5V23.4H8.1ZM6.6 14.2V8.6L8.9 10.6L10.9 7.7L13 9.7V14.2Z") + `<g transform="translate(17.6 6.6) rotate(48)">${cut("M-3.2 4.8V-2.6L0-7L3.2-2.6V3.2L1.1 5.4L-1 2.8Z")}</g>`, title: "Disarmed" },
  // The Receiver's: what its hits have grown by; and a hand under the Block it takes.
  interest: { svg: cut("M17.5 1.5h4.8L6.5 22.5H1.7Z") + ring(6, 6.5, 3.3, 3.2) + ring(18, 17.5, 3.3, 3.2), title: "Interest" },
  collect: { svg: cut("M6.5.8h11v6.4c0 3.5-2.8 5.3-5.5 6.3-2.7-1-5.5-2.8-5.5-6.3ZM.8 15.8h6l4 1.6h4.7v2.3h-4.7H16l5.5-4.2 1.8 1.9-6.8 5.8H.8Z"), title: "Takes your Block" },
  marked: { svg: `<g transform="translate(12.5 10.5) rotate(-36)">${cut("M-11.5-4.2h3.6l1.8 2H6.1l1.8-2h3.6L8.3 1.2H-8.3ZM-7.4 1.8h4v3.6h-4ZM3.4 1.8h4v3.6h-4Z")}</g>` + strip("M1 22.3H23", 2), title: "Off Balance" },
  // A critic's cross through the trick she did twice; a trick of hers behind glass.
  aim: { svg: ring(12, 12, 6.8, 3.4) + cut("M10.3.5h3.4v6h-3.4ZM10.3 17.5h3.4v6h-3.4ZM.5 10.3h6v3.4h-6ZM17.5 10.3h6v3.4h-6Z"), title: "Aim" },
  heckled: { svg: cut("M1.5 2.5h21v14.5H12L6 22.5V17H1.5Z") + crack("M8.5 7l7 5.5M15.5 7l-7 5.5", 1.8), title: "Heckled" },
  // The same again: a ditto.
  stale: { svg: cut("M7.5 3h5.2L7.2 21H2ZM16.8 3H22l-5.5 18h-5.2Z"), title: "Stale" },
  // A card gone out of the hand she is about to be dealt.
  shorthanded: { svg: cut("M1.5 2.5h12v19h-12ZM15.8 10h7.7v4h-7.7Z"), title: "Shorthanded" },
  framed: { svg: THINGS.frame!, title: "Framed" },
  // The Management's (line/habits.ts): a clock past bedtime, worms, a finger on lips, a kind of trick forbidden, a bite gone from a card.
  fat: { svg: cut("M10 1c4.5 5.8 7.5 9.5 7.5 13.5a7.5 7.5 0 0 1-15 0C2.5 10.5 5.5 6.8 10 1ZM5.7 14.5a4.3 4.3 0 0 0 4.3 4.3v-2.5a1.8 1.8 0 0 1-1.8-1.8ZM19.7 3.5c1.9 2.4 3 4 3 5.5a3 3 0 0 1-6 0c0-1.5 1.1-3.1 3-5.5Z"), title: "Hot Fat" },
  falls: { svg: cut("M.8 19.3h22.4V23H.8ZM8.8 12.5L14 6.5l3 1.5 6 9.5H8.8Z") + dot(4.3, 14.3, 3.5), title: "Goes Down" },
  gets_up: { svg: cut("M12 .8l9 9.2h-5.7v6.5H8.7V10H3ZM2 18.8h20V22.8H2Z"), title: "Gets Back Up" },
  // The best landing he has seen.
  seen: { svg: cut("M.6 12Q6 4 12 4T23.4 12Q18 20 12 20T.6 12ZM12 6.6A5.4 5.4 0 1 0 12 17.4A5.4 5.4 0 1 0 12 6.6Z") + dot(12, 12, 2.9), title: "Seen Better" },
  // How many turns she has ridden on, which he counts.
  up_late: { svg: cut("M13.6.9A11.3 11.3 0 1 0 23.1 14.8A9.2 9.2 0 0 1 13.6.9ZM19 1.2L20.2 4.4L23.4 5.6L20.2 6.8L19 10L17.8 6.8L14.6 5.6L17.8 4.4Z"), title: "Up Late" },
  worms: { svg: strip("M1.5 6q3.5-5 7 0t7 0 7 0M1.5 13q3.5-5 7 0t7 0 7 0M1.5 20q3.5-5 7 0t7 0 7 0", 3.3), title: "Worms" },
  hush: { svg: cut("M1 13.5C3.5 9 6 7.5 8.5 8v12C5.5 19.5 3 17.3 1 13.5ZM23 13.5C20.5 9 18 7.5 15.5 8v12c3-.5 5.5-2.7 7.5-6.5ZM10 3q2-3 4 0v20h-4Z"), title: "Shh" },
  ...NO,
  // ---- what a place's rule does ----
  spares: { svg: struck(HIT), title: "Doesn't hit you" },
  strikes: { svg: MARKS.strikes, title: "Hits them" },
  over: { svg: MARKS.over, title: "The fight is over" },
  nobody: { svg: struck(ARRIVE), title: "Nobody else comes in" },
  "no-trick": { svg: struck(TRICK), title: "Not here" },
  eaten: { svg: cut("M2.5 2h9.3a3.4 3.4 0 0 0 2 5 3.4 3.4 0 0 0 3.7 4.2 3.2 3.2 0 0 0 3.5 1.3V22.5H2.5ZM16 1.5h3.2v3.2H16ZM20 6h3v3h-3Z"), title: "Eaten next" },
  worm: { svg: strip("M2 20.5c3-5 5.5-4.5 7 0 1.2 3 5.5 2 6-2 .4-3.5-3-6-2-10 .9-3.7 4-5 7.5-5", 4.6) + dot(20.3, 3.7, 2.7), title: "Eaten for good if you play it first" },
  put_by: { svg: cut("M1.5 10h21v12.5h-21ZM10.3 11.5v3.8H7.2L12 20.8l4.8-5.5h-3.1v-3.8ZM5 2h14l3 6H2Z"), title: "Left in your hand, it waits, and goes off once more for every turn it does" },
  stamped: { svg: cut("M8 1h8v4l-1.5 5.5H21V16H3v-5.5h6.5L8 5ZM2 18.5h20V22.5H2Z"), title: "Turned into this by the Inspector: it costs nothing" },
  chip: { svg: cut("M.8 1.5h22.4L18 9.5H6ZM6 11h12l-2 4.8-2-2.6-2 3.3-2-3.3-2 2.6ZM4.5 17.5h3.3v3.3H4.5ZM10.3 19h3.4v3.5h-3.4ZM16.3 17.5h3.2v3.3h-3.2Z"), title: "Out of the Wood Chipper: one free play, then it's gone" },
  whistled: { svg: cut("M.8 9h13a6.5 6.5 0 1 1-6.3 8H.8ZM13.8 13a2.6 2.6 0 1 0 0 5.2 2.6 2.6 0 1 0 0-5.2Z") + strip("M14 6.5l2-5M18.5 8l4-3.5M20.5 12l3.5-.5", 2.6), title: "Whistled" },
  // ---- intents, by the parties' wants and acts ----
  whistle: { svg: cut("M.8 6h14a8 8 0 1 1-7.7 10.3H.8ZM14.8 11a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 1 0 0-6.6Z"), title: "Whistle" },
  armour: { svg: look("shield"), title: "Block" },
  mend: { svg: cut("M8.7 1.5h6.6v7.2h7.2v6.6h-7.2v7.2H8.7v-7.2H1.5V8.7h7.2Z"), title: "Mend" },
  cue: { svg: hitWith(look("ride")), title: "Hit, twice if you ride" },
  fee: { svg: cut("M1.5 2h15v9.5a7 7 0 0 0-6 9.5h-9ZM4.5 5.5v2.4h9V5.5ZM4.5 10v2.4h5V10ZM17 13a5.3 5.3 0 1 0 0 10.6A5.3 5.3 0 1 0 17 13ZM17 15.9a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 1 1 0-4.8Z"), title: "Fee" },
  net: { svg: cut("M1 2h22l-3.8 20.5H4.8ZM4 4.8l.7 3.7h3.8V4.8ZM11 4.8v3.7h2.3V4.8ZM15.8 4.8v3.7h3.5l.7-3.7ZM5.2 11l.7 3.7h2.6V11ZM11 11v3.7h2.3V11ZM15.8 11v3.7h2.5l.6-3.7ZM6.4 17.2l.5 2.7h1.6v-2.7ZM11 17.2v2.7h2.3v-2.7ZM15.8 17.2v2.7h1.5l.5-2.7Z"), title: "Net" },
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
  penance: { svg: hitWith(TRICK), title: "Hit for each trick" },
  // ---- the map: each kind of stop, and each spot's shape ----
  fight: { svg: cut(HEAD), title: "Fight" },
  hard: { svg: HARD, title: "Hard fight" },
  stash: { svg: cut("M2 12.5H20V22.5H2ZM6 15.5V19H16V15.5ZM12.6 2.6L23.3 5L22.3 9.2L11.6 6.8ZM2 9H20V11H2Z"), title: "Stash" },
  shop: { svg: cut("M3.5 1.5H7.2L5.6 8.8V10.2A2.4 2.4 0 0 1 .8 10.2V8.8ZM9.5 1.5H14.5L15.2 8.8V10.4A3.2 2.4 0 0 1 8.8 10.4V8.8ZM16.8 1.5H20.5L23.2 8.8V10.2A2.4 2.4 0 0 1 18.4 10.2V8.8ZM2.5 14.2H21.5V23H2.5ZM5 16.6V18.8H19V16.6Z"), title: "Shop" },
  boss: { svg: cut("M1.5 6L7 11.2L12 2.5L17 11.2L22.5 6L20.8 17H3.2ZM3.2 18.8H20.8V22.5H3.2Z") + dot(12, 2.6, 2) + dot(2, 5.8, 1.7) + dot(22, 5.8, 1.7), title: "Boss" },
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
  // a plain pointed hood, the face in its shadow
  priests: cut("M12 .8c6 4 9.5 13 9 22H3C2.5 13.8 6 4.8 12 .8ZM8 12v6.5q4 3 8 0V12q-4-4-8 0Z"),
  // a smooth bell helm with no face
  knights: cut("M10.5.5h3v2.2c4 .6 6 3.5 6 7.3v8l2.5 5H2l2.5-5v-8c0-3.8 2-6.7 6-7.3Z"),
  // a skull built of metal plates, its seam and rivets, under a peaked cap
  keepers: cut("M4.5 7C5.5 2.8 8.5 1 12 1s6.5 1.8 7.5 6H22v3H2V7ZM5.5 11.5h13V17l-2 2v4h-9v-4l-2-2ZM7.5 13.5v3h3.2v-3ZM13.3 13.5v3h3.2v-3Z"),
  // a wide jaw of square teeth
  brutes: cut("M12 1.5c6 0 9.5 3.5 9.5 7.5v3h-19V9c0-4 3.5-7.5 9.5-7.5ZM6.5 6v3h3.2V6ZM14.3 6v3h3.2V6ZM1.5 13.5h4v3h3v-3h2v3h3v-3h2v3h3v-3h4V19q-1 3.5-5 3.5h-11q-4 0-5-3.5Z"),
  // a pale crawling thing
  swarm: cut("M12 6.5c4.5 0 6.5 2.5 6.5 5.5s-2 5.5-6.5 5.5S5.5 15 5.5 12 7.5 6.5 12 6.5Z") + strip("M8.5 8.5L4 3M15.5 8.5L20 3M8.5 15.5L4 21M15.5 15.5L20 21M6 12H.5M18 12h5.5", 2.8),
  // a skater the price landed on
  debtors: board(18, 3, 21) + cut("M8.5 8.2h7l1.8 6.6H6.7Z") + dot(12, 4.2, 3.3) + crack("M12.5 8.2l-1.5 2.3 2 1.5-1.2 2.6", 1.1),
  // a wide plain hat and a seal on a ribbon
  privateers: cut("M1 10.5C5 8 6 7 6.5 4.5 7 2 9 1.5 12 1.5s5 .5 5.5 3C18 7 19 8 23 10.5q-11-3-22 0ZM6.5 11.5q5.5-1 11 0V14q-.5 4.5-5.5 4.5T6.5 14ZM9 19.5h6l1 4-4-1.5-4 1.5Z"),
  // a tall mask, longer than a face
  hunter: cut("M12 .5C18 5 18.5 15.5 17 23H7C5.5 15.5 6 5 12 .5ZM8.3 9v3h3V9ZM12.7 9v3h3V9Z"),
  // a painted mask with a grin under a cap of points and bells
  troupe: cut("M1 4l6 2.5L12 1l5 5.5L23 4l-3 8H4ZM4.5 13.5h15l-1 5.5-6.5 4-6.5-4ZM8 15.5q4 4 8 0Z"),
  // a great helm split down its middle by the gods' light
  turncoats: cut("M4 1.5h16V18l-4.5 5h-7L4 18ZM6.5 8.5v3h11v-3Z") + crack("M12 2.5l-1 6 1.5 4-1 9", 1.2),
  // a long mask whose eyeholes sit too high
  seers: cut("M12 .5C18 5 18.5 15.5 17 23H7C5.5 15.5 6 5 12 .5ZM8.8 4.5v3.5h2.5V4.5ZM12.7 4.5v3.5h2.5V4.5Z"),
  // a hood with worms where the face would be
  undercity: cut("M12 .8c6 4 9.5 13 9 22H3C2.5 13.8 6 4.8 12 .8ZM7 11.5l2.5 2 2.5-2 2.5 2 2.5-2v2.8l-2.5 2-2.5-2-2.5 2-2.5-2ZM7 16.7l2.5 2 2.5-2 2.5 2 2.5-2v2.8l-2.5 2-2.5-2-2.5 2-2.5-2Z"),
  // curled horns over a long face
  collectors: cut("M7 7.5h10l-1 10.5-4 4.5-4-4.5ZM8.8 10.5v3h2.2v-3ZM13 10.5v3h2.2v-3Z") + strip("M7.5 9C6.5 2.5 1 2 2.5 8.5M16.5 9c1-6.5 6.5-7 5-.5", 3.2),
};

/** A party's name as a title: "the Levy" said as "The Levy". */
const titled = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1);

const FACES: Readonly<Record<string, G>> = Object.fromEntries((Object.keys(FACE) as PartyId[]).map((p) => [partyGlyph(p), { svg: FACE[p], title: titled(parties[p].name) }]));

/** The things of the places, each by the name its place gives it. */
const AT: Readonly<Record<string, G>> = Object.fromEntries(Object.entries(THINGS).map(([k, svg]) => [thingGlyph(k), { svg, title: titled(k.replaceAll("-", " ")) }]));

export const glyphs: GlyphSet = { ...SHAPE, ...MORE, ...FACES, ...AT };
