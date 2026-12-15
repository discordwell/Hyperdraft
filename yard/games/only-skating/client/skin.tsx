// Only Skating's one skin, the zine's ink (docs/yard/only-skating/style/packet-hot-rose.md; T7 r1, the look unit,
// 2026-12-14). Every colour of the client lives here (the colour lint, packages/shell/test/theme.test.ts): the shell's
// tokens, the game's own as `--game-<name>`, and `PALETTE`, the inks the drawings made in code take theirs from
// (art.tsx, standins.tsx, glyphs.tsx). The inks are the style's composed screens' own (art-runs/yard-only-skating/style/
// hot-rose/compose/frame.py), so a page drawn here and a screen composed there print the same inks.
//
// The rules the inks keep (packet sections 1 and 4; L58):
// - The key is a deep cool slate, never black; the light is bare paper.
// - Hot rose is Scuff's alone (Energy, End turn, a card's cost, her health, the focus of what she is about to touch).
// - Ultraviolet is the dark gods' alone (a debt, a gift, the Bailiffs, the Owing's cracks).
// - Nothing is orange, red, gold, brown or warm, and no ink is near black (L* under 20): look.test.tsx holds both.
//
// The owner's pick of a finish (ask T6-finish-pick) is one swap here: the stage's inks and `GROUND`, the dark ground the
// fights stand on (LN314, the T6 referee's finding 1).

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";

/** The packet's inks, by role. The first inks are frame.py's, value for value; the parties' shades are added. */
export const PALETTE = {
  // ---- the print ----
  /** Cool white paper (L* 95): the light, faces and hands, the cut-outs. */
  paper: "#EEF0EC",
  /** Paper in shade, a photocopy's grey. */
  paper2: "#DEE2E2",
  paper3: "#C8CDD0",
  /** The key ink: every line and every dark, a deep cool slate (L* 27.6). */
  key: "#3C4050",
  /** The key a step deeper (L* 21.8, over the near-black line of 20): the page's ink, the stage's shade. */
  keyDeep: "#303442",
  /** A worn ink line, pencil. */
  pencil: "#686C7A",
  // ---- Scuff's spot ink ----
  rose: "#F03896",
  roseDeep: "#BA1E6E",
  roseLight: "#FAAAD2",
  // ---- the dark gods' light ----
  uv: "#7C34DC",
  uvLight: "#BEA0F5",
  // ---- the places' inks ----
  cobalt: "#2A4EC6",
  cobaltLight: "#96A4DE",
  haze: "#C8D0EC",
  azure: "#28A0EB",
  azureLight: "#A0CCF2",
  verdigris: "#60AA96",
  verdigrisDeep: "#408472",
  lemon: "#E8EE6E",
  // ---- the parties' inks ----
  /** The Greedyguts' skin, a clear cold green, never yellow. */
  acid: "#76D064",
  acidDeep: "#50A048",
  /** Wheels's jacket, a Block shield, an uncommon card. */
  cyan: "#18AEB0",
  /** The Attendants' and the lord's coats. */
  plum: "#6E2A58",
  plumDeep: "#5C244A",
  /** The Levy's greatcoats, a dull grey-olive, never brown. */
  olive: "#98A28E",
  oliveDeep: "#76806E",
  /** The metal dead: polished silver, cool, never bone (LN314 finding 4). */
  silver: "#B6C0CC",
  silverDeep: "#8A94A4",
  slate: "#808896",
  concrete: "#C6C8CA",
  concrete2: "#ACB0B4",
} as const;

export type InkName = keyof typeof PALETTE;

/**
 * The dark ground a fight stands on (LN314; the T6 referee's finding 1, "the same dark ground with a rim of bare paper
 * round each figure"): the plate's ground under the place, laid over in the key ink at this strength (art.tsx). The rim
 * is the stage's keyline below. Acts 1 and 2 and the home are veiled; the dome's noon stays bare (art.tsx `VEILED`).
 */
export const GROUND = { ink: PALETTE.key, alpha: 0.9 } as const;

/** camelCase to a custom property's lower-case name: `roseDeep` is `--game-rose-deep`, `paper2` is `--game-paper-2`. */
const kebab = (s: string): string => s.replace(/[A-Z0-9]/g, (c) => `-${c.toLowerCase()}`);

export const zine: Skin = {
  id: "zine",
  title: "Zine",
  tokens: {
    ink: PALETTE.keyDeep,
    paper: PALETTE.paper,
    onPaper: PALETTE.key,
    ground: PALETTE.key,
    line: PALETTE.paper3,
    shadow: PALETTE.keyDeep,
    // What she is about to touch: hers, so rose.
    focus: PALETTE.rose,
    hot: { fill: PALETTE.rose, text: PALETTE.paper },
    // The controls are paper cut-outs taped to the page (packet section 4): paper, the key ink, a key line round each.
    button: { fill: PALETTE.paper, text: PALETTE.key, frame: PALETTE.key },
    tip: { fill: PALETTE.paper, text: PALETTE.key },
    // A chip is a paper tag in the one chip ink; whose it is shows in its glyph (glyphs.tsx).
    chip: { fill: PALETTE.paper, text: PALETTE.key, frame: PALETTE.key },
    // A plate's numbers stand on paper over the dark ground; health is rose for Scuff and the key ink for a foe.
    plate: {
      fill: PALETTE.paper,
      text: PALETTE.key,
      frame: PALETTE.key,
      trough: PALETTE.paper3,
      back: PALETTE.paper2,
      health: { hero: PALETTE.rose, enemy: PALETTE.key, boss: PALETTE.key },
    },
    // A card is a paper cut-out; an uncommon's and a rare's frame repeat their stars' inks (cyan, rose); its back is the key.
    card: {
      fill: PALETTE.paper,
      text: PALETTE.key,
      frame: PALETTE.key,
      back: { fill: PALETTE.key, text: PALETTE.paper },
      rarity: { starter: PALETTE.key, common: PALETTE.key, uncommon: PALETTE.cyan, rare: PALETTE.rose, special: PALETTE.key },
    },
    // The stage (LN314): a rim of bare paper round every figure on the dark ground; a hit prints one frame in paper,
    // as if the colour plate missed; the light under whoever acts is two rings of paper; shade and shadow a deeper key.
    stage: { keyline: PALETTE.paper, flash: PALETTE.paper, pool: PALETTE.paper, dark: PALETTE.key, rim: PALETTE.paper, shade: PALETTE.keyDeep },
  },
  fonts: {
    faces: { display: '"Arial Narrow", "Helvetica Neue", Arial, sans-serif', body: 'Georgia, "Times New Roman", serif', mono: '"Courier New", Courier, monospace' },
    load: (fonts) => loadFaces(fonts, []),
  },
  game: {
    // Every ink by its name (`--game-rose`, `--game-key-deep`), for a page that draws with the packet's inks.
    ...Object.fromEntries(Object.entries(PALETTE).map(([k, v]) => [kebab(k), v])),
    // The gods' ink, by its role (offer.tsx `GODS_INK`): ultraviolet is theirs alone, as rose is Scuff's.
    gods: PALETTE.uv,
    // The client template's run layer reads these (grid.tsx): the page, its rows, the open stop.
    wall: PALETTE.pencil,
    floor: PALETTE.key,
    sky: PALETTE.paper3,
    block: PALETTE.pencil,
    deep: PALETTE.keyDeep,
    hollow: PALETTE.keyDeep,
    lit: PALETTE.slate,
  },
};

export const skins: SkinSet = { skins: [zine], pick: () => zine };
