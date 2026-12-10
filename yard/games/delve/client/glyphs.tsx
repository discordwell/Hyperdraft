// Delve's glyphs (the T7 unit "look", 2026-12-09): every name of shape.tsx `GLYPHS`, each an SVG body in a 24-unit box,
// with its name for a tooltip and for label mode. Drawn in the print (docs/yard/delve/style/packet.md section 6): flat
// inks outlined in the current colour, so a glyph keeps its edge on a paper chip and on the dark run bar alike. A few
// carry their own ink, as the packet gives it: health a sea-glass drop (not a heart), a coin of silver with a hole, a
// lump of bluesilver ore, the strike's head in madder rose, Rise's chevrons in moss, rime's frost star in azure, the
// unread stamp a dashed lilac `?`. Terrain and items are drawn in code, never generated (LN9); none is a box-built
// creature, a heart row, an anvil or a top-and-two-sides cube (research.md, "Belongs to one game").

import type { GlyphName } from "./shape.tsx";
import { INK } from "./skin.tsx";

/** A shape in its own ink, outlined in the current colour. */
const inked = (d: string, fill: string, w = 1.6): string => `<path d="${d}" fill="${fill}" stroke="currentColor" stroke-width="${w}" stroke-linejoin="round"/>`;
/** A shape filled in the current colour. */
const solid = (d: string): string => `<path d="${d}" fill="currentColor"/>`;
/** A line in the current colour, or an ink. */
const line = (d: string, w = 2.2, ink = "currentColor"): string => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** A line in an ink with a keyline round it in the current colour. */
const keyed = (d: string, ink: string, w = 2.6): string => line(d, w + 1.8) + line(d, w, ink);
const dot = (cx: number, cy: number, r: number, fill = "currentColor"): string => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;

/** A carved block face: a square with its corners cut a little. */
const block = (x: number, y: number, w: number, h: number): string => {
  const c = Math.min(w, h) * 0.12;
  return `M${x + c} ${y}H${x + w - c}L${x + w} ${y + c}V${y + h - c}L${x + w - c} ${y + h}H${x + c}L${x} ${y + h - c}V${y + c}Z`;
};

const DROP = "M12 2.6C12 2.6 5.2 10.4 5.2 15A6.8 6.8 0 0 0 18.8 15C18.8 10.4 12 2.6 12 2.6Z";
const LAMP = "M12 2.5L19.4 9.2L15.6 18.4L8.7 18.1L4.8 9.8Z";
const PICK = { handle: "M6 20.4L16.3 7.2", head: "M5.4 6.3A9.6 7.8 0 0 1 19.2 2.3" };
const FROST = "M12 2V22M20.7 7L3.3 17M20.7 17L3.3 7";
const QUESTION = "M9.2 9.3a2.9 2.9 0 1 1 4.3 2.5c-1.1.6-1.5 1.3-1.5 2.5";

export const glyphs: Readonly<Record<GlyphName, { readonly svg: string; readonly title: string }>> = {
  // ---- the run bar and the piles ----
  health: { svg: inked(DROP, INK.seaglass), title: "Health" },
  gold: { svg: `<path d="M12 3.5a8.5 8.5 0 1 0 0.01 0ZM12 9.6a2.4 2.4 0 1 0 0.01 0Z" fill="${INK.sky}" fill-rule="evenodd" stroke="currentColor" stroke-width="1.6"/>`, title: "Gold" },
  // A lump of ore: slate with azure veins, or, where a page names its metal (bar.tsx `OreCount`, through `--ore-fill` and
  // `--ore-vein`), the metal's own ink with paper veins (T7 r1 fixer, 2026-12-09, the verifier's finding 7: two metals on
  // the bar differed only by the nugget's outline).
  ore: {
    svg: `<path d="M22.7 13.2L19.3 16.7L15.3 18.7L10.8 19.3L5.1 19.2L3.8 15L4.9 11.6L5.6 7.6L10.6 6L15.5 7.3L18 10.2Z" style="fill:var(--ore-fill, ${INK.slateLight})" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M6.7 11.5L10.8 13.9L14.9 10.8M12 17.3L16.8 15.8" fill="none" style="stroke:var(--ore-vein, ${INK.azure})" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    title: "Ore",
  },
  deck: { svg: line("M8 3.5h10.5a1.5 1.5 0 0 1 1.5 1.5v13", 1.8) + inked(block(4, 6.5, 12, 15), INK.paper) + line("M7 10.5h6", 1.8, INK.azure), title: "Deck" },
  draw: { svg: inked(block(7, 2.5, 12, 15), INK.prussian) + inked(block(4, 6.5, 12, 15), INK.prussian) + line("M7 9.5h6v9H7Z", 1, INK.sky), title: "Draw pile" },
  discard: { svg: `<g transform="rotate(-12 12 12)">${inked(block(8, 3, 11, 14), INK.paper)}</g>${inked(block(4, 7, 11, 14), INK.paper)}${line("M7 11h5", 1.6, INK.key)}`, title: "Discard pile" },
  exhausted: { svg: inked("M5 4.5H11L9.6 9.5L12 13.5L10.2 20.5H5Z", INK.paper) + inked("M13.5 3.5H19V19.5H13L14.8 13.5L12.5 9.5Z", INK.paper), title: "Used up" },

  // ---- intents and a hit's words ----
  hit: { svg: line(PICK.handle, 2.6) + keyed(PICK.head, INK.rose, 2.8), title: "Hit" },
  guard: { svg: inked("M2.4 2.9L21.6 1.4L22.1 6.2L1.9 7.2Z", INK.slateLight) + inked("M9.1 6.9L14.9 6.7L14.4 21.2L9.6 21.2Z", INK.slateLight) + line("M4.3 22.4H19.7", 1.9), title: "Guard" },
  rise: { svg: keyed("M4.3 10.6L12 2.9L19.7 10.6", INK.moss) + keyed("M4.3 18.2L12 10.6L19.7 18.2", INK.moss), title: "Rise" },
  ravenous: { svg: inked("M3 9.5C6 3.5 18 3.5 21 9.5L18 9.5L16.5 12.5L15 9.5L13.5 12.5L12 9.5L10.5 12.5L9 9.5L7.5 12.5L6 9.5Z", INK.rose) + inked("M3 14.5C6 20.5 18 20.5 21 14.5L18 14.5L16.5 11.8L15 14.5L13.5 11.8L12 14.5L10.5 11.8L9 14.5L7.5 11.8L6 14.5Z", INK.rose), title: "Ravenous" },
  reach: { svg: inked(block(8.5, 13, 7, 8), INK.slateLight) + line("M3 19C4.5 6 19.5 6 21 17", 2.2) + line("M18.2 14.8L21 17.6L23.2 14.4", 2.2), title: "Passes walls" },
  batter: { svg: inked(block(11, 3, 10, 8.5), INK.slateLight) + inked(block(11, 12.5, 10, 8.5), INK.slateLight) + line("M14.5 4L17 8.5L15 12.5L17.5 17", 1.6) + line("M2.5 7.5L6.5 12L2.5 16.5M6 7.5L10 12L6 16.5", 2.2, INK.rose), title: "Batters walls" },
  rime: { svg: keyed(FROST, INK.azure, 2.4), title: "Rime" },
  snap: { svg: line("M20.5 8.5C16 3 7 4 5.5 11", 2.2) + line("M2.8 8.4L5.4 11.6L8.6 9.2", 2.2) + keyed("M6 18L8.5 14.5L11 18L13.5 14.5L16 18L18.5 14.5", INK.rose, 2.2), title: "Snaps back" },
  arrive: { svg: line("M3 12h13M11 6l6 6-6 6M21 4v16"), title: "Arrives" },
  flee: { svg: line("M21 12H8M13 6l-6 6 6 6M3 4v16"), title: "Flees" },
  act: { svg: `${dot(12, 12, 3)}${line("M12 3v3M12 18v3M3 12h3M18 12h3")}`, title: "Acts" },
  // A foe just in (core rule 54): come in, and waiting out the foes' turn, an arrow to the pause of a lost move (T7 r6
  // fixer, 2026-12-09, looker-rules 2).
  waits: { svg: line("M2 12H9.5M6.5 8.5L10 12L6.5 15.5", 2.2) + `<rect x="12.5" y="4.5" width="10" height="15" rx="2.5" fill="${INK.paper}" stroke="currentColor" stroke-width="1.6"/>` + line("M15.8 8.5V15.5M19.2 8.5V15.5", 2.2, INK.sky), title: "Just in" },
  unread: { svg: `<rect x="2.5" y="2.5" width="19" height="19" rx="3" fill="${INK.deep}" stroke="${INK.lilac}" stroke-width="1.8" stroke-dasharray="3.2 2.4"/>${line(QUESTION, 2.2, INK.lilac)}${dot(12, 17.2, 1.4, INK.lilac)}`, title: "Hidden" },

  // ---- the chassis's four statuses, for a scripted frame ----
  grit: { svg: solid("M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7Z"), title: "Grit" },
  exposed: { svg: line("M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM12 9v3l2 2"), title: "Exposed" },
  shaken: { svg: line("M4 8c3-3 5 3 8 0s5 3 8 0M4 16c3-3 5 3 8 0s5 3 8 0"), title: "Shaken" },
  bleeding: { svg: solid("M12 2C8 8 6 11 6 14.5A6 6 0 0 0 18 14.5C18 11 16 8 12 2Z"), title: "Bleeding" },

  // ---- a foe's marks on the course ----
  // A pennant in the strike's madder rose (T7 r1 fixer, 2026-12-09, the verifier's finding 6: a bar and a chevron read as
  // the letter K beside the other marks).
  front: { svg: line("M6 3V21.5", 2.4) + inked("M6.8 3.6L20.5 8.6L6.8 13.6Z", INK.rose) + line("M3 21.5H10", 2.2), title: "In front" },
  lit: { svg: inked(LAMP, INK.lamp) + line("M12 3L11.2 17.6", 1.4, INK.seaglass) + line("M3 20.5C6 23 18 23 21 20.5", 1.8, INK.litRing), title: "Lit" },
  dark: { svg: `<path d="${LAMP}" fill="${INK.nightViolet}" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.6 2" stroke-linejoin="round"/>`, title: "In the dark" },
  night: { svg: inked("M15 3.5A8.5 8.5 0 1 0 20.5 17A7 7 0 1 1 15 3.5Z", INK.sky), title: "Night thing" },
  stone: { svg: inked("M7 21C5.5 15 6 9 8.5 5.5C10.5 2.5 15 2.5 16.5 6C18 10 18 16 17 21Z", INK.slate) + line("M12.5 6L11 11L13 14.5L11.5 19", 1.4), title: "Turned to stone" },
  // A move lost, whatever took it: a light it shied from or a card's stone (T7 r1 p1 fixer, 2026-12-09, looker-rules 2,
  // looker-first-timer F4: a wolf that shied read "Turned to stone").
  lost: { svg: `<circle cx="12" cy="12" r="9.2" fill="${INK.paper}" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 2.2"/>` + line("M9.4 8V16M14.6 8V16", 2.6), title: "Loses its move" },
  // A move that comes to nothing by itself, its foe felled or the fight over before it acts: the strike's head struck
  // through, never the pause a light or a stone puts on a move (T7 r7 fixer, 2026-12-10, looker-rules 4: a wolf the row
  // would fell wore "Loses its move", the chip a player had learned meant a light or a Pail).
  void: { svg: `<circle cx="12" cy="12" r="9.2" fill="${INK.paper}" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 2.2"/>` + line(PICK.handle, 2) + keyed(PICK.head, INK.rose, 2) + line("M5.5 18.5L18.5 5.5", 2.4), title: "Comes to nothing" },

  // ---- the course ----
  // One block under its span: a face repeats it once per block of width (table.tsx `faceLine`), so the blocks drawn are
  // the card's width (T7 r6 fixer, 2026-12-09, looker-rules 1: it drew two blocks, so a Pick showed two and a Sledge six).
  width: { svg: inked(block(5, 9.5, 14, 12), INK.slateLight) + line("M4 5H20M4 3V7M20 3V7", 1.8), title: "Width" },
  tier: { svg: inked("M3.5 20.5V15H8.5V20.5Z", INK.slateLight) + inked("M9.5 20.5V10H14.5V20.5Z", INK.azure) + inked("M15.5 20.5V4H20.5V20.5Z", INK.gem), title: "Tier" },
  twice: { svg: line("M5 6l6 6-6 6M12 6l6 6-6 6", 2.6), title: "Fires twice" },
  seam: { svg: inked(block(3, 3, 18, 18), INK.slateLight) + line("M3.5 14L8 10.5L12 13L16 9L20.5 11", 3.4) + line("M3.5 14L8 10.5L12 13L16 9L20.5 11", 1.8, INK.quartz), title: "Seam" },
  noise: { svg: dot(5, 19, 1.8, INK.rose) + line("M5 13.5A5.5 5.5 0 0 1 10.5 19M5 9A10 10 0 0 1 15 19M5 4.5A14.5 14.5 0 0 1 19.5 19", 2.2, INK.rose), title: "Noise" },
  wall: { svg: inked(block(2.5, 15, 9, 6.5), INK.slateLight) + inked(block(12.5, 15, 9, 6.5), INK.slateLight) + inked(block(6.5, 8.5, 11, 6.5), INK.slateLight) + inked(block(8.5, 2, 7, 6.5), INK.slateLight), title: "Wall" },
  lamp: { svg: inked(block(4, 4, 16, 16), INK.lamp) + line("M12 12L8.5 7.5M12 12L16.5 10.5M12 12L10.5 17", 1.6, INK.litRing) + dot(12, 12, 2.2, INK.moss), title: "Lampstone" },
  spike: { svg: inked("M8 18.5L11 3L14 4.5L16.5 18.5Z", INK.gem) + inked(block(5, 18, 14, 4), INK.slateLight), title: "Spike" },
  frozen: { svg: inked(block(3, 3, 18, 18), INK.frost) + keyed("M12 6V18M17.2 9L6.8 15M17.2 15L6.8 9", INK.azure, 1.8), title: "Frozen" },
  work: { svg: inked(block(2.5, 13, 5.5, 7), INK.slateLight) + inked(block(9.25, 13, 5.5, 7), INK.slateLight) + inked(block(16, 13, 5.5, 7), INK.slateLight) + line("M3 7.5H19.5M16.5 4.5L19.5 7.5L16.5 10.5", 2.2), title: "Work" },
  lift: { svg: inked(block(5, 14.5, 14, 7), INK.slateLight) + line("M12 12V3M8.5 6.5L12 3L15.5 6.5", 2.2), title: "Lift" },
  // A cairn of three stones: the card stays on its block for the fight (looker-rules 5).
  stands: { svg: inked("M4 21.5C4 18.4 8 17.2 12 17.2S20 18.4 20 21.5Z", INK.slateLight) + inked("M6.5 16.6C6.5 13.8 9.2 12.4 12 12.4S17.5 13.8 17.5 16.6Z", INK.slateLight) + inked("M8.8 11.8C8.8 8.4 10.2 6.6 12 6.6S15.2 8.4 15.2 11.8Z", INK.slateLight) + line("M12 2.5V4.8", 2), title: "Stands" },
  // An arrow into an empty block: a word for the next card with nothing there to change (looker-rules 4).
  idle: { svg: line("M2.5 12H10.5M7.5 8.5L11 12L7.5 15.5", 2.2) + `<path d="${block(13, 5, 9, 14)}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2.6 2"/>`, title: "Changes nothing" },

  // A card's own picture where the art run has none, named for what the card does: the screen reader named the Chisel's
  // "Passes walls" and Topple's "Batters walls", a foe's words for its hit (T7 r6 fixer, 2026-12-09, looker-first-timer F10).
  far: { svg: line("M3 19.5C5 8 14.5 4.5 19.5 12", 2.2) + line("M16.4 11.4L19.8 12.6L20.6 9.1", 2.2) + dot(4, 20.5, 1.9, INK.rose) + inked("M17.5 21.5C17.5 18.2 18.6 16 20.2 16S22.8 18.2 22.8 21.5Z", INK.rose, 1.4), title: "Farthest foe" },
  topple: { svg: `<g transform="rotate(-24 15 21)">${inked(block(10, 13, 9, 7.5), INK.slateLight)}${inked(block(10, 4.5, 9, 7.5), INK.slateLight)}</g>` + line("M2.5 8L7 12L2.5 16", 2.4, INK.rose) + line("M2 21.5H22", 1.8), title: "Topple" },

  // ---- between fights ----
  fight: { svg: line("M5 20L17 6M19 20L7 6", 2.4) + keyed("M13 5.5A6 5 0 0 1 21 4.5M11 5.5A6 5 0 0 0 3 4.5", INK.rose, 2.4), title: "Fight" },
  elite: { svg: line("M5 21L16 8.5M19 21L8 8.5", 2.4) + keyed("M12.5 8A6 5 0 0 1 20 7M11.5 8A6 5 0 0 0 4 7", INK.rose, 2.2) + inked("M12 0.8L13 3.2L15.5 3.5L13.6 5L14.2 7.5L12 6.2L9.8 7.5L10.4 5L8.5 3.5L11 3.2Z", INK.gem, 1.2), title: "Hard fight" },
  on: { svg: line("M12 3v11M7.5 9.5L12 14l4.5-4.5", 2.2) + line("M3 19h6M15 19h6", 2.2) + inked("M9 18.6C9 21.8 15 21.8 15 18.6Z", INK.deep, 1.4), title: "Dig on" },
  forge: { svg: inked(block(3, 14, 8.5, 7.5), INK.slateLight) + inked(block(12.5, 14, 8.5, 7.5), INK.slateLight) + inked("M12 1.8L15.4 7.6L12 13L8.6 7.6Z", INK.quartz) + `<path d="M12 5.3L13.3 7.6L12 9.8L10.7 7.6Z" fill="${INK.sun}"/>`, title: "Forge" },
  // A paper slip's own marks are in the keyline's ink, so they read on the dark run bar too.
  card: { svg: inked(block(5.5, 2.5, 13, 19), INK.paper) + line("M8.5 6.5h7", 1.6, INK.key) + `<circle cx="12" cy="17.5" r="1.8" fill="none" stroke="${INK.key}" stroke-width="1.4"/>`, title: "Card" },
};
