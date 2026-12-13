// Delve's one skin, the voxel (docs/yard/delve/style/packet-voxel.md; the T7 unit "look", round 9, 2026-12-11): flat
// colour, one deep indigo keyline round every figure and near thing, dark flat slabs for the furniture, and no black and
// no flame (packet section 1). Every colour of the client lives here (the colour lint, packages/shell/test/theme.test.ts):
// the shell's tokens, the game's own as `--game-<name>`, and the inks the drawings made in code take theirs from (art.tsx,
// glyphs.tsx). The inks are the style's own: the furniture's from `compose/screens.py` (`INK`, `METAL`, `GROUND`) and the
// cast's from the built palette (`yard/games/delve/art/built/voxel/palette.vox`), each moved only where the look test
// names why.

import type { CSSProperties } from "react";
import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import type { Place, TIER_NAMES } from "../mechanics/types.ts";

/**
 * The packet's inks. A warm ink is an accent and never a lead: Wren's mustard (Work), the coin's gold and the roses
 * (health, a strike, a rare card). None sits in the red and orange band at strong colour, and none is near-black (LN9):
 * where the style's own ink fell there (the built keyline #2B295E at L* 19.7, the crown's and a lit eye's gold at a hue
 * of 43), it is lifted a step, named on its line.
 */
export const INK = {
  // ---- the furniture (packet section 8) ----
  /** The keyline round every figure and near thing: the built renders' (0.17, 0.16, 0.37) lifted from L* 19.7 to 21.4. */
  key: "#2E2C66",
  /** Words on paper. */
  text: "#2C3470",
  /** A slab's face: a chip, a plate, a pile. A dark ink of low colour, so the furniture never sets a screen's hue. */
  panel: "#36374A",
  panelHi: "#4C4D62",
  /** The run bar and the page's own ground. */
  bar: "#2F3044",
  /** A health bar's empty trough. */
  trough: "#3A2F66",
  paper: "#F3F1FF",
  paperDim: "#C9C6EA",

  // ---- the marks ----
  /** Health, a foe's health bar, the noise's rings. */
  rose: "#E0558C",
  /** A strike: the falling pick-head. */
  hit: "#FF8FB4",
  guard: "#7FB2FF",
  /** A coin, a rare card's mark, the King's horn: the style's #F0C64E moved from a hue of 44 to 47. */
  gold: "#F0CC4E",
  /** Work, in Wren's mustard (L61: the control touched most, in the game's own character). */
  work: "#EFD04F",
  /** Its foot: the style's #C49A2A moved from a hue of 44 to 46. */
  workDeep: "#CAA835",
  /** Lampstone's pale green-white light. */
  lamp: "#C8FFE0",
  moss: "#6FF0C8",
  rime: "#E4F2FF",
  /** A block the dark hides: an unread intent's face. */
  unread: "#3A3F86",

  // ---- the ladder's metals (packet section 6: a card's frame is its metal) ----
  wood: "#C9B99C",
  stone: "#8D9FC4",
  bluesilver: "#A9C4F2",
  lakeIron: "#56AC9B",
  rootsMetal: "#D283A5",

  // ---- rarity ----
  uncommon: "#5F9EE8",
  rare: "#E07AA8",

  // ---- names the other files read (`--game-ink-azure`, `-rose-light`, `-gem-light`, `-slate-light`) ----
  azure: "#5F9EE8",
  roseLight: "#F0A0C4",
  gemLight: "#B094E6",
  slateLight: "#8AA0CF",

  // ---- the cast, for the stand-ins (palette.vox) ----
  /** Skin: the palette's #EFCAB0 at C* 20.1 sits in the orange band; this is C* 15.3. */
  skin: "#EFD2BE",
  hair: "#403C6C",
  coat: "#EBD06F",
  scarf: "#CE648B",
  trouser: "#405081",
  pack: "#4A9B87",
  fur: "#9A80C8",
  furDeep: "#7A5CB0",
  furPale: "#C8BFF0",
  mane: "#6A4EA0",
  /** A beast's or a crawler's lit eye. */
  eye: "#E8FFF8",
  shell: "#E1A7CF",
  shellDeep: "#B784AD",
  folk: "#6E6282",
  folkDeep: "#5C5170",
  mask: "#D7DCF2",
  /** A folk's or the King's lit eye: the palette's #FBE29E moved from a hue of 44 to 46. */
  litEye: "#FBE6A0",
  mantle: "#4C977C",
  mantleDeep: "#2C7963",
  /** The King's crown: the palette's #EBC76C moved from a hue of 43 to 45. */
  crown: "#EDCE6E",
  beard: "#E6E2F2",
  dress: "#83558F",
  apron: "#318C7E",
  greyHair: "#C9C6D8",
  iron: "#9FB0D0",
  slate: "#5F78AD",
  slateDeep: "#4B6197",
  turf: "#3F9F6A",
  turfLit: "#5CC07E",
  ice: "#B8E4F4",
  water: "#3F9A98",
} as const;

/**
 * Each place's inks for what is drawn in code (packet section 4; `compose/screens.py` GROUND and `flat_ground`): the
 * air of its plate's stand-in (`sky` overhead to `skyLow` at the horizon), a far shape, the floor's top; the course's
 * lit stone; the lip of the floor's front; the strata of the cut face under the stage, each an ink and its rows; and
 * `under`, the last stratum, which runs to the screen's foot, so it is the ink under the hand. No two places share it:
 * deep green under the meadow, deep teal under the Stair, deep violet under the Old Country.
 */
export type PlaceInks = {
  readonly sky: string;
  readonly skyLow: string;
  readonly far: string;
  readonly top: string;
  readonly course: string;
  readonly lip: string;
  readonly strata: readonly (readonly [ink: string, rows: number])[];
  readonly under: string;
};

export const GROUND: { readonly [P in Place]: PlaceInks } = {
  // The Long Meadow at night: a blue night, green turf on violet soil on deep green.
  fell: { sky: "#2A3A92", skyLow: "#6F9CD8", far: "#4F6AAA", top: "#2F8F5E", course: "#8AA0CF", lip: "#26774F", strata: [["#6F5796", 3]], under: "#2B7D58" },
  // The King's Stair: the caves' teal under a blue wall, the King's violet stair climbing. G1 (2026-12-11): under the
  // caves' green stone a row of the Old Country's violet, the next place's ink below this one (packet section 6, "Go
  // deeper"), because a fight on the Stair with one foe read 3.75 to 3.81 hues at 1280 wide against the accepted
  // screens' 3.83 with the cut face all teal and green.
  salt: { sky: "#2F6A96", skyLow: "#2B7F86", far: "#8F7CC8", top: "#2F8A8A", course: "#56AEA2", lip: "#22706F", strata: [["#2A7F68", 2], ["#6A4CB4", 1]], under: "#107A8C" },
  // The Old Country: violet paving under an indigo stone sky, orchid walls.
  hall: { sky: "#34488C", skyLow: "#4468B0", far: "#A855BA", top: "#7A4FC0", course: "#B094E6", lip: "#623E9E", strata: [["#6A4CB4", 2], ["#5450A8", 2]], under: "#5C3A98" },
};

/**
 * The run's layer (packet section 4, `bg.run.section`; `compose/screens.py` OPEN and SHUT): its sky, the meadow's turf,
 * and each band of rock open (the lamp has reached it) and shut (it has not, the same ink darker), from the top: the
 * violet soil, the blue stone, the caves' teal at the foot; a dug tunnel, lamp-lit.
 */
export const RUN = {
  sky: "#7AB2EC",
  skyLow: "#D6EAF8",
  turf: "#3F9F6A",
  turfDeep: "#2F8458",
  open: ["#7A5C9A", "#6270C8", "#3F9A98"],
  shut: ["#574076", "#464E8C", "#2C6C74"],
  dug: "#5AA89A",
} as const;

/** A tier's metal by its name (mechanics/types.ts `TIER_NAMES`): the ink a card's frame, a seam's vein and the run bar's ore take. */
export const METAL: { readonly [T in (typeof TIER_NAMES)[number]]: string } = {
  wood: INK.wood,
  stone: INK.stone,
  bluesilver: INK.bluesilver,
  "lake-iron": INK.lakeIron,
  "roots-metal": INK.rootsMetal,
};

const kebab = (s: string): string => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/**
 * The display face: Arial Rounded MT Bold, the rounded sans of the style's composed screens (packet section 7: "a
 * rounded sans" in the place of pixel lettering), for titles, numbers and Work. Its line box is moved as the print's
 * slab's was (T7 r1 p1 fixer, 2026-12-09: a title in a box one line high lost the tops of its capitals): with an ascent of
 * 0.86 and a descent of 0.14 a line box one size high holds its capitals (0.728 of its size, measured on the face's
 * own outlines), centred. A name not found locally leaves the next face of the list.
 */
export const ROUND = { family: "Delve Round", cap: 0.728, ascent: 0.86, descent: 0.14, local: { 400: ["Arial Rounded MT Bold", "ArialRoundedMTBold"], 700: ["Arial Rounded MT Bold", "ArialRoundedMTBold"] } } as const;

function addRound(fonts: FontFaceSet): void {
  if (typeof FontFace === "undefined") return;
  for (const [weight, names] of Object.entries(ROUND.local)) fonts.add(new FontFace(ROUND.family, names.map((n) => `local("${n}")`).join(", "), { weight, ascentOverride: `${ROUND.ascent * 100}%`, descentOverride: `${ROUND.descent * 100}%` }));
}

/** The words' face: Avenir Next, the composed screens' face for names and words. */
export const SANS = { family: "Avenir Next", fallbacks: ["Avenir", "Seravek", "Segoe UI", "Trebuchet MS", "sans-serif"] } as const;

export const voxel: Skin = {
  id: "voxel",
  title: "Voxel",
  tokens: {
    ink: INK.key,
    paper: INK.paper,
    onPaper: INK.text,
    ground: INK.bar,
    line: INK.paperDim,
    shadow: INK.key,
    focus: INK.moss,
    hot: { fill: INK.rose, text: INK.paper },
    // Every button in Wren's mustard, as Work and "Dig on" are on the composed screens (L61), its word in the text ink.
    button: { fill: INK.work, text: INK.text, frame: INK.workDeep },
    tip: { fill: INK.paper, text: INK.text },
    chip: { fill: INK.panel, text: INK.paper, frame: INK.panel },
    // A plate is a flat slab one step off the page's ground, its frame its fill and its trough within the art check's
    // edge step of it, so it draws no box in the figures' band (T7 r7 fixer, 2026-12-10, looker-screen 1). Every health
    // bar is the style's rose, as the composed screens draw it.
    plate: { fill: INK.panel, text: INK.paper, frame: INK.panel, trough: INK.trough, back: INK.panel, health: { hero: INK.rose, enemy: INK.rose, boss: INK.rose, villain: INK.rose } },
    // Rarity reads by shape as well as ink (the shell's printed corner): uncommon azure, rare rose.
    card: { fill: INK.paper, text: INK.text, frame: INK.key, back: { fill: INK.unread, text: INK.bluesilver }, rarity: { starter: INK.key, common: INK.key, uncommon: INK.uncommon, rare: INK.rare, special: INK.stone } },
    // A struck figure flashes toward pale rime, never red (packet section 7); a figure past the light is the dark's
    // block ink with a bluesilver rim.
    // No keyline of the stage's own: the built renders and the code-drawn stand-ins carry the style's one keyline
    // (packet section 1, "One keyline"), and the stage's second one round them doubled it, so at 2560 by 1440 a figure's
    // edge was all keyline on the dark plates and lost its outline (T7 r9 integrator, 2026-12-11, art.screens: Wren's
    // median 12.4 against 14.5 on the meadow).
    stage: { keyline: null, flash: INK.rime, pool: INK.lamp, dark: INK.unread, rim: INK.bluesilver, shade: INK.key },
  },
  fonts: {
    faces: { display: `"${ROUND.family}", "Arial Rounded MT Bold", "Nunito", "Varela Round", "${SANS.family}", sans-serif`, body: `"${SANS.family}", ${SANS.fallbacks.map((f) => (f === "sans-serif" ? f : `"${f}"`)).join(", ")}`, mono: "Menlo, Consolas, monospace" },
    load: (fonts) => {
      addRound(fonts);
      return loadFaces(fonts, [`400 20px "${ROUND.family}"`, `700 20px "${ROUND.family}"`, `400 16px "${SANS.family}"`, `600 16px "${SANS.family}"`]);
    },
  },
  game: {
    // The run layer (grid.tsx, views.tsx): rock not reached, rock deeper down, the sky, a tunnel dug, a lamp's light.
    wall: RUN.shut[1],
    floor: RUN.shut[2],
    sky: RUN.sky,
    // The run bar and the fight's hand band (bar.tsx `BAR_INK`, fight.tsx): the furniture's dark slab of low colour.
    band: INK.bar,
    block: GROUND.fell.course,
    deep: GROUND.fell.under,
    hollow: RUN.dug,
    lit: INK.lamp,
    // Every ink by name (`--game-ink-paper`...), each metal (`--game-metal-lake-iron`...), and each place's inks
    // (`--game-fell-course`, `--game-salt-under`...): a page that draws a place takes its under-hand ink from here.
    ...Object.fromEntries(Object.entries(INK).map(([k, v]) => [`ink-${kebab(k)}`, v])),
    ...Object.fromEntries(Object.entries(METAL).map(([k, v]) => [`metal-${k}`, v])),
    ...Object.fromEntries((Object.keys(GROUND) as Place[]).flatMap((p) => [
      [`${p}-course`, GROUND[p].course],
      [`${p}-lip`, GROUND[p].lip],
      [`${p}-under`, GROUND[p].under],
      [`${p}-sky`, GROUND[p].sky],
    ])),
  },
  // LN121 (the maintainer, 2026-12-12; ask T7-card-metal): a card's frame is its metal (packet section 8), so the shell
  // strokes every frame in `--card-frame` and marks rarity by its printed corner alone. A card's drawer sets that ink to
  // the card's metal with `cardFrame`; one that does not draws the skin's `card.frame`, the keyline.
  card: { frame: "game" },
};

/**
 * The style a card's wrapper sets so the card is drawn in its metal (LN121): `--card-frame` as the skin's ink for the
 * tier's metal (`--game-metal-<name>`), past the last the last.
 */
export function cardFrame(tier: number): CSSProperties {
  const names = Object.keys(METAL) as (keyof typeof METAL)[];
  const name = names[Math.max(0, Math.min(names.length - 1, Math.floor(tier)))]!;
  return { "--card-frame": `var(--game-metal-${name})` } as CSSProperties;
}

/** The template's drawing inks, by its names, in the voxel's: what a file of the client that draws in code may read. */
export const DRAW = { ground: GROUND.fell.course, wall: RUN.shut[1], line: INK.key, paper: INK.paper, ink: INK.key, hero: INK.coat, enemy: INK.rose, boss: INK.rose, light: INK.lamp } as const;

export const skins: SkinSet = { skins: [voxel], pick: () => voxel };
