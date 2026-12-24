// Only Skating's one skin, `vigil` (docs/yard/only-skating/style/packet-vigil.md; T7 r5, the look unit, 2026-12-20; it
// replaces the retired zine ink of T7 r1, LN518, LN527). Every colour of the client's own parts lives here (the colour
// lint, packages/shell/test/theme.test.ts): the shell's tokens, the game's own as `--game-<name>`, `PALETTE`, the inks of
// the page's parts, and `FIGURE_INKS`, the inks the stand-ins are drawn in (standins.tsx). The look's 3D code and its
// composed overlay keep theirs in `client/skin/` (`palette.ts`, `ui.ts`); the page's inks are those of the overlay
// (`ui.ts`), value for value, so a page drawn here and a composed screen print the same inks.
//
// The rules the inks keep (packet section 1, "Colour by role"; L58, L61):
// - The interface is dark iron and slate, its letters bone, its trim dull brass; panels are flat.
// - Rose is the war's light alone: a hit, a landing's ring, the rim on a figure. Nobody wears it.
// - Scuff's is verdigris (her plate, her health, what she is about to touch, her pen on the map).
// - The gods' is violet on black, theirs alone (a debt, a blessing, a Bailiff's Dues, each god's mark).
// - Each kind of trick has one pale ink, the same wherever the kind is shown (LN617): flip pale blue, spin pale gold,
//   grind amber, Hands pale olive. No kind wears the gods' violet or Scuff's verdigris.
// - No ink is red, and the warm inks are small: the grind's amber, the Grip plate, the dull brass trim and the bone of
//   the letters (look.test.tsx holds both).

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import type { Kind } from "./shape.tsx";

/** The page's inks, by role (the composed overlay's, client/skin/ui.ts). */
export const PALETTE = {
  // ---- the interface: dark iron and slate ----
  /** The page's dark, behind everything (ui.ts `ink`). */
  ink: "#171b25",
  /** A deeper dark: a shadow, the stage's shade. */
  night: "#090b10",
  /** Slate: a card's face, a chip, the line's read-out. */
  slate: "#262f3a",
  slateDeep: "#1e2630",
  /** A plate's trough, the bar under a figure's health. */
  trough: "#292d3c",
  /** An iron plate: a control (the kicktail, Continue, the map). */
  iron: "#334051",
  /** The iron's worn edge. */
  ironEdge: "#8797a6",
  /** A card frame's edge, and the line between parts. */
  rule: "#83878a",
  line: "#67646a",
  // ---- the letters ----
  /** Bone: the letters (ui.ts `paper`). */
  bone: "#f1ebd8",
  boneDim: "#e6dbc3",
  /** Pearl: a quieter letter, a pile's word, a mark of no one's. */
  pearl: "#b9c5d3",
  /** Dull brass: the act, the trim, a rare card, a coin. */
  brass: "#d6c58b",
  brassDeep: "#ad8b4f",
  // ---- the light ----
  /** The war's rose, light alone: a hit, a landing's ring, a figure's rim (packet 1: never a cloth). */
  rose: "#ff8fbe",
  /** The landing ring's well. */
  roseDeep: "#451c34",
  /** A foe's health on its plate, in the war light's shade. */
  roseShade: "#581c3f",
  // ---- Scuff's ----
  /** Weathered verdigris (ui.ts `sea`): her plate, her health's ink, the focus, her pen. */
  verdigris: "#7cdcbc",
  verdigrisDeep: "#0f5949",
  // ---- the gods' ----
  /** Their violet (ui.ts `violet`): a crack's lip, a debt's count, a blessing's frame. */
  violet: "#ceacff",
  /** Black at the heart of a crack. */
  pitch: "#090611",
  /** A blessing's plate: black edged violet. */
  godsGround: "#302940",
  // ---- the kinds of trick (ui.ts `kindInk`; LN617) ----
  flip: "#9bc8ea",
  spin: "#f2da85",
  grind: "#e3b16e",
  hands: "#c3d28d",
  // ---- Grip, her own count (LN600): a fist on a brass plate ----
  gripPlate: "#563e28",
  gripEdge: "#987849",
  gripFist: "#efd983",
} as const;

export type InkName = keyof typeof PALETTE;

/** Each kind's one ink (LN617). */
export const KIND_INK: Readonly<Record<Kind, string>> = { flip: PALETTE.flip, spin: PALETTE.spin, grind: PALETTE.grind, hands: PALETTE.hands };

/**
 * The inks a stand-in figure, picture or page is drawn in (standins.tsx), by the role names its drawings use: a dark
 * silhouette in the look's inks (packet section 5: a figure's shadow side falls near black, its cloth keeps a dark dye)
 * with a thin rose rim along its back edge (`rim`) and a dim cold fill on its face. `paper` is a face's and a hand's
 * dim skin, `key` the near-black line round every shape, the parties' cloth their own dark dye; rose and violet keep
 * their roles (light, the gods). The packet's glance table gives each party's prop.
 */
export const FIGURE_INKS = {
  // the light side of skin and bone, dim and cold
  paper: "#9a9587",
  paper2: "#7c7a72",
  paper3: "#5e5f60",
  // the line round every shape, and the deeper shade
  key: "#0e1016",
  keyDeep: "#080a0e",
  pencil: "#3e4250",
  // the war's light, on a rim, a ring of light and a lamp alone
  rose: "#ff8fbe",
  roseDeep: "#8e3a62",
  roseLight: "#ffbbd9",
  // her pen line on a page (her verdigris, bright), and the cold white of a lit blade's core and a searchlight
  pen: "#7cdcbc",
  ice: "#f5ffff",
  // bone-white chalk: the only lettering in a picture (720 on the pool's wall, DON'T over a blot)
  chalk: "#dcd5b6",
  // the gods'
  uv: "#b476ff",
  uvLight: "#ceacff",
  // the zine's page: soot-dark, water-stained, burnt at its edges (packet section 7)
  page: "#23252b",
  page2: "#1b1c21",
  stain: "#2f2b2c",
  burn: "#0b0a0c",
  // the places' dark stone, iron and sky
  cobalt: "#2b3448",
  cobaltLight: "#434d61",
  haze: "#55607a",
  azure: "#384452",
  azureLight: "#606379",
  verdigris: "#376760",
  verdigrisDeep: "#2a4741",
  lemon: "#c4a564",
  // the parties' dyes, dark
  acid: "#556f3a",
  acidDeep: "#36432f",
  cyan: "#2e5754",
  plum: "#3a3448",
  plumDeep: "#2a2634",
  olive: "#57594c",
  oliveDeep: "#3f4239",
  silver: "#77899c",
  silverDeep: "#505862",
  slate: "#434d61",
  concrete: "#606379",
  concrete2: "#474c5a",
} as const;

/** camelCase to a custom property's lower-case name: `roseDeep` is `--game-rose-deep`, `paper2` is `--game-paper-2`. */
const kebab = (s: string): string => s.replace(/[A-Z0-9]/g, (c) => `-${c.toLowerCase()}`);

export const vigil: Skin = {
  id: "vigil",
  title: "Vigil",
  tokens: {
    ink: PALETTE.ink,
    // The words on the page are bone on its dark; a light thing's words are its dark.
    paper: PALETTE.bone,
    onPaper: PALETTE.ink,
    ground: PALETTE.ink,
    line: PALETTE.line,
    shadow: PALETTE.night,
    // What she is about to touch: hers, so verdigris.
    focus: PALETTE.verdigris,
    hot: { fill: PALETTE.verdigris, text: PALETTE.ink },
    // A control is an iron plate with bone letters and a worn edge (packet 6; L61: panels stay flat).
    button: { fill: PALETTE.iron, text: PALETTE.bone, frame: PALETTE.ironEdge },
    tip: { fill: PALETTE.slate, text: PALETTE.bone },
    chip: { fill: PALETTE.slate, text: PALETTE.bone, frame: PALETTE.line },
    // A plate under a figure: its name in bone, health over a trough, Scuff's verdigris and a foe's in the light's shade.
    plate: {
      fill: PALETTE.ink,
      text: PALETTE.boneDim,
      frame: PALETTE.line,
      trough: PALETTE.trough,
      back: PALETTE.ink,
      health: { hero: PALETTE.verdigrisDeep, enemy: PALETTE.roseShade, boss: PALETTE.roseShade },
    },
    // A card is slate in a worn frame; its rarity is a shape set in the frame and its ink (pearl, verdigris, brass).
    card: {
      fill: PALETTE.slate,
      text: PALETTE.bone,
      frame: PALETTE.rule,
      back: { fill: PALETTE.ink, text: PALETTE.brass },
      rarity: { starter: PALETTE.pearl, common: PALETTE.pearl, uncommon: PALETTE.brassDeep, rare: PALETTE.brass, special: PALETTE.violet },
    },
    // The 2D stage (the fallback): the finals carry their own rose rim, so no keyline; a hit flashes bone; the light
    // under whoever acts is the war's rose; a figure past the light is the page's dark with a rose rim.
    stage: { keyline: null, flash: PALETTE.bone, pool: PALETTE.rose, dark: PALETTE.ink, rim: PALETTE.rose, shade: PALETTE.night },
  },
  fonts: {
    // The look's type is League Gothic, Courier Prime and Source Serif 4 (packet 3), which the shell's build does not
    // ship; a condensed sans, a serif and a typewriter's face stand for them.
    // A card's rule is in one face wherever the card is shown, the deck's list too (2026-12-22, yardkit: Georgia there).
    faces: { display: '"Arial Narrow", "Helvetica Neue", Arial, sans-serif', card: '"Arial Narrow", "Helvetica Neue", Arial, sans-serif', body: 'Georgia, "Times New Roman", serif', mono: '"Courier New", Courier, monospace' },
    load: (fonts) => loadFaces(fonts, []),
  },
  game: {
    // Every ink by its name (`--game-bone`, `--game-iron-edge`, `--game-spin`), for a page that draws with the look's inks.
    ...Object.fromEntries(Object.entries(PALETTE).map(([k, v]) => [kebab(k), v])),
    // The kinds by their role's name too (`--game-kind-spin`).
    ...Object.fromEntries(Object.entries(KIND_INK).map(([k, v]) => [`kind-${k}`, v])),
    // Roles the pages read by name: Scuff's (`--game-hero`), the gods' (`--game-gods`, `--game-uv`, `--game-gods-ground`).
    hero: PALETTE.verdigris,
    gods: PALETTE.violet,
    uv: PALETTE.violet,
    // The gods' words (offer.tsx `GODS_SAY_INK`): their violet, which reads on the page's dark (look.test.tsx).
    "gods-say": PALETTE.violet,
    pencil: PALETTE.pearl,
    // The client template's run layer reads these (grid.tsx): the page, its rows, the open stop.
    wall: PALETTE.line,
    floor: PALETTE.ink,
    sky: PALETTE.slate,
    block: PALETTE.line,
    deep: PALETTE.night,
    hollow: PALETTE.night,
    lit: PALETTE.pearl,
  },
};

/** A card of the line in somebody's picture frame: the frame, in gilt. */
export const FRAMED_EDGE = "3px ridge #c9a24b";

export const skins: SkinSet = { skins: [vigil], pick: () => vigil };
