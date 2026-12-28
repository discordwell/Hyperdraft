// Beast's glyphs (the T7 unit "look", 2026-12-11; round 10 on the cage, 2026-12-15): every name of shape.tsx `GLYPHS`,
// each an SVG body in a 24-unit box with its name for a tooltip and for label mode, in the gloss's line
// (docs/yard/beast/style/packet-gloss.md sections 2 to 4 and 8): one even line in the current colour, so a glyph keeps
// its edge on a paper chip and on the deep green alike, and a few flat inks of the packet where a thing has its own (his
// pink chalk, the Site's steel and tile, the lemon highlighter). The plan's marks are the guards' grease pencil in the
// current colour, a Hard room's cross ringed in their red (packet section 4); his own marks (the tally, the tick, the
// arrow of a room walked past, the play triangle, a pick) are his chalk. No glyph is drawn beside a figure for its fear
// (LN19, LN28): panic is a jolt on a plate.
//
// The pen's glyphs (the door switch, the held door, the pot, the rattle, the lure, the calm, the riled) went with the pen
// (beast-v0.5); the cage's are drawn here: the bars short, the turn's Loud, the Stick of Chalk, a power down, the two ends
// of the turn (hold, burst) beside the door shut, a pick, Cornered, Jumpy, Starstruck, a prize, a boss's call, a cell.
//
// Every ink is the skin's (skin.tsx `PALETTE`); nothing here is a literal colour (the colour lint).

import type { GlyphName } from "./shape.tsx";
import { PALETTE, QUIET_SVG, speakerSvg } from "./skin.tsx";

const CUR = "currentColor";

/** A line in the current colour, or an ink. */
const line = (d: string, w = 2.2, ink: string = CUR): string => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** A shape filled in the current colour, or an ink. */
const solid = (d: string, ink: string = CUR): string => `<path d="${d}" fill="${ink}"/>`;
/** A shape in its own flat ink, outlined in the current colour (the one ink line). What is drawn on a pale one takes an ink too: the current colour is pale on the bar's green. */
const inked = (d: string, fill: string, w = 1.6): string => `<path d="${d}" fill="${fill}" stroke="${CUR}" stroke-width="${w}" stroke-linejoin="round"/>`;
const dot = (cx: number, cy: number, r: number, fill: string = CUR): string => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;
const ellipse = (cx: number, cy: number, rx: number, ry: number): string => `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
/** The print of a shoe, its middle at (`x`, `y`), turned by `deg`. */
const shoe = (x: number, y: number, deg: number): string => `<path transform="translate(${x} ${y}) rotate(${deg}) scale(.86)" d="M-2.6 -3C-2.6 -7 2.9 -7.2 3 -2.8C3 -.4 1.8 .6 1.6 2.4H-1.7C-1.8 .6 -2.6 -.8 -2.6 -3ZM-1.8 3.6H1.7C2.1 7.2 -2 7.2 -1.8 3.6Z" fill="${CUR}"/>`;
/** His chalk: a pink stroke with its lighter core, kept off any ground by a thin line in the current colour. */
const chalk = (d: string, w = 2.4): string => line(d, w + 1.4) + line(d, w, PALETTE.pink) + line(d, w * 0.3, PALETTE.chalkLight);
/** The guards' grease pencil: a soft, heavy line in the current colour. */
const grease = (d: string, w = 2.6): string => line(d, w);

/** A burst of `n` points round (`cx`, `cy`) between radii `r1` and `r2`. */
function burst(n: number, r1: number, r2: number, turn = -Math.PI / 2, cx = 12, cy = 12): string {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? r1 : r2;
    const a = turn + (Math.PI * i) / n;
    pts.push(`${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
}

const CROSS = { a: "M6.2 6.6Q11.8 12.1 17.8 17.6", b: "M17.6 6.2Q12.3 11.9 6.4 17.8" } as const;
const QUESTION = "M8.6 8.6c0-2.6 1.6-4.1 3.6-4.1 2.1 0 3.6 1.4 3.6 3.3 0 2.7-3.4 3-3.4 5.9";
const DOOR = "M5 3h14v18H5Z";
/** A fist from the front: four knuckles, and the thumb laid across under them. Asked for 2026-12-23: the hit was a burst, and read as a gear. */
const FIST = "M3 9.6a2.6 2.6 0 0 1 4.6-1.7 2.6 2.6 0 0 1 4.4-.9 2.6 2.6 0 0 1 4.4.6A2.5 2.5 0 0 1 21 9.4V15a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6Z";
const FINGERS = "M7.6 9.2v3.6M12 8.6v4.2M16.4 9.2v3.6M5.6 15.6h7.2a1.9 1.9 0 0 0 1.9-1.9";
/** An open palm held out from the right, seen from its side: the thumb up at the near end, the cuff behind it. */
const PALM = line("M2.4 16.6c2.4 3 5.4 4.4 9.2 4.4h5.2", 2.6) + solid("M17.2 16.2h5v6.6h-5Z");
const PERSON = (x: number, s: number): string => `${ellipse(x, 8.2 * s + (1 - s) * 12, 2.3 * s, 2.3 * s)}M${x - 3.6 * s} ${12 + 8 * s}v${-3.2 * s}a${3.6 * s} ${3.6 * s} 0 0 1 ${7.2 * s} 0v${3.2 * s}Z`;

export const glyphs: Readonly<Record<GlyphName, { readonly svg: string; readonly title: string }>> = {
  // ---- the run bar and the piles ----
  health: { svg: inked("M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z", PALETTE.green), title: "Health" },
  // One coin from the front. As asked, 2026-12-23: three discs on each other were not read as money.
  prize: { svg: inked(ellipse(12, 12, 9.2, 9.2), PALETTE.steel, 1.8) + line("M15 9.2c-.5-1.3-1.6-1.9-3-1.9-1.8 0-3 .9-3 2.3 0 3 6 1.7 6 4.8 0 1.4-1.2 2.3-3 2.3-1.5 0-2.6-.6-3.1-1.9", 1.9) + line("M12 5.4v13.2", 1.6), title: "Prize money" },
  trophy: {
    svg: inked("M7 3.5h10v4.5a5 5 0 0 1-10 0Z", PALETTE.steel) + line("M7 5H4.5a2.6 2.6 0 0 0 2.6 4M17 5h2.5a2.6 2.6 0 0 1-2.6 4", 1.6) + line("M12 13v4", 2) + inked("M7.5 17.5h9V21h-9Z", PALETTE.steel) + inked("M12 14.6l-3 2.2v-3.2ZM12 14.6l3 2.2v-3.2Z", PALETTE.pink, 1),
    title: "Trophies",
  },
  deck: { svg: line("M4.5 6h10v14.5h-10ZM8.5 3h10v14.5"), title: "Deck" },
  map: { svg: inked("M3 4h18v16H3Z", PALETTE.sheet) + line("M4 12h7.5M11.5 5v14M11.5 15H20", 1.6, PALETTE.print) + dot(17, 8, 2.1, PALETTE.pink), title: "Map" },
  draw: { svg: line("M4 6.5h9v13H4ZM18.5 4v10M15.5 11l3 3 3-3"), title: "Draw pile" },
  discard: { svg: line("M11 6.5h9v13h-9ZM5.5 14V4M2.5 7l3-3 3 3"), title: "Discard pile" },
  played: { svg: line("M3.2 7.6l7.2-2 3 11.4-7.2 2ZM13 4.5h8v12.5h-8Z"), title: "Cards played this turn" },
  // One card less in his deck, for good (2026-12-23): it wore the used up pile's cross in one place and the discard pile's arrow in another.
  gone: { svg: line("M4.5 6h10v14.5h-10ZM8.5 3h10v8.5") + line("M16.4 17h6", 2.8), title: "Out of your deck" },
  exhausted: { svg: line("M6 3.5h12v17H6ZM9.2 9.2l5.6 5.6M14.8 9.2l-5.6 5.6"), title: "Used up" },
  // Wait For It's box with its flaps open.
  box: { svg: inked("M4.6 10h14.8v10.6H4.6Z", PALETTE.cream) + line("M4.6 10L2.4 6.2h7.4L12 10l2.2-3.8h7.4L19.4 10M12 10v3.4"), title: "In the box" },

  // ---- the dress (LN17, LN24, LN25): anyone's eye, thumbs-up, bell and play triangle ----
  watching: { svg: line("M2 12s4-6.6 10-6.6S22 12 22 12s-4 6.6-10 6.6S2 12 2 12Z") + dot(12, 12, 3.2), title: "Watching" },
  liked: {
    svg: inked("M3.5 10.6h4.2v9.6H3.5Z", PALETTE.hoodie, 1.4) + inked("M8.6 5.6a2 2 0 0 1 4 0v5H8.6Z", PALETTE.fur, 1.4) + solid("M9.2 6.6V5.6a1.4 1.4 0 0 1 2.8 0v1Z", PALETTE.pad) + inked("M7.7 10.6h9.6a2.2 2.2 0 0 1 2.2 2.2v5.2a2.2 2.2 0 0 1-2.2 2.2H7.7Z", PALETTE.fur, 1.4),
    title: "Likes",
  },
  subscribed: { svg: line("M12 3.2a6 6 0 0 0-6 6v4.4L4 17.2h16l-2-3.6V9.2a6 6 0 0 0-6-6Z") + dot(12, 19.6, 1.8), title: "Subscribed" },
  play: { svg: inked("M7 4.2L19.6 12 7 19.8Z", PALETTE.pink, 1.8) + line("M9.4 8.4v7.2", 1.2, PALETTE.chalkLight), title: "Play" },

  // ---- a card and the turn: its Loud (a speaker), quiet, Block, bars put up, a scare ----
  loud: { svg: speakerSvg(3), title: "Loud" },
  // The speaker alone, struck through: a quiet card frightens nothing.
  quiet: { svg: QUIET_SVG, title: "Quiet" },
  block: { svg: inked("M12 2.5L20 5.5v6c0 5-3.6 8.4-8 10-4.4-1.6-8-5-8-10v-6Z", PALETTE.tileLight), title: "Block" },
  bars: { svg: [5, 9.4, 13.8, 18.2].map((x) => inked(`M${x - 1.2} 5h2.4v14h-2.4Z`, PALETTE.steel, 1.2)).join("") + inked("M3 3h18v2.6H3ZM3 18.4h18V21H3Z", PALETTE.door, 1.4), title: "Bars" },
  scare: { svg: inked(burst(9, 10.4, 5.6), PALETTE.pink, 1.4), title: "Frighten" },

  // ---- the cage (2.4 to 2.9) ----
  cage: { svg: line("M4 3.6h16M4 20.4h16M5.4 3.6v16.8M9.8 3.6v16.8M14.2 3.6v16.8M18.6 3.6v16.8", 2.2) + inked("M19.4 8.4h3.4v5.4l-1.7 1.4-1.7-1.4Z", PALETTE.pink, 1), title: "Cage" },
  push: { svg: line("M2.5 12h11.5M10 7.5l4.5 4.5-4.5 4.5", 2.4) + inked("M17 3h3.4v18H17Z", PALETTE.steel, 1.4), title: "Push" },
  // The bars short (the plate's hazard yellow, never red): two bars and a gap where the rest should stand, and the Site's
  // caution triangle in it.
  short: { svg: inked("M3.4 4h2.4v16H3.4ZM8 4h2.4v16H8Z", PALETTE.steel, 1.2) + inked("M17 4.6l5.2 9.4H11.8Z", PALETTE.lemon, 1.4) + line("M17 8v2.8", 1.6) + dot(17, 12.4, 0.9) + line("M12.4 20h9.2", 1.6), title: "Bars short" },
  hype: { svg: inked("M12 2.4c1.6 3.6 4.8 5.2 4.8 9.8a4.8 4.8 0 0 1-9.6 0c0-2.3 1.3-3.8 2.3-5 .3 1.7 1 2.7 2.1 3.2-.6-2.9-.2-5.4.4-8Z", PALETTE.lemon) + line("M6 20.6h12", 1.8), title: "Hype" },
  // The turn's Loud: the Site's loudspeaker on its bracket by the cage, its horn flared and its sound out of it.
  noise: { svg: line("M3 4.4v15.2", 1.8) + inked("M3 10.2h2.8l9.6-6v15.6l-9.6-6H3Z", PALETTE.steel) + line("M17.6 8.6a4.6 4.6 0 0 1 0 6.8M20.2 6a8.4 8.4 0 0 1 0 12", 2.2), title: "Loud this turn" },
  // The Stick of Chalk: a stick of his chalk, its worn end leaving a stroke.
  chalk: { svg: inked("M5.6 15.4L15.4 5.6l3 3-9.8 9.8Z", PALETTE.pink, 1.4) + line("M15.4 5.6l3 3", 1, PALETTE.chalkLight) + chalk("M3.2 20.8c2.4-.2 4-.8 5.4-2.2", 1.6), title: "Stick of chalk" },
  // A power down: a card stood up for the rest of the fight, pinned.
  power: { svg: inked("M6 5h12v15.5H6Z", PALETTE.paper) + dot(12, 5, 2.2, PALETTE.steel) + line("M9 10.4h6M9 13.6h6M9 16.8h4", 1.4, PALETTE.ink), title: "Power" },
  // Hold the door: the door shut, his palm flat on it.
  hold: { svg: inked("M3 3h11v18H3Z", PALETTE.door) + dot(11.4, 12.4, 1.1, PALETTE.steel) + inked("M14 9.6V6.8a1.2 1.2 0 0 1 2.4 0v2.4V5.6a1.2 1.2 0 0 1 2.4 0v3.6V6.6a1.2 1.2 0 0 1 2.4 0v7.6c0 3.4-2 5.8-5 5.8H14Z", PALETTE.furLight, 1.2), title: "Hold the door" },
  shut: { svg: inked(DOOR, PALETTE.door) + dot(16, 13, 1.3, PALETTE.steel) + chalk("M8 11l2.4 2.6L15 7.6", 1.6), title: "Shut" },
  runEnds: { svg: inked("M12 2.6c-5 0-8.6 3.4-8.6 8 0 2.8 1.3 4.9 3.4 6.2v4.4h10.4v-4.4c2.1-1.3 3.4-3.4 3.4-6.2 0-4.6-3.6-8-8.6-8Z", PALETTE.paper) + dot(8.7, 11, 2.2, PALETTE.ink) + dot(15.3, 11, 2.2, PALETTE.ink) + line("M10.2 17.6v3.2M13.8 17.6v3.2", 1.6, PALETTE.ink), title: "The run ends" },
  burst: { svg: line("M3 3.5h7v17H3Z") + inked("M10 3.5l6.6-2v21l-6.6-2Z", PALETTE.door, 1.4) + line("M19 6l3-2M19.6 12H23M19 18l3 2", 2), title: "Burst" },

  // ---- a thing: its nerve, its panic, its class, running in, a pick ----
  // The cage's gate, open: where a thing goes whose Fright is full. It stands at the end of the Fright on its plate (2026-12-23; a target stood there).
  into: { svg: line("M3 21V3h12v18", 2.4) + solid("M4.2 4.2h9.6V21H4.2Z", PALETTE.deep) + line("M15 3.2l6.4 2.6v16L15 21M18.2 4.8v16.6M15 9.4l6.4 1.6M15 15.4l6.4 1", 1.7), title: "Breaks here, and runs into your cage" },
  exact: { svg: line(ellipse(12, 12, 9.5, 9.5), 2.3) + line("M6.8 12.1l3.6 3.6 7-7.4", 2.7), title: "Filled" },
  // Stopped 1 short of its nerve (Cliffhanger): the exact break's ring with a 1 still to go.
  oneShort: { svg: line(ellipse(12, 12, 9.5, 9.5), 2.3) + line("M5.8 12.4h4M12.8 9l2.6-1.9v10", 2.5), title: "One short" },
  // The calm (LN153): the jolt of panic settling into a flat line.
  calm: { svg: line("M2.5 10.5l2.6-4.4 2.6 8 2.4-5.4 1.8 1.8H21.5", 2.2) + line("M2.5 18.4h19", 1.4), title: "Calms the cage" },
  safe: { svg: inked("M4 8h16v12H4Z", PALETTE.steel) + inked("M3 5h18v3H3Z", PALETTE.steelDark, 1.4) + line("M10 12.4h4", 2), title: "Safe" },
  euclid: { svg: inked("M4 6h16v14H4Z", PALETTE.steel) + line("M6.4 13s2.4-3.6 5.6-3.6 5.6 3.6 5.6 3.6-2.4 3.6-5.6 3.6-5.6-3.6-5.6-3.6Z", 1.6) + dot(12, 13, 1.6), title: "Euclid" },
  keter: { svg: inked("M4 10h16v10H4Z", PALETTE.steel) + inked("M2.4 7.6l8-4.2.8 1.8-8 4.2ZM21.6 7.6l-8-4.2-.8 1.8 8 4.2Z", PALETTE.steelDark, 1.2) + line("M9 10l1.6 3.4-2 2.4 1.6 4.2M15.4 10l-1.2 3 1.8 2.6", 1.6), title: "Keter" },
  runs: { svg: chalk("M4.6 12.6l4.6 4.8L19.6 6.4", 2.2), title: "Runs in" },
  // His pick (Last One In, A Hundred Days): his chalk ring round the one the card would take, and an arrow down to it.
  pick: { svg: chalk("M12 9.2a6.4 6.4 0 1 0 .01 0", 2) + chalk("M12 1.8v5M9.8 4.8L12 7l2.2-2.2", 1.6), title: "Picked" },

  // A guard's net on its hoop, with his cards in it.
  net: { svg: line("M3 6.4h18M4.6 6.4c0 8.4 2.6 14 7.4 14s7.4-5.6 7.4-14M9 6.4c0 6 1 10.6 3 13.6M15 6.4c0 6-1 10.6-3 13.6M5.2 11.4h13.6M7 16h10", 1.6), title: "In the net" },
  // An antimemetic field: the palm a card is wiped out in, with the next one's price in it, black, and only a card's empty place while there is none.
  takes: { svg: solid("M6 1.6h10.4v13.2H6Z") + PALM, title: "Antimemetic field" },
  takesNone: { svg: line("M7 5.4V2.6h2.4M13 2.6h2.4v2.8M15.4 11v2.8H13M9.4 13.8H7V11", 1.7) + PALM, title: "Antimemetic field, open" },
  // Beast Mode (2026-12-25): his own head, horns and teeth, for the last fight.
  beastMode: { svg: inked("M4.4 9.2C2.6 7 2.4 4 3.4 1.8 5.4 3 7 4.4 8 6a9 9 0 0 1 8 0c1-1.6 2.6-3 4.6-4.2 1 2.2.8 5.2-1 7.4.9 1.6 1.4 3.4 1.2 5.2C20.4 19 16.8 22 12 22s-8.4-3-8.8-7.6c-.2-1.8.3-3.6 1.2-5.2Z", PALETTE.pink) + dot(8.6, 11.4, 1.5) + dot(15.4, 11.4, 1.5) + solid("M7 15.2h10l-1.6 3-1.7-1.6L12 18.4l-1.7-1.8-1.7 1.6Z"), title: "Beast Mode" },
  // The steps SCP-1471 still has to go: a card with two footprints on it, since each card he plays is one. As asked (2026-12-24): not the draw pile's sign.
  steps: { svg: line("M3 1.8h18v20.4H3Z", 1.8) + shoe(8.6, 14.8, -14) + shoe(15.6, 8.8, 14), title: "Steps to go" },
  // The cards SCP-173 still lets pass: his own eye wide open on it (2026-12-25), filled, so that it isn't the eye of who is watching.
  lets: { svg: inked("M1.4 12C4 6.8 7.6 4.2 12 4.2S20 6.8 22.6 12C20 17.2 16.4 19.8 12 19.8S4 17.2 1.4 12Z", PALETTE.paper, 2) + dot(12, 12, 4.4), title: "Cards it lets pass" },
  // SCP-3199: an egg and one more, and an egg cracked through (2026-12-24).
  lays: { svg: inked("M9.6 4.4C13.6 4.4 16.4 10.4 16.4 14.6A6.8 6.8 0 0 1 2.8 14.6C2.8 10.4 5.6 4.4 9.6 4.4Z", PALETTE.cream) + line("M19.4 3.4v6.4M16.2 6.6h6.4", 2.2), title: "Lays an egg" },
  hatches: { svg: inked("M12 2.4C17 2.4 20.4 9.4 20.4 14.2A8.4 8.4 0 0 1 3.6 14.2C3.6 9.4 7 2.4 12 2.4Z", PALETTE.cream) + line("M3.9 12.6l3.2-2.4 2.9 3.8 3-4 3 3.6 4-3.2", 1.9), title: "Hatches" },
  // A Cell for Two: a heart for a thing in there with someone, and half of one for whoever is left over.
  paired: { svg: inked("M12 20.8C5.2 15.6 2.4 12.2 2.4 8.4a4.9 4.9 0 0 1 9.6-1.6 4.9 4.9 0 0 1 9.6 1.6c0 3.8-2.8 7.2-9.6 12.4Z", PALETTE.pink), title: "Paired" },
  leftOver: { svg: inked("M12 20.8C5.2 15.6 2.4 12.2 2.4 8.4a4.9 4.9 0 0 1 9.6-1.6l-2.6 4 3.4 2.6-3 3Z", PALETTE.pink) + line("M15.6 4.2a4.9 4.9 0 0 1 6 4.2c0 3-1.8 5.8-5.6 9", 1.6), title: "Left over" },
  // A thing not in the cage: a figure on open floor.
  loose: { svg: inked(PERSON(12, 1.15), PALETTE.lilac, 1.4) + line("M2 21.6h20", 2), title: "Loose" },

  // ---- a thing's marks and statuses: chips under their owner ----
  // Any kind of mark: a tag tied to it.
  mark: { svg: inked("M11.6 5.2h8.6v8.6L12 22l-8.6-8.6Z", PALETTE.cream) + dot(16.6, 8.8, 1.5) + line("M16.6 8.8C17 5 18.6 2.8 22 2.4", 1.4), title: "Mark" },
  // The cards aimed at it this turn: an arrow into a ring.
  aimed: { svg: line("M1.8 12h9.4M7.4 7.8l4.2 4.2-4.2 4.2", 2.8) + line(ellipse(17.8, 12, 4.4, 4.4), 2.6), title: "Cards aimed at it" },
  // Cornered: backed into the corner of the room, its hits lifted.
  cornered: { svg: line("M3.4 3v17.6H21", 2.4) + inked(burst(6, 6.8, 3.2, 0, 13.4, 11), PALETTE.lemon, 1.4), title: "Hits harder" },
  // Jumpy: every Loud number lands on it twice.
  spooked: { svg: line("M8.4 3.6v10.4M15.6 3.6v10.4", 2.8) + dot(8.4, 19, 1.8) + dot(15.6, 19, 1.8), title: "Jumpy" },
  // Starstruck: its next hit lands softer.
  starstruck: { svg: inked("M11 2.6l2.4 5.2 5.6.6-4.2 3.8 1.2 5.6-5-2.9-5 2.9 1.2-5.6L3 8.4l5.6-.6Z", PALETTE.lemon, 1.4) + line("M19.4 15.4v5M16.9 17.9h5", 1.6), title: "Starstruck" },
  // A prize he gave it, which it holds instead of its move: a wrapped box in his ribbon.
  house: { svg: inked("M5 10.6h14v10H5Z", PALETTE.cream) + inked("M12 2.8l10 8.6H2Z", PALETTE.pink, 1.6) + inked("M9.9 14h4.2v6.6H9.9Z", PALETTE.deep, 1.2), title: "Moves out" },
  gift: { svg: inked("M4 10h16v10.5H4Z", PALETTE.cream) + inked("M3 7h18v3H3Z", PALETTE.cream, 1.4) + inked("M10.8 7h2.4v13.5h-2.4Z", PALETTE.pink, 1) + line("M12 7c-1.6-3.6-6-3.2-4.4-.2M12 7c1.6-3.6 6-3.2 4.4-.2", 1.6), title: "Prize" },
  // Asleep, in a room one hand long: three Zs, each bigger as they rise.
  asleep: { svg: line("M3 15.4h4.4L3 20.6h4.6", 2) + line("M8.6 8.6h5.6l-5.6 6.8h5.9", 2.3) + line("M14.8 2.6h6.4l-6.4 7.6h6.8", 2.6), title: "Asleep" },
  hiding: { svg: inked(ellipse(8.6, 9.4, 3.2, 3.2), PALETTE.lilac, 1.4) + dot(7.4, 9, 0.9) + inked("M11 3h10v18H11Z", PALETTE.wall), title: "Hiding" },
  counted: { svg: [[5, 18], [10, 18], [10, 12.6], [15, 18], [15, 12.6], [15, 7.2], [20, 18], [20, 12.6], [20, 7.2]].map(([x, y]) => dot(x!, y!, 1.9)).join("") + line("M3 21.4h19", 1.4), title: "Harder each turn" },
  // Creeped Out: a small ghost that stays on it, and lands with every turn's first card.
  creeped: { svg: inked("M4.6 21V11.4a7.4 7.4 0 0 1 14.8 0V21l-2.5-2.2-2.4 2.2-2.5-2.2-2.5 2.2-2.4-2.2Z", PALETTE.lilac) + dot(9.4, 11.4, 1.6) + dot(14.6, 11.4, 1.6), title: "Chills" },
  // Jittery: it shakes on both sides, and jumps at each card aimed at it.
  jittery: { svg: inked(ellipse(12, 12, 5, 5), PALETTE.lemon, 1.6) + dot(10.2, 11.4, 1) + dot(13.8, 11.4, 1) + line("M4.6 6.4L2.8 9.2l1.8 2.8-1.8 2.8 1.8 2.8M19.4 6.4l1.8 2.8-1.8 2.8 1.8 2.8-1.8 2.8", 1.7), title: "More Fright" },
  // Gives Hype: his camera on it, running.
  onCamera: { svg: inked("M15 11l6-3.4v8.8L15 13Z", PALETTE.steelDark, 1.4) + inked("M2.6 6.8h12.6v10.4H2.6Z", PALETTE.cream) + dot(6.4, 10.4, 1.7, PALETTE.ink), title: "Gives Hype" },
  // Special Guest: one more head than it has.
  guest: { svg: inked(PERSON(8.6, 0.88), PALETTE.cream, 1.4) + line("M18.6 5v7M15.1 8.5h7", 2.2), title: "Counts as more" },
  shaken: { svg: line("M4 8c3-3 5 3 8 0s5 3 8 0M4 16c3-3 5 3 8 0s5 3 8 0"), title: "Shaken" },
  exposed: { svg: line("M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 9v3l2 2"), title: "Exposed" },
  bleeding: { svg: solid("M12 2C8 8 6 11 6 14.5A6 6 0 0 0 18 14.5C18 11 16 8 12 2Z"), title: "Bleeding" },

  // ---- intents: a symbol and a number (L74) ----
  hit: { svg: solid(FIST) + line(FINGERS, 1.3, PALETTE.paper), title: "Hit" },
  // No more bars go up this turn: the bars struck through, as a lost move is a fist struck through.
  noBars: { svg: line("M5.4 4v16M9.8 4v16M14.2 4v16M18.6 4v16", 2) + line("M3 20.4L21 3.6", 4.6, PALETTE.paper) + line("M3 20.4L21 3.6", 2.4), title: "No more bars" },
  cut: { svg: line("M4.5 3.5v17M19.5 3.5v17", 2.4) + line("M8.2 8.2l7.6 7.6M15.8 8.2l-7.6 7.6", 2) + inked(ellipse(7, 17.4, 2, 2) + ellipse(17, 17.4, 2, 2), PALETTE.lemon, 1.2), title: "Cuts the bars" },
  // A boss's call: one more thing in through the door.
  call: { svg: line("M14 3h7v18h-7") + inked(PERSON(16.6, 0.66), PALETTE.lilac, 1.2) + line("M2.6 12h8.4M7.8 8.6L11.2 12l-3.4 3.4", 2.2), title: "Calls one in" },
  // The Doorman's door: his Block, and off it an arrow back the way the move came (the Hard tuning, 2026-12-22).
  swing: { svg: inked("M3 5l6-2 6 2v6c0 5-2.6 8-6 10-3.4-2-6-5-6-10Z", PALETTE.tileLight, 1.6) + line("M9 11.6h11.4M16.8 7.6l4 4-4 4", 2.4), title: "Swings back on him" },
  // The scare's burst with an arrow going down: Fright coming off the thing.
  mend: { svg: inked(burst(8, 7.8, 4.2, -Math.PI / 2, 9.2, 10.4), PALETTE.pink, 1.4) + line("M18.6 5v14M15.2 15.6l3.4 3.4 3.4-3.4", 2.2), title: "Fright off" },
  // One of the doors in the Doorman's coat, open, with light in it and out of it (2026-12-25, a ruling: no keys).
  litDoor: { svg: inked("M7 2.6h10.4v18.8H7Z", PALETTE.lemon) + inked("M7 2.6L2.2 5v18L7 21.4Z", PALETTE.door, 1.4) + dot(3.8, 14, 0.9, PALETTE.steel) + line("M20 6.4l2-1.2M20.2 12h2.4M20 17.6l2 1.2", 1.6), title: "Open in his coat" },
  // His cell, and an arrow out of it: he opens it from inside.
  opensOwn: { svg: line("M3.4 3h9.4v5.4M3.4 3v18h9.4v-5.4M6.6 3v18M9.7 3v18", 2) + line("M11.6 12h9.6M17 7.8l4.2 4.2L17 16.2", 2.6), title: "Opens his cell from inside" },
  // Two links of a chain, the lower one open and swinging clear.
  chain: { svg: line("M9 2.6h6a2.6 2.6 0 0 1 2.6 2.6v3.4a2.6 2.6 0 0 1-2.6 2.6H9a2.6 2.6 0 0 1-2.6-2.6V5.2A2.6 2.6 0 0 1 9 2.6Z", 2.6) + line("M9.4 8.4L7 16.6a2.7 2.7 0 0 0 1.9 3.3l4 1.2a2.7 2.7 0 0 0 3.3-1.9l.5-1.7", 2.6), title: "One chain comes off" },
  lost: { svg: solid(FIST) + line("M3.4 3.4l17.2 17.2", 4.4, PALETTE.paper) + line("M3.4 3.4l17.2 17.2", 2.2), title: "Skips its move" },
  // A4 r3 (LN715): Derealizing, a figure going to dashes.
  // An eye half shut: it is not frightened by what it has seen before.
  seen: { svg: line("M2.2 10.4h19.6", 2.6) + line("M2.8 11.4c2.5 4.6 5.6 6.8 9.2 6.8s6.7-2.2 9.2-6.8", 2) + solid("M7.6 10.8h8.8a4.4 4.4 0 0 1-8.8 0Z"), title: "It has seen this card before" },
  // The same fist, hollow: what is written beside it comes a turn from now, and its chip is dashed as all is that is not yet
  // (2026-12-23; it was an hourglass, and read as a count of turns). Which turn, its line says. Regression (2026-12-27): it was "Hits next turn" over
  // "hits for 11 the turn after next".
  winds: { svg: line(FIST, 1.9) + line(FINGERS, 1.4), title: "Hits later" },
  fade: { svg: `<circle cx="12" cy="12" r="9.4" fill="none" stroke="${CUR}" stroke-width="2" stroke-dasharray="2.4 3.2"/>` + line("M12 6.6v4.2M12 13.2v4.2M6.6 12h4.2M13.2 12h4.2", 1.6), title: "Gone when this turn ends" },
  unread: { svg: `<circle cx="12" cy="12" r="9.6" fill="none" stroke="${CUR}" stroke-width="1.6" stroke-dasharray="3 2.6"/>` + line(QUESTION, 2) + dot(12.4, 17.4, 1.3), title: "Unknown move" },

  // ---- a dare: its bet and its forfeit ----
  dare: { svg: inked("M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2Z", PALETTE.paper) + [[8.4, 8.4], [15.6, 8.4], [12, 12], [8.4, 15.6], [15.6, 15.6]].map(([x, y]) => dot(x!, y!, 1.4, PALETTE.ink)).join(""), title: "Dare" },
  forfeit: { svg: inked(ellipse(12, 8, 6.4, 5.4), PALETTE.steel) + line("M12 15.6v6M9 18.8l3 3 3-3", 2) + line("M9.6 6l4.8 4.4", 1.4), title: "Forfeit" },

  // ---- his block between fights: a cell, its days (his chalk tally) ----
  cell: { svg: inked(DOOR, PALETTE.door) + inked("M8.4 6h7.2v5.4H8.4Z", PALETTE.deep, 1.2) + line("M10.8 6v5.4M13.2 6v5.4", 1.2, PALETTE.steel) + dot(16, 15, 1.2, PALETTE.steel), title: "Cell" },
  days: { svg: chalk("M5 4.5l-.6 15M9 4.5l-.6 15M13 4.5l-.6 15M17 4.5l-.6 15M2.8 15.6L20.4 7.6", 1.9), title: "Days" },

  // ---- the plan's marks: the guards' grease pencil (packet section 4), and his chalk ----
  fight: { svg: grease(CROSS.a) + grease(CROSS.b), title: "Fight" },
  hard: { svg: grease(CROSS.a, 2.2) + grease(CROSS.b, 2.2) + `<path d="M12.6 2.4c5.4.2 9.2 4 9 9.4-.2 5.4-4.6 9.4-10 9.4-5.2 0-9-4-9-9.2 0-5.4 4.2-9.4 9.6-9.6" fill="none" stroke="${PALETTE.greaseRed}" stroke-width="2.2" stroke-linecap="round"/>`, title: "Hard fight" },
  unknown: { svg: grease(QUESTION, 2.8) + dot(12.4, 18, 1.7), title: "Unknown" },
  // An Unknown one hand long, seen from the room before it (as asked, 2026-12-24): a sleeper's lid, and no letter Z. One and
  // large: a pair with lashes read as two letters at a phone's size.
  lids: { svg: grease("M2.2 7.4c3.6 8.6 16 8.6 19.6 0", 2.8) + grease("M5.9 12.6l-2.3 3.1M12 14.6v4M18.1 12.6l2.3 3.1", 2.1), title: "Everything asleep" },
  stores: { svg: grease("M3.4 3.8h17.2v16.4H3.4ZM9.1 3.8v16.4M14.9 3.8v16.4", 2) + grease("M5.4 8h1.8M11.1 8h1.8M16.8 8h1.8", 1.8), title: "Lockers" },
  rest: { svg: grease("M4 8.4h16M4 15.8h16M4 4.6v15.2M20 4.6v15.2", 2.2) + grease("M5.8 7.6V6h3.2M5.8 15V13.4h3.2", 1.6), title: "Rest" },
  page: { svg: grease("M3 6.2c3-1.2 6-1.2 9 1 3-2.2 6-2.2 9-1v12c-3-1.2-6-1.2-9 1-3-2.2-6-2.2-9-1ZM12 7.2v12", 2), title: "Read" },
  shop: { svg: grease("M4 4.4h16v15.2H4ZM8.2 8.2h7.6v6.6H8.2Z", 2.2) + grease("M12 10.4v8M9.8 16.2l2.2 2.4 2.2-2.4", 1.6), title: "Shop" },
  boss: { svg: grease("M3 19.6h5v-5h5v-5h5v-5h3", 2.4) + grease("M16.4 2.6v5.4M14.2 4.6l2.2-2.2 2.2 2.2", 1.8), title: "Boss" },
  left: { svg: chalk("M12 21V4.4M6.6 9.6L12 3.8l5.4 5.8", 2.4), title: "Walked past" },
  waits: { svg: inked(PERSON(7.6, 0.72) + PERSON(16.4, 0.72), PALETTE.lilac, 1.4), title: "Waiting" },

  // ---- G2 (the unit "look", 2026-12-17): a card's raised face, the cover's past videos and the Site's book, the gate ----
  // A card's raised face (screens.json "Card reward": the raised face shows wherever a card is inspected; "Deck view": on
  // a toggle): a card of paper with two chevrons rising on it. Ruth's page raises a card, so nothing of it is his pink.
  raised: { svg: inked("M5.6 3h12.8v18H5.6Z", PALETTE.paper) + line("M8.6 12.6L12 9.2l3.4 3.4M8.6 17.2L12 13.8l3.4 3.4", 2.2, PALETTE.ink), title: "Raised face" },
  // His past videos (screens.json "Run history"): a stack of them, the front one's picture a plain triangle in the
  // current colour, so it never reads as the cover's pink play button.
  videos: { svg: line("M7.4 3.4h13.2v10", 1.6) + inked("M3.4 7h13.4v13.6H3.4Z", PALETTE.paper) + solid("M8.4 10.6v6.4l5.4-3.2Z", PALETTE.ink), title: "Past videos" },
  // The Site's book: Ruth's fat cream ring binder (packet "Character colours"), its rings on the spine and a label.
  book: { svg: inked("M5 3h14v18H5Z", PALETTE.cream) + line("M9 4v16", 1.6, PALETTE.ink) + inked(ellipse(9, 8, 1.5, 1.5) + ellipse(9, 16, 1.5, 1.5), PALETTE.steel, 1) + inked("M11.6 6.6h5v3.4h-5Z", PALETTE.paper, 1.2), title: "The book" },
  // A card handed back worse than it was (SCP-914's 1:1 and Coarse): the raised face's card, its chevrons falling.
  lowered: { svg: inked("M5.6 3h12.8v18H5.6Z", PALETTE.paper) + line("M8.6 7.4L12 10.8l3.4-3.4M8.6 12l3.4 3.4 3.4-3.4", 2.2, PALETTE.ink), title: "Made worse" },
  // Act 3's last stop, the front gate (story 6.1, 6.2), in the guards' grease pencil as the plan's other marks: two
  // posts and a gate of bars braced corner to corner.
  gate: { svg: grease("M3.4 21V3.4M20.6 21V3.4", 2.6) + grease("M3.4 7.2h17.2M3.4 19.4h17.2M3.6 19.2L20.4 7.4", 1.8) + grease("M9.1 7.2v12.2M14.9 7.2v12.2", 1.4), title: "Front gate" },
};
