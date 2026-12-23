// Only Skating's glyphs (packages/shell/src/game.ts `GlyphSet`; T7 r1, the look unit, 2026-12-14; brought to the kept look
// `vigil` by T7 r5's look unit, 2026-12-20): every name of shape.tsx `GLYPHS` and every party's face (`PARTY_FACES`),
// each an SVG body in a 24-unit box. A title is the word a person would say for it, a tooltip's and label mode's.
//
// The look's own symbols (client/skin/ui.ts `icons`, its kinds' `symbols` and the gods' `godMark`) are drawn under the
// client's names (packet-vigil.md section 14), so a player sees one drawing for each thing on the composed screens and
// in the played game (LN617):
// - Each kind of trick is its one symbol in its one ink (flip a halfpipe in pale blue, spin an arrow going round in pale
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
import type { GlyphName, Kind, PartyId, SpotShape } from "./shape.tsx";
import { thingGlyph } from "./place-marks.ts";
import { partyGlyph } from "./shape.tsx";
import { KIND_INK, PALETTE } from "./skin.tsx";
import { godMark, icons } from "./skin/flat.ts";
import { SIGN_RED } from "./skin/palette.ts";
import { MARKS, THINGS, struck } from "./skin/spot-things.ts";

type G = { readonly svg: string; readonly title: string };

const fill = (d: string): string => `<path d="${d}" fill="currentColor"/>`;
const pen = (d: string, w = 2.2): string => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const ring = (cx: number, cy: number, r: number, w = 2.2): string => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="currentColor" stroke-width="${w}"/>`;
const dot = (cx: number, cy: number, r: number): string => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor"/>`;
/** A shape cut out in an ink of its own, its line the current colour. */
const inked = (d: string, ink: string, w = 1.8): string => `<path d="${d}" fill="${ink}" stroke="currentColor" stroke-width="${w}" stroke-linejoin="round"/>`;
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

/** A kind of trick with the forbidding ring struck across it: Old No's sign. */
const NO = Object.fromEntries(KINDS.map((k) => [`no-${k}`, { svg: `<g transform="translate(12 12) scale(.62) translate(-12 -12)">${kind(k)}</g>` + `<g color="${SIGN_RED}">${ring(12, 12, 10, 2.8) + pen("M5 5l14 14", 2.8)}</g>`, title: `No ${k === "hands" ? "Hands" : `${k}s`}` }])) as { readonly [K in Kind as `no-${K}`]: G };

/** A strike's three short marks at a glyph's top right corner: what a hit wears beside its party's picture. */
const STRIKE = pen("M17 6.5l3-3M19 9.5l4-1M15 4.5l.5-3.5", 1.8);

/** A long blade on the end of a rifle: what the Levy hit with. */
const BAYONET = fill("M21.5 2.5l-3 7.6-7.8 7.6-4.4-4.4 7.6-7.8Z") + pen("M5.2 12.2l6.6 6.6M7.6 16.4l-5 5", 2.4);

/** A god's name as a title, the story's (bible `gods`): "the Carver" said as "The Carver". */
const godTitle = (k: keyof typeof gods): string => `${gods[k].name.charAt(0).toUpperCase()}${gods[k].name.slice(1)}`;

/** A skateboard deck seen side-on, its two wheels under it. */
const board = (y = 14, x0 = 4, x1 = 20): string => pen(`M${x0} ${y - 1.5}q1 1.5 3 1.5h10q2 0 3 -1.5`) + dot(x0 + 4, y + 2.6, 1.8) + dot(x1 - 4, y + 2.6, 1.8);

/** The three a sign strikes out as well as shows. */
const LANDS = board(12) + pen("M12 2.5v4.5M9.5 5l2.5 2.5L14.5 5", 2) + pen("M3 21l3-3M21 21l-3-3M12 21.5v-2.5", 1.6);
const HIT = look("sword"), ARRIVE = pen("M3 12h12M10 6.5l5.5 5.5-5.5 5.5M20.5 4v16"), TRICK = board(13);

const SHAPE: { readonly [K in GlyphName]: G } = {
  // ---- the run bar, the piles and the shell's parts ----
  health: { svg: look("heart", PALETTE.verdigris), title: "Health" },
  gold: { svg: look("coin"), title: "Coin" },
  deck: { svg: look("cards"), title: "Deck" },
  map: { svg: pen("M3 5.5l9 1.5l9-1.5v13l-9 1.5l-9-1.5z") + pen("M12 7v13", 1.6) + `<path d="M5.5 14.5q2-3 4-1" fill="none" stroke="${PALETTE.verdigris}" stroke-width="2" stroke-linecap="round"/>`, title: "Map" },
  energy: { svg: ring(12, 12, 9.2, 2.4) + `<circle cx="12" cy="12" r="4.6" fill="${PALETTE.brass}" stroke="currentColor" stroke-width="1.8"/>` + dot(12, 12, 1.6), title: "Energy" },
  draw: { svg: pen("M5 4h9.5v13H5z") + pen("M19 8v11M16.5 16.5L19 19l2.5-2.5"), title: "Draw pile" },
  discard: { svg: pen("M9.5 4H19v13H9.5z") + pen("M5 8v11M2.5 10.5L5 8l2.5 2.5"), title: "Discard pile" },
  relic: { svg: look("parts"), title: "Board part" },
  guard: { svg: look("shield"), title: "Block" },
  hit: { svg: HIT, title: "Hit" },
  arrive: { svg: ARRIVE, title: "Comes in" },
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
  spin: { svg: kind("spin"), title: "Spin" },
  grind: { svg: kind("grind"), title: "Grind" },
  hands: { svg: kind("hands"), title: "Hands" },
  flip: { svg: kind("flip"), title: "Flip" },
  // Any kind but the one named beside it: a wheel of the four inks.
  trick: { svg: TRICK, title: "Trick" },
  otherkind: { svg: KINDS.map((k, i) => `<path d="M12 4.5A7.5 7.5 0 0 1 19.5 12" fill="none" stroke="${KIND_INK[k]}" stroke-width="4.5" transform="rotate(${i * 90} 12 12)"/>`).join(""), title: "Any other kind" },
  plain: { svg: board(17) + pen("M12 3v7M9 7l3 3 3-3", 2), title: "Plain card" },
  // LN600: Grip is a count of its own beside the bar, a closed fist; no gods' light (it is no blessing).
  grip: { svg: look("grip"), title: "Grip" },
  closing: { svg: look("closing"), title: "Closing in" },
  held: { svg: pen("M3 4h18", 2.6) + pen("M12 4v4.5", 2) + fill("M12 10l1.4 3.4 3.4-1.2-1.8 3.1 3 2-3.6.3.4 3.4-2.8-2.2-2.8 2.2.4-3.4-3.6-.3 3-2-1.8-3.1 3.4 1.2Z"), title: "Hanging" },
  decay: { svg: pen("M3 7h18", 2.4) + dot(7, 12, 1.4) + dot(12, 14.5, 1.4) + dot(17, 12, 1.4) + dot(9.5, 18.5, 1.2) + dot(14.5, 20, 1.2), title: "Decay" },
  wipeout: { svg: pen("M5 7.5q1-1.5 3-1.5h8q2 0 3 1.5", 2) + dot(9, 3.6, 1.8) + dot(15, 3.6, 1.8) + fill("M12 11l1.4 3.4 3.4-1.2-1.8 3.1 3 2-3.6.3.4 3.4-2.8-2.2-2.8 2.2.4-3.4-3.6-.3 3-2-1.8-3.1 3.4 1.2Z"), title: "Wipe-out" },
  ultimate: { svg: fill("M12 1.5l2.5 7 7.5.5-6 4.6 2.2 7.4L12 16.8 5.8 21l2.2-7.4-6-4.6 7.5-.5Z"), title: "Ultimate" },
  land: { svg: LANDS, title: "Land" },
  "no-land": { svg: struck(LANDS), title: "No landing yet" },
  // Two sorts of card that hit her at the Last Park: one that comes down with the board, and those still in her hand.
  landed: { svg: pen("M7 2.500h10v12.500H7z") + pen("M12 5v6.500M9.300 9l2.700 2.700L14.700 9", 2) + board(18.5), title: "Cards you land" },
  inhand: { svg: pen("M9 6.500L3 8.500l3.500 11 3-1") + pen("M15 6.500l6 2-3.500 11-3-1") + pen("M8 4h8v14H8z"), title: "Cards in your hand" },
  ride: { svg: look("ride"), title: "Ride on" },
  "no-ride": { svg: struck(look("ride")), title: "No riding on" },
  skate: { svg: board(9, 2, 14) + board(17, 10, 22), title: "Skate with her" },
  // The Last Park's crowd: three of them, arms up.
  crowd: { svg: dot(4.4, 12, 1.6) + dot(19.6, 12, 1.6) + dot(12, 8, 2) + pen("M1.2 7.6l1.6 6.6M7.6 7.6l-1.6 6.6M16.4 7.6l1.6 6.6M22.8 7.6l-1.6 6.6M8.1 2.7l2 8M15.9 2.7l-2 8", 1.5) + fill("M2.2 22V16q0 -1.8 1.8 -1.8h0.8q1.8 0 1.8 1.8V22ZM17.4 22V16q0 -1.8 1.8 -1.8h0.8q1.8 0 1.8 1.8V22ZM9.4 22V12.8q0 -2.2 2.2 -2.2h0.9q2.2 0 2.2 2.2V22Z"), title: "The crowd" },
  // The Receiver's reach: a hook with a board on it.
  hook: { svg: pen("M20 2v9a5.5 5.5 0 0 1-11 0", 2.8) + pen("M9 11l-2.6 2.6M9 11l2.6 2.6", 2) + board(17.5, 2, 16), title: "Reach" },
  // The Pay Wagon's men: a crowbar, for the plate a man she stops tears off it.
  plate: { svg: pen("M5 21L15.5 8.5q2 -2.6 4.6 -0.8q1.6 1.3 0.4 3.4", 3) + pen("M3.4 19.4l3.4 3", 2.6), title: "Tears a plate off" },
  sand: { svg: ring(12, 15, 6, 2.2) + dot(12, 15, 1.8) + dot(6, 4, 1.3) + dot(10, 3, 1.3) + dot(14.5, 4.5, 1.3) + dot(18.5, 3, 1.3) + dot(8, 7, 1.1) + dot(16.5, 7.5, 1.1), title: "Sand" },
  seized: { svg: pen("M10 5h10v14H10z") + pen("M6 3v8a3 3 0 0 1-3 3", 2.4) + pen("M6 11h5", 2), title: "Seized" },
  // ---- the gods: a debt is a crack, each gift its own mark edged in their light ----
  debt: { svg: ring(12, 12, 9.5, 2) + crack("M8 4.5l3 4.5-2.5 3 4 3.5-1.5 4.5"), title: "Debt" },
  // ---- the gods: each one's mark is its kind's symbol cut as their crack (LN624, LN617) ----
  "god-spin": { svg: god("spin"), title: godTitle("spin") },
  "god-grind": { svg: god("grind"), title: godTitle("grind") },
  "god-hands": { svg: god("hands"), title: godTitle("hands") },
  "god-flip": { svg: god("flip"), title: godTitle("flip") },
  // ---- statuses on a foe, and her marks ----
  dues: { svg: dues, title: "Dues" },
  grows: { svg: pen("M4 19.5L19 4.5M8.500 4.500H19.500V15.500", 3.200), title: "Next time" },
  grabbed: { svg: pen("M4 20V11a2 2 0 0 1 4 0M8 11V6.5a2 2 0 0 1 4 0V11M12 10V5a2 2 0 0 1 4 0v6M16 10a2 2 0 0 1 4 0v3c0 4-3 7-7 7H8", 2), title: "Grabbed" },
  roped: { svg: look("rope"), title: "Roped" },
  // The Lantern Men's lamp (2 harder for each blessing she holds) and the Oathless's broken oath (3 harder for each debt).
  lantern: { svg: pen("M9 4h6M10 4v2.5M14 4v2.5M8 7h8l1 10H7z", 2) + crack("M12 9.5v5", 1.4) + pen("M9 20h6", 2), title: "Lantern" },
  oath: { svg: pen("M6 3.5h12v17H6z", 2) + pen("M9 8h6M9 11.5h6", 1.4) + crack("M8 20l8-8", 1.4), title: "Oath" },
  // A foe pulled off its feet: a figure tipped back, and the hand's pull on it.
  yanked: { svg: dot(16.5, 5, 2.3) + pen("M14.5 8.5L9 14.5l4.5 2.5-1.5 4.5M9 14.5L5.5 20", 2.2) + pen("M2.5 7.5h8M5.5 4.5l-3 3 3 3", 1.8), title: "Yanked" },
  // The Receiver's: what its hits have grown by; and a hand under the Block it takes.
  interest: { svg: ring(6.8, 6.8, 3.4, 2.4) + ring(17.2, 17.2, 3.4, 2.4) + pen("M19 4.5L5 19.5", 2.6), title: "Interest" },
  collect: { svg: pen("M8 2.5h8v5c0 3-2 4.6-4 5.500-2-.9-4-2.500-4-5.500Z", 2) + pen("M2.500 17c3-2 5-1 7.500.5h4M2.500 21.500h10l8-5.500c-1.500-1.800-3-1.500-4.500-.5L13 17.500", 2), title: "Takes your Block" },
  marked: { svg: ring(12, 12, 8.5, 2) + crack("M7 17L17 7", 1.6), title: "Marked" },
  // A critic's cross through the trick she did twice; a trick of hers behind glass.
  aim: { svg: pen("M12 4.5a7.5 7.5 0 1 0 0 15a7.5 7.5 0 1 0 0-15M12 1.5v6M12 16.5v6M1.5 12h6M16.5 12h6", 2), title: "Aim" },
  heckled: { svg: pen("M4 5h16v11h-9l-4 4v-4H4z", 2) + crack("M9 8l6 5M15 8l-6 5", 1.8), title: "Heckled" },
  // The same again: a ditto.
  stale: { svg: pen("M9.6 5.2 6 18.8", 4.2) + pen("M18 5.2l-3.6 13.6", 4.2), title: "Stale" },
  // A card gone out of the hand she is about to be dealt.
  shorthanded: { svg: pen("M3 4h10.500v16H3z", 2.4) + pen("M16.500 12h5.500", 3), title: "Shorthanded" },
  framed: { svg: pen("M3.5 5.5h17v14h-17z", 2.6) + pen("M7 9h10v7H7z", 1.4) + pen("M8 5.5l4-3 4 3", 1.4), title: "Framed" },
  // The Management's (line/habits.ts): a clock past bedtime, worms, a finger on lips, a kind of trick forbidden, a bite gone from a card.
  fat: { svg: pen("M12 2.5c4.5 5.5 6.8 9 6.8 12.2a6.8 6.8 0 0 1-13.6 0C5.2 11.5 7.5 8 12 2.5Z", 2.4) + dot(9.6, 15, 1.8) + dot(14, 17.2, 1.3), title: "Hot Fat" },
  falls: { svg: pen("M2.5 20.8h19", 2) + dot(5, 14.6, 2.8) + pen("M9 16.8h10.5", 3) + pen("M11.5 15.5l3.6-4.6 2.6 5", 2.2), title: "Goes Down" },
  gets_up: { svg: pen("M3 20.5h18", 2.6) + pen("M12 16.5V4M6.5 9.5 12 4l5.5 5.5", 2.8), title: "Gets Back Up" },
  seen: { svg: pen("M2 12c5-8.5 15-8.5 20 0c-5 8.5-15 8.5-20 0Z", 2.4) + dot(12, 12, 3.4), title: "Seen Better" },
  up_late: { svg: ring(12, 12, 9, 2.4) + pen("M12 12V6M12 12l-4 2.5", 2.2) + dot(12, 12, 1.4), title: "Up Late" },
  long: { svg: pen("M6 3h12M6 21h12M7.5 3c0 5 3 6.500 4.500 9-1.500 2.500-4.500 4-4.500 9M16.500 3c0 5-3 6.500-4.500 9 1.500 2.500 4.500 4 4.500 9", 2.2) + dot(12, 17.5, 1.8), title: "Too Long" },
  worms: { svg: pen("M3 8c2.5-4 4.5 4 7 0s4.5 4 7 0 3-1 4-2M3 14c2.5-4 4.5 4 7 0s4.5 4 7 0 3-1 4-2M5 20c2.5-4 4.5 4 7 0s4.5 3 6 0", 2.2), title: "Worms" },
  hush: { svg: pen("M3.5 13.5c2.5-3 6-4 8.5-2.5 2.5-1.5 6-.5 8.5 2.5-2.500 3.500-6 5-8.500 5s-6-1.500-8.500-5Z", 2) + pen("M12 22V6.500a1.800 1.800 0 0 1 3.600 0V22", 2.2), title: "Shh" },
  ...NO,
  // ---- what a place's rule does ----
  spares: { svg: struck(HIT), title: "Doesn't hit you" },
  strikes: { svg: MARKS.strikes, title: "Hits them" },
  over: { svg: MARKS.over, title: "The fight is over" },
  nobody: { svg: struck(ARRIVE), title: "Nobody else comes in" },
  "no-trick": { svg: struck(TRICK), title: "Not here" },
  eaten: { svg: pen("M20 10.5V20H5V4h7.500a3 3 0 0 0 1.500 4 3 3 0 0 0 4 1.500 2.500 2.500 0 0 0 2 1Z", 2.2) + dot(17.5, 4.5, 1.3) + dot(20.5, 6.800, 1), title: "Eaten next" },
  worm: { svg: pen("M3 19c2.500-4 4.500-4 6 0s4 3.500 5-1-2-6-1-9.500 5-4.500 7-2", 3.4) + dot(20.2, 5.4, 1.2), title: "Eaten for good if you play it first" },
  put_by: { svg: pen("M4 11h16v9H4z") + pen("M4 11l2.500-6h11l2.500 6") + pen("M12 13v5M9.500 15.600L12 18l2.500-2.400", 2.2), title: "Left in your hand, it waits, and goes off once more for every turn it does" },
  stamped: { svg: pen("M5 20h14") + pen("M6 16.500h12v-2.500l-4-1.500 1-6a3 3 0 0 0-6 0l1 6-4 1.500z", 2.2), title: "Turned into this by the Inspector: it costs nothing" },
  chip: { svg: pen("M3.500 4h17l-4 7h-9z", 2.2) + pen("M7.500 13.500l2.200 3 2.300-3 2.300 3 2.200-3", 2.2) + pen("M12 19v2M7 18.500l-1.500 2M17 18.500l1.500 2", 2.2), title: "Out of the Wood Chipper: one free play, then it's gone" },
  whistled: { svg: pen("M3 11h9.5a4.5 4.5 0 1 1-4.3 5.8H3z", 2) + pen("M15 6.5l2-3M18.5 8.5l3-1.5M19 12h2.5", 1.6), title: "Whistled" },
  // ---- intents, by the parties' wants and acts ----
  jaw: { svg: look("jaw"), title: "Hit" },
  broom: { svg: look("polish"), title: "Polish" },
  bell: { svg: pen("M5 17.5h14l-1.5-2V10a5.5 5.5 0 0 0-11 0v5.5ZM12 4.5V3") + dot(12, 20, 1.9), title: "Per trick" },
  burst: { svg: dot(9, 14, 5) + pen("M15 9l4-4M16.5 13h5M15 17l4 3", 2), title: "Hit" },
  whistle: { svg: pen("M3 11h9.5a4.5 4.5 0 1 1-4.3 5.8H3z", 2.4) + dot(10, 15.5, 1.4), title: "Whistle" },
  wheel: { svg: pen("M12 2v5", 1.6) + ring(12, 14, 7, 2.4) + ring(12, 14, 2.6, 1.8), title: "Seize" },
  hammer: { svg: pen("M17 7L5 20.5", 2.6) + inked("M13.5 4.8c2.3-2.3 5.4-2.6 7 .9l1 1-4.2 4.2-1-1c-3.5-1.6-3.2-4.7-2.8-5.1Z", "none", 2), title: "Hit" },
  armour: { svg: look("shield"), title: "Armour" },
  mend: { svg: pen("M12 4v16M4 12h16", 2.6) + pen("M8.5 6.5l1.5 1.5M14 16l1.5 1.5M16 6.5L14.5 8M9.5 16L8 17.5", 1.4), title: "Mend" },
  cue: { svg: pen("M4 20L14 6M8 20l10-14", 2.6) + pen("M17 3.5l3-1.5M19 7.5l3 .5", 1.6), title: "Cue" },
  fee: { svg: pen("M3.5 6h13v12h-13z") + pen("M6.5 9.5h7M6.5 13h5", 1.4) + ring(17.5, 16.5, 4, 2), title: "Fee" },
  net: { svg: pen("M4 4c6 2 10 2 16 0M5 9.5c5 1.5 9 1.5 14 0M6 15c4 1.2 8 1.2 12 0M7 20.5c3 .8 7 .8 10 0M4 4l3 16.5M12 5.5v15.5M20 4l-3 16.5", 1.6), title: "Net" },
  sign: { svg: pen("M3 20h11", 1.8) + pen("M14 15l6.5-11 1.5 1-6.5 11-2.5 1.5Z", 2), title: "Sign here" },
  heave: { svg: look("heave"), title: "Heave" },
  wet: { svg: pen("M12 2.5c3.6 4.8 5.6 8 5.6 11a5.6 5.6 0 0 1-11.2 0c0-3 2-6.2 5.6-11Z") + pen("M3 21.5c2-1.4 4-1.4 6 0s4 1.4 6 0 4-1.4 6 0", 1.8), title: "Wet" },
  first: { svg: pen("M8.5 6.5L13 3v13", 3) + pen("M5 21h14", 2.4), title: "At the front" },
  letter: { svg: pen("M3 5.5h18v13H3Z") + pen("M3.5 6.5l8.5 7 8.5-7", 2), title: "Bad news" },
  // The Pay Wagon pays its own health for each Trooper it calls (T7 r2, looker-rules 3: the call drew a question mark):
  // a minus before a cracked heart, so it never reads as a heal (T7 r6, first-timer 8: a plain heart and 13 read as one).
  // Scout the Spot: a look at the draw pile (T7 r2, looker-rules 6: it wore the Block shield).
  scout: { svg: pen("M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12Z") + ring(12, 12, 3.2, 2) + dot(12, 12, 1.3), title: "Look" },
  // ---- a hit by the party's want: the Levy's blade, and as the broom and the bell are drawn, each titled "Hit" (T7 r1 p1 fixer) ----
  // The broom and the bell wear the strike's three marks at the corner, so a party's hit is never its own move's picture (T7 r2,
  // looker-rules 17: a Sister's hit and her penance were two like bells).
  bayonet: { svg: BAYONET, title: "Hit" },
  // The same blade with a coin under its point: a hit that takes coin where it gets through.
  bayonet_coin: { svg: `<g transform="translate(-2.4 -1.6) scale(.86)">${BAYONET}</g><g transform="translate(17.6 17.6) scale(.42)"><path fill-rule="evenodd" d="${icons["coin"]}" fill="currentColor"/></g>`, title: "Hit, and takes coin" },
  broom_hit: { svg: pen("M2.5 6.5l8 8", 2.6) + pen("M9 13l2.8-1.4 5.8 8.4-5 2.2-4.8-6.6Z", 2) + pen("M11.3 15.8l3 5.2M13.6 14.7l3 5.2", 1.4) + STRIKE, title: "Hit" },
  bell_hit: { svg: pen("M3.5 18.5h13l-1.4-1.8v-5a5 5 0 0 0-10 0v5ZM10 6.7V5.3") + dot(10, 21, 1.8) + STRIKE, title: "Hit" },
  // ---- the map: each kind of stop, and each spot's shape ----
  fight: { svg: ring(12, 12, 9.5, 2) + fill("M12 6l1.4 3.3 3.4-1-1.8 3 2.9 2-3.5.3.3 3.5-2.7-2.3-2.7 2.3.3-3.5-3.5-.3 2.9-2-1.8-3 3.4 1Z"), title: "Fight" },
  hard: { svg: ring(12, 12, 10.5, 2.4) + ring(12, 12, 7.5, 2) + fill("M12 7.5l1.2 2.8 3-.9-1.6 2.6 2.5 1.7-3 .3.2 3-2.3-2-2.3 2 .2-3-3-.3 2.5-1.7-1.6-2.6 3 .9Z"), title: "Hard fight" },
  stash: { svg: pen("M5 5l14 14M19 5L5 19", 3.6), title: "Stash" },
  shop: { svg: ring(12, 12, 9, 2.6) + ring(12, 12, 2.4, 2) + pen("M12 3v6.6M12 14.4V21M3 12h6.6M14.4 12H21", 1.6), title: "Shop" },
  boss: { svg: pen("M4 21V9l3-2 2 2V5.5l3-2.5 3 2.5V9l2-2 3 2v12z", 2.2) + fill("M10.5 21v-4.5a1.5 1.5 0 0 1 3 0V21z"), title: "Boss" },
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
const MORE: Readonly<Record<"unread" | "left" | "waits" | "grab" | "rattled" | "slowed", G>> = {
  unread: { svg: pen("M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12Z") + pen("M3 21L21 3", 2.4), title: "Hidden" },
  left: { svg: pen("M4 18c4-1 7-5 9-10M13 8l-4 1M13 8l1 4M17 4v16"), title: "Left behind" },
  waits: { svg: ring(8, 7, 2.5, 2) + pen("M5 20v-5a3 3 0 0 1 6 0v5") + ring(16, 7, 2.5, 2) + pen("M13 20v-5a3 3 0 0 1 6 0v5"), title: "Waiting" },
  grab: { svg: kind("hands"), title: "Hands" },
  rattled: { svg: look("rattled"), title: "Rattled" },
  slowed: { svg: look("slowed"), title: "Slowed" },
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
  // a hood with worms where the face would be
  undercity: pen("M4 21C3.5 13 7 5 12 2.5 17 5 20.5 13 20 21z", 2.2) + pen("M8.5 12c1.5-2 2.5 1.5 4 0s2.5 1 3 0M8 15.5c1.5 1.5 2.5-1.5 4 0s2.5 1 4-.5M9 19c1.2-1.5 2 1 3.2 0s2 .8 2.8 0", 1.5),
  // curled horns over a long face
  collectors: pen("M8 7C5 3 2 5 3.5 8.5M16 7c3-4 6-2 4.5 1.5", 2) + pen("M7 8.5h10l-1 9-4 3-4-3z", 2) + dot(10, 12, 1.3) + dot(14, 12, 1.3),
};

/** A party's name as a title: "the Levy" said as "The Levy". */
const titled = (name: string): string => name.charAt(0).toUpperCase() + name.slice(1);

const FACES: Readonly<Record<string, G>> = Object.fromEntries((Object.keys(FACE) as PartyId[]).map((p) => [partyGlyph(p), { svg: FACE[p], title: titled(parties[p].name) }]));

/** The things of the places, each by the name its place gives it. */
const AT: Readonly<Record<string, G>> = Object.fromEntries(Object.entries(THINGS).map(([k, svg]) => [thingGlyph(k), { svg, title: titled(k.replaceAll("-", " ")) }]));

export const glyphs: GlyphSet = { ...SHAPE, ...MORE, ...FACES, ...AT };
