// Named marks stay in the shell's 24-unit box. Shrink the real equipment
// projections for the map and card faces. Keep abstract marks simple for
// legibility at the smallest chip size.
import { pile } from "./frame/draw.ts";
import { forge, monolith } from "./skin/cards.ts";
import { courseStone } from "./skin/rooms.ts";
import { bundle, construction, crossed, cuttingEdge, farHit, implement, tiers, whetted } from "./skin/equipment.ts";
import { Raster } from "./skin/voxels.ts";
import type { GlyphName } from "./shape.tsx";
import { INK, RUN } from "./skin.tsx";

function miniature(r: Raster) {
  return `<svg width="24" height="24" viewBox="0 0 ${r.w} ${r.h}" shape-rendering="crispEdges">${r.paths()}</svg>`;
}

/** The shield a plate holds her Guard in (the shell's BlockShield), the one sign of Guard everywhere (as asked, 2026-12-23). */
const guard = (): string => `<g transform="translate(0.9 0.2) scale(0.92)">${inked("M12 1L22 5V12C22 18 17.5 22.5 12 25C6.5 22.5 2 18 2 12V5Z", INK.guard)}</g>`;

function lampstone() {
  const r = new Raster(18,18);
  r.box(0,1,0,12,12,12,INK.amber,"glass");
  r.fill(1,2,10,10,INK.lamp);
  r.fill(4,5,4,4,INK.moss);
  r.fill(0,0,15,1,INK.bark);
  return miniature(r);
}

/** A shape in its own ink, with the keyline round it. */
const inked = (d: string, fill: string, w = 1.4): string => `<path d="${d}" fill="${fill}" stroke="${INK.key}" stroke-width="${w}" stroke-linejoin="miter"/>`;
/** A line in the current colour, or an ink. */
const line = (d: string, w = 2.2, ink = "currentColor"): string => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="miter"/>`;
/** A flat shape in the current colour, no keyline. */
const solid = (d: string): string => `<path d="${d}" fill="currentColor"/>`;
/** A line in an ink with the keyline round it. */
const keyed = (d: string, ink: string, w = 2.4): string => line(d, w + 1.8, INK.key) + line(d, w, ink);
/** A flat square in an ink, no line: a cube's face, or a light on it. */
const flat = (x: number, y: number, w: number, h: number, fill: string): string => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`;

/** A block: a square, its face a shade lighter along its top (the light falls from above), the keyline round it. */
const block = (x: number, y: number, w: number, h: number, ink: string): string => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${ink}" stroke="${INK.key}" stroke-width="1.4"/>` + `<rect x="${x + 0.9}" y="${y + 0.9}" width="${Math.max(0.5, w - 1.8)}" height="${Math.max(0.5, Math.min(1.6, h * 0.2))}" fill="${INK.paper}" fill-opacity="0.35"/>`;

const PICK_HEAD = "M2.4 8.4L13.2 1.2L22.8 4.8L14.4 10.8L20.4 22.8L10.8 14.4L3.6 19.2Z";
const HEART = "M12 22.8L1.2 10.8V4.8L7.2 1.2L12 6L16.8 1.2L22.8 4.8V10.8Z";
const FANG = "M2.4 2.4H21.6L16.8 9.6L12 22.8L7.2 9.6Z";
const LUMP = "M12 1.2L22.1 9.6L16.8 22.1H7.2L1.9 9.6Z";
const STAR = "M12 2V22M20.7 7L3.3 17M20.7 17L3.3 7";

/** A glyph's name, as Names prints it under its chip. */
export const glyphTitle = (g: string): string => (glyphs as Readonly<Record<string, { readonly title: string }>>)[g]?.title ?? g;

export const glyphs: Readonly<Record<GlyphName, { readonly svg: string; readonly title: string }>> = {
  // ---- the belt and the piles ----
  health: { svg: inked(HEART, INK.health), title: "Health" },
  // A coin of gold with a square hole.
  gold: { svg: `<path d="M12 2.2a9.8 9.8 0 1 0 0.01 0ZM9.6 9.6V14.4H14.4V9.6Z" fill="${INK.gold}" fill-rule="evenodd" stroke="${INK.key}" stroke-width="1.4"/>` + line("M6.4 7.6A7 7 0 0 1 9 5.2", 1.4, INK.paper), title: "Gold" },
  // A lump of ore in its metal's ink where a page names its metal (bar.tsx `OreCount`, through `--ore-fill` and
  // `--ore-vein`; T7 r1 fixer, 2026-12-09, the verifier's finding 7), else bluesilver with a pale band.
  ore: {
    svg: `<path d="${LUMP}" style="fill:var(--ore-fill, ${INK.bluesilver})" stroke="${INK.key}" stroke-width="1.4" stroke-linejoin="miter"/><path d="M5.6 12H10.4V9.6H14.4V12H18.4" fill="none" style="stroke:var(--ore-vein, ${INK.paper})" stroke-width="2" stroke-linejoin="miter"/>`,
    title: "Ore",
  },
  deck: { svg: block(8.4, 1.2, 13.2, 16.8, INK.unread) + block(2.4, 6, 13.2, 16.8, INK.slate) + flat(5.4, 12, 7.2, 1.6, INK.paper), title: "Deck" },
  // Three cards held in a fan: the hand's size, beside the deck's sign (found.tsx, 2026-12-23).
  hand: { svg: `<g transform="rotate(-24 12 24)">${block(7, 4.4, 10, 14, INK.paperDim)}</g><g transform="rotate(24 12 24)">${block(7, 4.4, 10, 14, INK.paperDim)}</g>` + block(7, 3, 10, 14.4, INK.paper), title: "Hand" },
  // One card of the pile as it stands on her belt (frame/draw.ts), so a pile has one sign everywhere.
  draw: { svg: miniature(pile("draw:1")), title: "Draw pile" },
  discard: { svg: miniature(pile("discard:1")), title: "Discard pile" },
  exhausted: { svg: miniature(pile("exhausted:1")), title: "Once a fight" },

  // ---- intents and a hit's words ----
  // A pick's head coming down: a wedge with a notch.
  hit: { svg: inked(PICK_HEAD, INK.hit), title: "Hit" },
  guard: { svg: guard(), title: "Guard" },
  rise: { svg: keyed("M4.2 10.8L12 3L19.8 10.8", INK.moss) + keyed("M4.2 19.2L12 11.4L19.8 19.2", INK.moss), title: "Rise" },
  // The fang: the caves' things, starved in the dark.
  ravenous: { svg: inked(FANG, INK.paper) + flat(10.8, 2.4, 2.4, 6, INK.rose), title: "Ravenous" },
  reach: { svg: block(7.8, 12.6, 7.8, 9.6, INK.stone) + line("M2.2 20C3 3.4 19 3.4 20.4 15.4", 3.2, INK.hit) + line("M16.4 13.2L20.4 17.6L23.6 12.6", 3.2, INK.hit), title: "Passes walls" },
  // The same with its arc in dashes (2026-12-24, as asked: "the dashed blow with the arc of a blow past walls").
  "reach-later": { svg: block(7.8, 12.6, 7.8, 9.6, INK.stone) + `<path d="M2.2 20C3 3.4 19 3.4 20.4 15.4" fill="none" stroke="${INK.hit}" stroke-width="3.2" stroke-dasharray="5 3.2"/>` + line("M16.4 13.2L20.4 17.6L23.6 12.6", 3.2, INK.hit), title: "If you wake him" },
  // Out of a hole in the rock, toward her: what comes from behind (2026-12-23, as asked: "its own sign").
  behind: { svg: inked("M1.2 21.6V7.2L4.8 2.4H12L15.6 7.2V21.6Z", INK.stone) + flat(4.2, 7.2, 8.4, 13.2, INK.key) + line("M7.2 13.8H21", 3.2, INK.hit) + line("M16.8 9L21.6 13.8L16.8 18.6", 3.2, INK.hit), title: "From behind" },
  batter: { svg: block(12, 2.4, 9.6, 9, INK.stone) + block(12, 12.6, 9.6, 9, INK.stone) + line("M15 3.6L17.4 8.4L15.4 12.6L17.8 18", 1.4, INK.key) + line("M1.8 7.2L6 12L1.8 16.8M6 7.2L10.2 12L6 16.8", 2.2, INK.hit), title: "Batters walls" },
  stretch: { svg: block(1.6, 7.2, 6.4, 6.4, INK.stone) + block(8.8, 7.2, 6.4, 6.4, INK.stone) + block(16, 7.2, 6.4, 6.4, INK.stone) + line("M2.4 18.6H21.6", 2.6, INK.hit), title: "Each block of your longest stretch" },
  // Two fangs over an arrow back to her: 2026-12-24, as asked, the one sign of his rule stands under a foe from the first
  // turn, so its shape says it at 15 px, in one ink.
  snap: { svg: solid("M1.2 0.6H22.8V5.4H20.7L17.4 13.8L14.1 5.4H9.9L6.6 13.2L3.3 5.4H1.2Z") + line("M21 19.2H8", 3) + solid("M8.7 14.6L0.9 19.2L8.7 23.8Z"), title: "Snaps back" },
  // The same over a wall: hers is the snap no wall meets.
  "snap-past": { svg: solid("M1.2 0.6H22.8V5.4H20.7L17.4 12.6L14.1 5.4H9.9L6.6 12.6L3.3 5.4H1.2Z") + solid("M9.9 18.6H15.3V23.4H9.9Z") + line("M21 22.8C21 13.8 6.6 13.2 4.8 19.2", 2.8) + solid("M0.6 16.8L9 18L3.6 24Z"), title: "Snaps back past walls" },
  // A horn: the call that brings more in (packet section 8). As asked (2026-12-23), the one horn of the game, only where a
  // foe calls others or a room cleared brings them, its number how many come: the health of one on his way wears the heart.
  arrive: { svg: inked("M1.2 9L4.8 7.8C6 13.2 9 15 12 13.2C14.4 11.7 15 8.4 13.2 4.2L21.6 1.2C24.6 10.2 21.6 18 15 20.7C8.4 23.4 1.8 18 1.2 9Z", INK.gold) + line("M14.4 5.1L20.9 2.9", 2.6, INK.brass) + line("M6.6 18.6L9.6 14.4", 2.2, INK.brass), title: "Calls" },
  // Who sleeps in the rock by the seam (2026-12-23, a first-time player: he and one who comes this turn wore one sign and one number, "only hover tells them apart").
  asleep: { svg: line("M2.4 9.6H12.6L2.4 21.6H12.6", 2.8, INK.rime) + line("M14.4 2.4H21.6L14.4 10.8H21.6", 2.4, INK.rime), title: "Asleep" },
  flee: { svg: block(15.6, 3.6, 7.2, 16.8, INK.unread) + line("M13.2 12H2.4M6.6 7.8L2.4 12L6.6 16.2", 2.2), title: "Flees" },
  act: { svg: inked("M12 1.2L14.4 9.6L22.8 12L14.4 14.4L12 22.8L9.6 14.4L1.2 12L9.6 9.6Z", INK.paperDim), title: "Acts" },
  // A foe just in (core rule 54): come in, and waiting out the foes' turn: an arrow to a slab with a pause on it (T7 r6
  // fixer, 2026-12-09, looker-rules 2).
  waits: { svg: line("M1.8 12H9.6M6.4 8.4L10 12L6.4 15.6", 2.2) + block(12, 3.6, 10.8, 16.8, INK.paperDim) + flat(14.9, 8.4, 1.8, 7.2, INK.text) + flat(18.1, 8.4, 1.8, 7.2, INK.text), title: "Just in" },
  // What can't be seen: a "?" on a block of the dark (as asked, 2026-12-23, in place of a shut eye).
  unread: { svg: block(1.8, 2.4, 20.4, 19.2, INK.unread) + keyed("M8.4 8.6C8.4 5 15.6 5 15.6 8.6C15.6 11.6 12 11.4 12 14.4", INK.paper) + flat(10.7, 16.8, 2.6, 2.6, INK.paper), title: "Hidden" },

  // ---- the chassis's four statuses: Undermined and Blinded are the pool's (core's exposed and shaken), and Cracks the
  // pool's own (A3 r1, the integrator, 2026-12-12: a foe's chip wears its status id; P-quarry's join) ----
  // A block split by a crack in the strike's rose.
  cracks: { svg: block(2.4, 2.4, 19.2, 19.2, INK.stone) + line("M12 2.4L9.6 8.4L14.4 12L10.2 16.8L12 21.6", 2, INK.hit), title: "Cracks" },
  grit: { svg: inked("M12 2.4L14.4 8.4H21L15.6 12.6L17.4 19.8L12 15.6L6.6 19.8L8.4 12.6L3 8.4H9.6Z", INK.stone), title: "Grit" },
  exposed: { svg: line("M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z") + flat(10.2, 10.2, 3.6, 3.6, INK.hit), title: "Undermined" },
  shaken: { svg: line("M3.6 8.4H7.2V4.8H12V8.4H16.8V4.8H20.4M3.6 18H7.2V14.4H12V18H16.8V14.4H20.4"), title: "Blinded" },
  bleeding: { svg: inked("M12 1.8L18 10.8V18L14.4 21.6H9.6L6 18V10.8Z", INK.rose), title: "Bleeding" },

  // ---- a foe's marks on the course ----
  // A pennant in the strike's rose (T7 r1 fixer, 2026-12-09, the verifier's finding 6: a bar and a chevron read as the
  // letter K beside the other marks).
  front: { svg: line("M6 2.4V21.6", 2.4) + inked("M7.2 3H20.4L16.8 7.8L20.4 12.6H7.2Z", INK.rose) + line("M3 21.6H10.2", 2.2), title: "In front" },
  // A lampstone on its post, lit (packet section 4: "lampstone, pale green-white, on a post").
  lit: { svg: miniature(construction("lamp")), title: "Lit" },
  // A broad unlit core and cold rim stay visible on all three plates.
  dark: { svg: flat(9,11,6,11,INK.ice) + flat(5,1,14,14,INK.rime) + flat(8,4,8,8,INK.panel), title: "In the dark" },
  // The wall of three stones that Guard is, and a blow through it (2026-12-23).
  // A round moon, never a square one (packet section 7), with a night thing's bite out of it.
  night: { svg: `<path d="M12 2.4a9.6 9.6 0 1 0 8.6 13.8a6.6 6.6 0 1 1 -4.4 -12.8A9.6 9.6 0 0 0 12 2.4Z" fill="${INK.rime}" stroke="${INK.key}" stroke-width="1.4"/>`, title: "Night thing" },
  // The dark drawing in: a wedge from each side, and what light is left between them. The wedges are the strike's rose: in
  // the dark's own ink they could not be seen on a foe's plate.
  closing: { svg: inked("M1.2 3.6H6L9.6 12L6 20.4H1.2Z", INK.rose) + inked("M22.8 3.6H18L14.4 12L18 20.4H22.8Z", INK.rose) + flat(10.8, 9, 2.4, 6, INK.gold), title: "Dark draws in" },
  stone: { svg: inked("M4.8 22.8V9.6L7.2 4.8L12 2.4L16.8 4.8L19.2 9.6V22.8Z", INK.slate) + flat(8.4, 9.6, 3.6, 2.4, INK.slateDeep) + flat(13.2, 14.4, 3.6, 2.4, INK.slateDeep), title: "Turned to stone" },
  // A move lost, whatever took it: a light it shied from or a card's stone (T7 r1 p1 fixer, 2026-12-09, looker-rules 2,
  // looker-first-timer F4: a wolf that shied read "Turned to stone").
  lost: { svg: `<circle cx="12" cy="12" r="9.6" fill="${INK.paper}" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 2.2"/>` + flat(8.4, 7.2, 2.4, 9.6, INK.text) + flat(13.2, 7.2, 2.4, 9.6, INK.text), title: "Skips" },
  // The flag at the end: the fight is over before this comes, a card on the blocks or a foe's move.
  late: { svg: solid("M2.4 1.2H5.4V22.8H2.4Z") + `<path d="M6 2.4H22.2V15.6H6Z" fill="none" stroke="currentColor" stroke-width="1.2"/>` + solid([0, 1, 2].flatMap((r) => [0, 1, 2, 3].flatMap((c) => ((r + c) % 2 === 0 ? [`M${6 + 4.05 * c} ${2.4 + 4.4 * r}h4.05v4.4h-4.05Z`] : []))).join("")), title: "Too late" },
  // A move that comes to nothing by itself, its foe felled before it acts: the strike's head struck
  // through, never the pause a light or a stone puts on a move (T7 r7 fixer, 2026-12-10, looker-rules 4). Its name is
  // one word (G2 r1 p1, looker-screen 9): with Names on, "Comes to nothing" under each of three foes took the fight past
  // its 30 words at rest.
  void: { svg: `<circle cx="12" cy="12" r="9.6" fill="${INK.paper}" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 2.2"/>` + `<g transform="translate(5.4 5.4) scale(0.55)">${inked(PICK_HEAD, INK.hit, 2.4)}</g>` + line("M5.4 18.6L18.6 5.4", 2.4, INK.text), title: "Fizzles" },

  // ---- what a foe will do to a thing of Wren's (signs.tsx) ----
  // Flat shapes in the tag's own ink, cut out of it where a part is told from another: read at 17 px on a phone.
  spear: { svg: solid("M1.2 22.8L3 13.2L7.2 12L12 16.8L10.8 21Z") + line("M9 15L22.2 1.8", 2.8) + line("M7.2 9.6L14.4 16.8", 2.2), title: "Spear" },
  // A block of wall with a bite out of it: a Stone Hound's. Fangs are the snap's (2026-12-24, as asked: "both teeth at 15 px").
  bitten: { svg: `<path d="M1.8 1.8H9.6C9 5.4 10.8 7.2 13.8 6.6C13.2 9.6 15 11.4 17.4 10.8C16.8 13.2 18.6 15 22.2 14.4V22.2H1.8ZM1.8 11.4V13.2H12V11.4ZM7.8 13.2V22.2H9.6V13.2Z" fill="currentColor" fill-rule="evenodd"/>`, title: "Bite" },
  // Her light between its teeth.
  "eats-light": { svg: solid("M1.2 0.6H22.8V4.2L19.2 8.4L15.6 4.2H8.4L4.8 8.4L1.2 4.2Z") + solid("M1.2 23.4H22.8V19.8L19.2 15.6L15.6 19.8H8.4L4.8 15.6L1.2 19.8Z") + flat(6.6, 6.6, 10.8, 10.8, INK.amber) + flat(8.4, 8.4, 7.2, 7.2, INK.lamp) + flat(10.8, 10.8, 2.4, 2.4, INK.moss), title: "Eats a light" },
  // A light in a tied sack.
  sack: { svg: solid("M8.4 6.6L6.6 1.2H17.4L15.6 6.6C20.4 9 22.8 13.8 21.6 18.6C20.4 22.8 3.6 22.8 2.4 18.6C1.2 13.8 3.6 9 8.4 6.6Z") + flat(7.8, 10.8, 8.4, 8.4, INK.key) + flat(8.7, 11.7, 6.6, 6.6, INK.lamp) + line("M7.8 6.6H16.2", 1.6, INK.key), title: "Light in his sack" },
  // An open palm held out from below with a fan of cards on it: the King's hand comes from above and closes (`claim`).
  tolls: { svg: solid("M22.8 12.6V22.8H13.2L0.9 18.3L1.8 15L9.6 17.4H15V15H9V12.6Z") + `<g transform="rotate(-18 8 11)">${block(1.8, 1.4, 6.6, 9, INK.paperDim)}</g><g transform="rotate(18 12 11)">${block(12, 1.4, 6.6, 9, INK.paperDim)}</g>` + block(6.9, 0.8, 6.8, 9.8, INK.paper), title: "Takes from your hand" },
  // What she hears as noise, and the blow that comes of it.
  hears: { svg: line("M1.8 6A9 9 0 0 1 1.8 18M1.8 1.2A15 15 0 0 1 1.8 22.8", 2.8, INK.rose) + `<g transform="translate(8 3.6) scale(0.7)">${inked(PICK_HEAD, INK.hit)}</g>`, title: "Hears you" },
  // One card on its way in by the gap in the shell.
  "gets-in": { svg: solid("M13.2 0.6H17.4V6.6H13.2ZM13.2 17.4H17.4V23.4H13.2Z") + block(1.2, 7.2, 7.2, 9.6, INK.paper) + solid("M10.2 6.6L20.4 12L10.2 17.4Z"), title: "Gets in" },
  "must-hit": { svg: `<circle cx="12" cy="12" r="7.6" fill="none" stroke="currentColor" stroke-width="3"/>` + line("M12 1.4V6M12 18V22.6M1.4 12H6M18 12H22.6", 2.8) + flat(9.9, 9.9, 4.2, 4.2, "currentColor"), title: "Must be hit" },
  // Cards laid side by side, counted: its number is what he calls ("=3").
  called: { svg: block(1.2, 4.2, 6.2, 9.6, INK.paper) + block(8.9, 4.2, 6.2, 9.6, INK.paper) + block(16.6, 4.2, 6.2, 9.6, INK.paper) + line("M2.4 18.6H21.6", 2.6), title: "Cards he calls" },
  // A hand closing on it from above.
  // A card in two arms.
  carried: { svg: solid("M7.2 1.2H16.8V12.6H7.2Z") + line("M3.4 9V18.6H20.6V9", 3.6), title: "Carried off" },
  claim: { svg: solid("M4.8 1.2H19.2V10.8H4.8Z") + line("M6.4 9.6V18M10.4 9.6V21.6M14.4 9.6V20.4M18.1 9.6V16.2M18.6 3.6L22.2 9.6", 3), title: "Taken" },
  boulder: { svg: `<path d="M2.4 22.2L1.2 13.8L4.8 6L11.4 1.8L18.6 3.6L22.8 11.4V22.2ZM5.6 8.6L10 11.4L8.8 20.4L11.4 20.4L12.4 11.4L18.4 5.4L16.6 4.6L11 9.4L6.8 6.8Z" fill="currentColor" fill-rule="evenodd"/>`, title: "Stone" },
  // A rock on its way, what it leaves behind it on the right.
  broken: { svg: `<path d="M1.2 7.2H22.8V22.2H1.2ZM10.8 7.2L7.2 12L11.4 15L8.4 22.2H12L15.6 14.4L11.4 11.4L14.4 7.2Z" fill="currentColor" fill-rule="evenodd"/>` + line("M12 1.8V5.4M6 2.4L7.8 5.4M18 2.4L16.2 5.4", 2.2), title: "Broken ground" },
  rolls: { svg: `<path d="M8.4 5.4L14.4 8.4L16.2 14.4L13.2 20.4L7.2 22.2L2.4 18.6L1.2 12L3.6 7.2ZM6.6 10.2L9.6 12.6L8.4 17.4H10.8L12 12L8.4 9Z" fill="currentColor" fill-rule="evenodd"/>` + line("M13.2 3.6H22.8M18 9H22.8M18.6 15H22.8", 2.6), title: "Rolls here" },
  // A shield with a bar across it: nothing gets in.
  stopped: { svg: `<path d="M12 1.2L22.2 4.8V12C22.2 17.4 18 21 12 22.8C6 21 1.8 17.4 1.8 12V4.8ZM5.4 9.6V13.8H18.6V9.6Z" fill="currentColor" fill-rule="evenodd"/>`, title: "Stopped" },
  // An arrow against a bar: a hit goes no further than the coil's end.
  coil: { svg: line("M1.8 12H11.4", 3.6) + solid("M9.6 5.4L17.4 12L9.6 18.6Z") + line("M20.4 1.8V22.2", 3.6), title: "No further" },
  // A body in three pieces, thin at the tail, and an arrow up into the one straight over it: The Adder's.
  over: { svg: solid("M0.6 5.4H6.6V9H0.6Z") + solid("M8.1 3H15.9V9H8.1Z") + solid("M17.4 0.6H23.4V9H17.4Z") + solid("M12 11.1L19.2 17.7H14.1V23.4H9.9V17.7H4.8Z"), title: "Straight over it" },
  // A ring grown on a shell, and one with a piece struck out of it.
  ring: { svg: `<path d="M12 1.2A10.8 10.8 0 1 0 12 22.8A10.8 10.8 0 1 0 12 1.2ZM12 6.6A5.4 5.4 0 1 1 12 17.4A5.4 5.4 0 1 1 12 6.6Z" fill="currentColor" fill-rule="evenodd"/>`, title: "Ring" },
  "ring-broken": { svg: line("M6.4 6.4A8.1 8.1 0 1 0 17.6 6.4", 5.4) + solid("M9 1.2L13.2 4.8L10.8 8.4L15 12L10.2 10.8L7.8 6.6Z"), title: "Breaks a ring" },
  // A plate of the King's gold with a piece struck off it, and one with a piece hung on.
  "gold-off": { svg: solid("M1.2 1.2H16.8V8.4L12 10.8L13.8 15.6L9.6 21H1.2Z") + solid("M17.4 13.2L22.8 15.6L20.4 22.8L13.8 21Z"), title: "Off his number" },
  // The Geode's lid thrown open, and a point of ore struck out of it.
  "stone-open": { svg: solid("M1.2 13.2H15.6L13.8 21.6H3.6Z") + solid("M16.2 12.6L10.2 4.2L13.8 1.2L20.4 3.6L22.8 9.6L20.4 14.4Z"), title: "It opens" },
  "ore-out": { svg: solid("M9.6 0.6L16.2 7.8L12 18H7.2L3 7.8Z") + solid("M17.4 13.2L22.8 15.6L20.4 22.8L13.8 21Z"), title: "Knocks ore out" },
  "gold-on": { svg: solid("M1.2 1.2H15V13.2H1.2Z") + line("M15.6 12V22.2M10.4 17.1H20.8", 3.4), title: "Hangs plates on" },
  pushed: { svg: solid("M1.2 8.4H11.4V2.4L22.8 12L11.4 21.6V15.6H1.2Z"), title: "Pushed" },
  bolt: { svg: solid("M14.4 0.6L3 13.8H10.2L7.8 23.4L21 9.6H13.2Z"), title: "Shock" },
  crawler: { svg: line("M12 0.6V7.2", 1.8) + solid("M7.2 9.6L12 6L16.8 9.6L15.6 16.8L12 19.8L8.4 16.8Z") + line("M7.8 10.2L3 6.6L1.2 12M8.4 14.4L3.6 15L2.4 21M16.2 10.2L21 6.6L22.8 12M15.6 14.4L20.4 15L21.6 21", 2), title: "Hangs here" },
  "got-up": { svg: solid("M12 1.2L20.4 10.2H15V16.2H9V10.2H3.6Z") + solid("M2.4 18.6H21.6V22.8H2.4Z"), title: "Got up" },
  // A light falling out of the sack.
  loosed: { svg: solid("M6 1.2H18V4.2H6ZM7.2 5.4H16.8V13.2H7.2Z") + solid("M12 23.4L4.8 16.2H19.2Z"), title: "Light falls out" },
  turned: { svg: line("M19.8 14.4A8.4 8.4 0 1 1 14.4 4.2", 3) + solid("M12.6 0L21.6 4.8L13.8 10.2Z"), title: "Turns" },
  // A leg on its broad stone foot, as the King's house has them (skin/walker.ts).
  foot: { svg: solid("M9.6 0.6H14.4V9.6H9.6Z") + solid("M7.2 10.8H16.8L22.8 17.4V22.8H1.2V17.4Z"), title: "Foot" },
  // A post going over.
  topples: { svg: `<g transform="rotate(34 8 19)">${solid("M4.8 1.2H11.4V19.2H4.8Z")}</g>` + solid("M1.2 19.8H22.8V23.4H1.2Z"), title: "Falls onto him" },
  // The Gas Toad's gas over a block; and the blast it goes off in, a flame with its heart cut out (2026-12-24, as asked: one sign for both its numbers, nowhere else in the game).
  gas: { svg: line("M1.8 6.6C5.2 3 8.4 10.2 12 6.6C15.6 3 18.8 10.2 22.2 6.6M1.8 12.6C5.2 9 8.4 16.2 12 12.6C15.6 9 18.8 16.2 22.2 12.6M1.8 18.6C5.2 15 8.4 22.2 12 18.6C15.6 15 18.8 22.2 22.2 18.6", 2.6), title: "Gas" },
  blast: { svg: `<path d="M12.6 0.6L17.4 6.6L17 10.2L19.6 7.8L22.2 14.4L19.2 20.4L12 23.4L4.8 20.4L1.8 14.4L4.8 7.8L7 11.4L8.4 5.4ZM12.4 11.4L8.4 16.8L9.6 20.4H14.4L15.6 16.8Z" fill="currentColor" fill-rule="evenodd"/>`, title: "Blast" },
  // Sleep struck through.
  wakes: { svg: line("M2.4 9.6H12.6L2.4 21.6H12.6", 3) + line("M14.4 2.4H21.6L14.4 10.8H21.6", 2.6) + line("M1.8 2.4L22.2 21.6", 2.8), title: "Wakes him" },
  thrown: { svg: `<g transform="rotate(-20 12 7)">${solid("M4.8 2.4H19.2V11.4H4.8Z")}</g>` + solid("M12 23.4L4.2 16.2H9V13.2H15V16.2H19.8Z"), title: "Thrown down" },
  // A card half sunk in a stone.
  // The Risen Stone broken apart, its two halves leaning from each other on the ground (2026-12-24, as asked: "the sign itself becomes the Risen Stone in two halves on the ground").
  halves: { svg: `<g transform="translate(0.6 0) rotate(-10 5.4 22.8)">${solid("M5.4 22.8V7.2H4.2V1.8H12.6L10.6 6.4L13.6 10.8L10.4 15.6L12.4 22.8Z")}</g><g transform="translate(-0.6 0) rotate(10 18.8 22.8)">${solid("M18.8 22.8V7.2H20V1.8H12.6L10.6 6.4L13.6 10.8L10.4 15.6L12.4 22.8Z")}</g>`, title: "Breaks apart" },
  stuck: { svg: solid("M7.8 1.2H18V10.8H7.8Z") + solid("M1.8 22.8L3.6 13.2H6.6L9 15.6L13.2 13.2L18 14.4L21 12.6L22.2 22.8Z"), title: "Sticks" },
  "foe-pick": { svg: line("M6 21.6L15.6 8.4", 3.2) + `<path d="M3.6 6C10.2 1.8 18 3.6 21.6 15" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="butt"/>`, title: "His pick" },

  // ---- the course ----
  // One block under its span.
  width: { svg: block(4.8, 9.6, 14.4, 12, INK.slateLight) + line("M3.6 4.8H20.4M3.6 2.4V7.2M20.4 2.4V7.2", 1.8), title: "Width" },
  // Three steps of the ladder: wood, bluesilver, roots-metal.
  tier: { svg: miniature(tiers()), title: "Level" },
  twice: { svg: line("M4.8 6L10.8 12L4.8 18M12 6L18 12L12 18", 2.6), title: "Activates twice" },
  // The same exposed vein as in the row.
  seam: { svg: miniature(courseStone({ place: "salt", face: "bluesilver", frozen: false })), title: "Seam" },
  // What a card digs, in its words' own word ("Digs 2", 2026-12-23): the vein with a pick in it.
  digs: { svg: miniature(courseStone({ place: "salt", face: "bluesilver", frozen: false })) + keyed("M20.4 21.6L8.4 6.6", INK.bark, 2.4) + keyed("M3.6 12L8.4 6.6L15 3.6", INK.paper, 2.4), title: "Digs" },
  // Rose, and in a sign's own ink on the foes' rose (signs.tsx `SignTag`), where it was seen by nobody.
  noise: { svg: `<g style="color:var(--noise-ink, ${INK.rose})">${solid("M3 17.4H6.6V21H3Z")}${line("M4.8 13.2A6 6 0 0 1 10.8 19.2M4.8 8.4A10.8 10.8 0 0 1 15.6 19.2M4.8 3.6A15.6 15.6 0 0 1 20.4 19.2")}</g>`, title: "Noise" },
  // A drystone wall: blocks laid with no mortar, in a bond.
  wall: { svg: miniature(construction("wall")), title: "Wall" },
  // A Lampstone: the light that leaves its block after its Work, a block of lampstone set down on the ground.
  // A4 carry (2026-12-19; ADDENDUM 10 item 5): "Light", where it was "Lampstone": the lamp marks every light, a Lamp Cairn or
  // a Glowworm Jar too, and what a face counts by it is the lights lit, not the Lampstones.
  lamp: { svg: lampstone(), title: "Light" },
  // Light the Room: the light that grows, never the Lampstone's block (LN108): a pane of lampstone in a frame of four
  // posts, its rays out past the frame.
  "light-room": { svg: miniature(construction("light-room")), title: "Growing light" },
  // A spike: a shard of ore rising off its block, with no top.
  spike: { svg: miniature(construction("spike")), title: "Spike" },
  // What lies on a block (on-block.tsx), each flat in the one ink of its sign: a flake; a heap with grains over it; three cuts of a chisel; a block with a hole in it; a block with a jagged split through it.
  ice: { svg: line("M12 1.6V22.4M21 6.8L3 17.2M21 17.2L3 6.8M8.6 3.4L12 6.6L15.4 3.4M8.6 20.6L12 17.4L15.4 20.6", 2.4), title: "Ice" },
  sand: { svg: solid("M1 22V18.6H4.4V15.2H7.8V11.8H14.6V15.2H18V18.6H23V22ZM9.6 2H13V5.4H9.6ZM3.6 7.4H7V10.8H3.6ZM16.4 7H19.8V10.4H16.4Z"), title: "Sand" },
  marked: { svg: solid("M2.6 2.4H7.6L5.8 21.6H3.4ZM9.6 2.4H14.6L12.8 21.6H10.4ZM16.6 2.4H21.6L19.8 21.6H17.4Z"), title: "Marks" },
  drilled: { svg: `<path d="M1.6 1.6H22.4V22.4H1.6ZM9 6.4V8.4H7V15H9V17H15V15H17V8.4H15V6.4Z" fill="currentColor" fill-rule="evenodd"/>`, title: "Drilled" },
  flaw: { svg: solid("M1.6 1.6H13.8L9.4 9.4L13.8 12.4L8 22.4H1.6Z") + solid("M17.8 1.6H22.4V22.4H12L18 11.2L13.6 8.2Z"), title: "Flaw" },
  // The row a Rocking Stone weighs: a slab level on a point.
  balance: { svg: block(1.2, 6, 21.6, 5.4, INK.stone) + inked("M12 12L18 21.6H6Z", INK.slateLight), title: "Balance" },
  frozen: { svg: block(2.4, 2.4, 19.2, 19.2, INK.rime) + keyed("M12 6V18M17.2 9L6.8 15M17.2 15L6.8 9", INK.guard, 1.6), title: "Frozen" },
  work: { svg: block(1.8, 13.2, 6, 7.2, INK.slateLight) + block(9, 13.2, 6, 7.2, INK.slateLight) + block(16.2, 13.2, 6, 7.2, INK.slateLight) + keyed("M3 6.6H19.2M16.2 3.6L19.2 6.6L16.2 9.6", INK.work, 2), title: "Work" },
  lift: { svg: block(4.8, 14.4, 14.4, 7.2, INK.stone) + line("M12 11.4V2.4M8.4 6L12 2.4L15.6 6", 2.2), title: "Lift" },
  // A thing that stands on its block for the fight: a post set on a block.
  stands: { svg: miniature(monolith(INK.slateLight)), title: "Stays" },
  // An arrow into an empty block: a word for the next card with nothing there to change (looker-rules 4).
  idle: { svg: line("M1.8 12H10.2M7.2 8.4L10.8 12L7.2 15.6", 2.2) + `<rect x="13.2" y="4.8" width="9" height="14.4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.6 2"/>`, title: "Changes nothing" },
  // What the roads count (round 9): a Cairn standing, three stones stacked smaller up; an edge, a blade of bluesilver
  // with its bright edge (A4 r2, 2026-12-18, LN449: titled "Edge", since no edge is "worked").
  cairn: { svg: miniature(construction("stands")), title: "Cairn" },
  edge: { svg: miniature(cuttingEdge()), title: "Tool" },

  // A card's own picture where the art run has none, named for what the card does (T7 r6 fixer, 2026-12-09,
  // looker-first-timer F10).
  far: { svg: miniature(farHit()), title: "Last foe" },
  // G2 r2 (looker-first-timer F5, F6): pictures of cards with none of their own, one for each card the forge raises. A
  // mattock: a wooden haft under a heavy head with an edge at each end.
  mattock: { svg: miniature(implement("mattock")), title: "Mattock" },
  // A sledge: a haft under a block of a head.
  sledge: { svg: miniature(implement("maul")), title: "Sledgehammer" },
  // Hone and Staircase wore one ladder on the forge's tiles (2026-12-22): a blade on its stone, and steps that rise to
  // the right.
  hone: { svg: miniature(whetted()), title: "Honed" },
  grain: { svg: block(1.2, 16.2, 7.2, 6, INK.slate) + block(8.4, 10.2, 7.2, 12, INK.stone) + block(15.6, 4.2, 7.2, 18, INK.gold), title: "Steps" },
  // A flash of the lamp's light.
  dazzle: { svg: inked("M12 1.2L14.4 8.4L21.6 6L16.8 12L21.6 18L14.4 15.6L12 22.8L9.6 15.6L2.4 18L7.2 12L2.4 6L9.6 8.4Z", INK.lamp) + flat(10.2, 10.2, 3.6, 3.6, INK.moss), title: "Dazzle" },
  // A wall with an arrow rising from it: walls raised.
  fold: { svg: block(1.2, 15.6, 10.8, 6.6, INK.stone) + block(12, 15.6, 10.8, 6.6, INK.stone) + block(6.6, 9, 10.8, 6.6, INK.stone) + keyed("M12 7.2V1.8M8.4 5.1L12 1.5L15.6 5.1", INK.moss, 2), title: "Raised walls" },
  topple: { svg: `<g transform="rotate(-24 15 21)">${block(10.8, 13.2, 8.4, 7.2, INK.stone)}${block(10.8, 4.8, 8.4, 7.2, INK.stone)}</g>` + line("M2.4 8.4L6.6 12L2.4 15.6", 2.4, INK.hit) + line("M1.8 22.2H22.2", 1.8), title: "Topple" },

  // ---- between fights ----
  // Two picks crossed.
  fight: { svg: miniature(crossed(false)), title: "Fight" },
  // A harder fight: the picks crossed, in rose, with a star of gold over them.
  elite: { svg: miniature(crossed(true)), title: "Harder fight" },
  // A shaft going down: dig on.
  on: { svg: block(1.2, 9.6, 7.2, 13.2, INK.turf) + block(15.6, 9.6, 7.2, 13.2, INK.turf) + line("M12 1.8V16.8M7.8 12.6L12 16.8L16.2 12.6", 2.4), title: "Dig on" },
  // Keld's forge: a block of stone with its warm mouth, a hammer over it (no flame: packet section 1).
  forge: { svg: miniature(forge()), title: "Forge" },
  // A paper slip: its own marks in the text's ink, so they read on a dark slab too.
  card: { svg: block(5.4, 2.4, 13.2, 19.2, INK.paper) + flat(8.4, 6, 7.2, 1.6, INK.text) + flat(10.2, 15, 3.6, 3.6, INK.uncommon), title: "Card" },
  // One for one: an arrow each way.
  trade: { svg: line("M2.4 7.2H20.4M15 1.8L20.4 7.2L15 12.6", 2.6) + line("M21.6 16.8H3.6M9 11.4L3.6 16.8L9 22.2", 2.6), title: "Traded for" },
  // A4 r3 (2026-12-19; LN469): an event's stop, a stone with a question on it, since which event stands there is drawn as
  // the run comes to it.
  event: { svg: block(3.6, 2.4, 16.8, 19.2, INK.stone) + keyed("M8.4 8.4C8.4 4.8 15.6 4.8 15.6 8.4C15.6 11.4 12 11.4 12 14.4", INK.paper) + flat(10.8, 16.8, 2.4, 2.4, INK.paper), title: "Event" },
  // A4 carry (2026-12-19; ADDENDUM 10 item 3): a card's picture where it wore the hit's and hits nothing. Cast the Light:
  // a block's one way out fanned to three in lamplight. Night Eyes: an eye under the lamp's rays.
  spread: { svg: block(1.2, 8.4, 7.2, 7.2, INK.stone) + keyed("M8.4 12L20.4 3.6M8.4 12H21.6M8.4 12L20.4 20.4", INK.lamp, 1.8), title: "To every foe" },
  reveal: { svg: line("M2.4 15.6C5.4 10.8 8.4 9.6 12 9.6C15.6 9.6 18.6 10.8 21.6 15.6C18.6 20.4 15.6 21.6 12 21.6C8.4 21.6 5.4 20.4 2.4 15.6Z", 1.8) + flat(10.2, 13.8, 3.6, 3.6, INK.bluesilver) + keyed("M12 1.8V5.4M4.8 3.6L7.2 7.2M19.2 3.6L16.8 7.2", INK.lamp, 1.6), title: "Shows their moves" },
  // The hand's two marks (2026-12-22), on a card left in it and on the card that does it: a card pinned up in rose, and a
  // card under the lamp's rays. "Just in" is a foe's word, and the Lampstone's lamp is worn by lights alone.
  kept: { svg: block(4.2, 5.4, 15.6, 16.8, INK.paper) + flat(7.2, 12, 9.6, 1.8, INK.text) + flat(7.2, 16.2, 6, 1.8, INK.text) + block(9, 1.2, 6, 7.2, INK.rose), title: "Stays in your hand" },
  fires: { svg: block(6.6, 9, 10.8, 13.2, INK.paper) + flat(9.6, 13.2, 4.8, 4.8, INK.hit) + keyed("M12 1.8V5.4M3.6 3L6.6 6.6M20.4 3L17.4 6.6", INK.lamp, 2), title: "Activates from your hand" },
  // Rock no way goes through (B5.27-run-page): a block of shut rock, barred.
  shut: { svg: block(1.8, 1.8, 20.4, 20.4, INK.folkDeep) + line("M6 6L18 18M18 6L6 18", 2.6, INK.paperDim), title: "Shut" },
  // A keepsake, wherever one is counted or paid.
  relic: { svg: miniature(bundle()), title: "Keepsake" },
  // The act's boss at the foot of its map (A1 r2, 2026-12-12, LN162): a crown cut square, in rose, on a block of stone.
  boss: { svg: block(3, 15.6, 18, 6.6, INK.stone) + inked("M3.6 14.4V4.8L8.4 9.6L12 2.4L15.6 9.6L20.4 4.8V14.4Z", INK.rose) + flat(10.8, 9.6, 2.4, 2.4, INK.gold), title: "Boss" },
  // ---- G2 (the look unit, 2026-12-12): the depth, the statistics, the house, the kit, a peek ----
  // The depth: the run's layer cut open, turf over violet soil over blue stone (`RUN.open`), with Wren's mustard pennant
  // at the band she has dug to.
  depth: { svg: block(9, 1.8, 12.6, 5.4, INK.turf) + block(9, 7.2, 12.6, 6.6, RUN.open[0]) + block(9, 13.8, 12.6, 8.4, RUN.open[1]) + inked("M1.2 14.4H5.4L8.4 17.4L5.4 20.4H1.2Z", INK.work), title: "Depth" },
  // The run's counts: a slate with a gate of tally marks cut in it.
  stats: { svg: block(1.8, 3.6, 20.4, 16.8, INK.slate) + line("M5.4 7.2V16.8M8.4 7.2V16.8M11.4 7.2V16.8M14.4 7.2V16.8M3.6 15L16.2 9", 1.8, INK.paper) + line("M18.6 7.2V16.8", 1.8, INK.paper), title: "This run" },
  // The house (packet section 4, `bg.home.day`): a front of cut blue-grey stone under its flat roof, the green hill
  // behind it, its door shut and its two windows lit.
  house: { svg: block(6, 1.2, 12, 5.4, INK.turf) + block(3.6, 9.6, 16.8, 12.6, INK.stone) + block(1.8, 6.6, 20.4, 3.6, INK.slateDeep) + flat(10.2, 14.4, 3.6, 7.8, INK.dress) + flat(5.4, 12.6, 3, 3, INK.lamp) + flat(15.6, 12.6, 3, 3, INK.lamp), title: "House" },
  // A stall by the road, its awning over its counter, in one tone. As asked (2026-12-23): "a small stall with an awning", so
  // that on the map the coin is gold and nothing else.
  stall: { svg: inked("M5.4 10.8H7.8V16.2H16.2V10.8H18.6V16.2H21.6V22.2H2.4V16.2H5.4Z", INK.paper) + inked("M4.2 1.8H19.8L22.8 7.8V12H18.6V10.2H14.1V12H9.9V10.2H5.4V12H1.2V7.8Z", INK.paper) + line("M8.7 1.8L7.6 10.2M15.3 1.8L16.4 10.2", 1.4, INK.key), title: "Stall" },
  // The act she is in, a signpost in one tone: the depth beside it counts her rows (2026-12-23, as asked: one sign for each).
  signpost: { svg: inked("M10.2 1.2H13.8V4.2H18.6L22.8 8.4L18.6 12.6H13.8V22.8H10.2V12.6H3.6V4.2H10.2Z", INK.paper), title: "Act" },
  // Nothing of the run is kept: a written leaf struck through in the rose of a loss.
  unkept: { svg: block(4.2, 1.8, 15.6, 20.4, INK.paper) + flat(7.2, 6, 9.6, 1.8, INK.text) + flat(7.2, 10.2, 9.6, 1.8, INK.text) + flat(7.2, 14.4, 6, 1.8, INK.text) + keyed("M2.4 20.4L21.6 3.6", INK.rose, 3), title: "Not saving" },
  // A keeper's thing the kit holds (content/kit.ts): a pack strapped shut, its buckle gold.
  kit: { svg: line("M7.2 9.6C7.2 2.4 16.8 2.4 16.8 9.6", 2.2, INK.wood) + block(3, 8.4, 18, 13.8, INK.pack) + block(3, 8.4, 18, 5.4, INK.apron) + flat(10.8, 12, 2.4, 3.6, INK.gold), title: "Keeper" },
  // A card's next tier: the card, and behind it the same card raised to bluesilver, its corner turned up.
  // A card of the deck going out, an arrow off it in the rose of a hit: what the trader's removal does (G2 r1 p1).
  out: { svg: block(2.4, 4.2, 12, 15.6, INK.paper) + flat(5.4, 8.4, 6, 1.6, INK.text) + flat(5.4, 12, 4.2, 1.6, INK.text) + keyed("M10.8 12H21.6M18 8.4L21.6 12L18 15.6", INK.rose, 2.2), title: "Take out" },
  // The act's map: a folded sheet, the way on it and its end (as asked, 2026-12-24: one sign for the map).
  map: { svg: inked("M1.4 5.6L8.4 2.6V18.8L1.4 21.8Z", INK.paper) + inked("M8.4 2.6L15.6 5.6V21.8L8.4 18.8Z", INK.paperDim) + inked("M15.6 5.6L22.6 2.6V18.8L15.6 21.8Z", INK.paper) + line("M4.6 17.4L7.4 12.8L12 14.8L15.6 11.6", 1.9, INK.unread) + line("M16.8 5.8L20.8 10M20.8 5.8L16.8 10", 2.1, INK.hit), title: "Map" },
  peek: { svg: block(9.6, 1.8, 12, 15.6, INK.bluesilver) + line("M12.6 7.8L15.6 4.8L18.6 7.8", 2, INK.text) + block(2.4, 6.6, 12, 15.6, INK.paper) + flat(5.4, 10.2, 6, 1.6, INK.text) + flat(5.4, 13.8, 4.2, 1.6, INK.text), title: "Next level" },
};
