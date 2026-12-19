// The owner, 2026-12-19 (LN471). Real voxels with pixel textures. All ramps, including
// the world and its cast, start here. One step is the same change on any material.

import type { CSSProperties } from "react";
import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import type { Place, TIER_NAMES } from "../mechanics/types.ts";

export const INK = {
  key: "#141719", text: "#251D18", panel: "#30302A", panelHi: "#504937", bar: "#21211F", trough: "#20201B",
  paper: "#FFF0CE", paperDim: "#D7C49F",
  rose: "#CD4933", hit: "#FF8956", guard: "#8BC4DF", gold: "#FFD45D",
  work: "#FAC046", workDeep: "#AD631F", lamp: "#FFF6AC", moss: "#BADC51", rime: "#F2FAFF", unread: "#374452",
  wood: "#BD8046", stone: "#948E82", bluesilver: "#77BFFF", lakeIron: "#21B497", rootsMetal: "#EC6441",
  uncommon: "#4997D1", rare: "#E76028", azure: "#469BCA", roseLight: "#FFAC7B", gemLight: "#F0A74F", slateLight: "#A5B0AA",
  skin: "#E7A36A", hair: "#47281C", coat: "#ED9C22", scarf: "#D33719", trouser: "#385056", pack: "#598248",
  fur: "#89837A", furDeep: "#604336", furPale: "#DCC29B", mane: "#433B36", eye: "#FFF9DE",
  shell: "#DE7046", shellDeep: "#9E3B23", folk: "#687771", folkDeep: "#35413E", mask: "#DDD1AD", litEye: "#FFDF69",
  mantle: "#4F8846", mantleDeep: "#225340", crown: "#F6B92E", beard: "#EFE1C4", dress: "#A73422", apron: "#278078",
  greyHair: "#B8AC97", iron: "#BCC6BD", slate: "#607078", slateDeep: "#3D4B50", turf: "#76812D", turfLit: "#B1B54B",
  ice: "#85DBEF", water: "#218AA1",
  // Air, distant ridges, water, cut timber and local light.
  coal: "#0D1012", peat: "#302219", oak: "#825028", bark: "#58341D", ash: "#E5B775",
  brass: "#BD7725", amber: "#FF9325", flame: "#FFE048", soot: "#201F20",
  moon: "#FFF1BC", cloud: "#95A8AD", mist: "#679091", hill: "#315F60", pine: "#193C39",
  lake: "#115668", deep: "#10323C", drip: "#50D9C5", jade: "#207F71",
  granite: "#535558", basalt: "#303439", copper: "#B7552F", wine: "#69281D", tile: "#6E4937",
} as const;

export const SHADE_STEPS = Array.from({ length: 16 }, (_, i) => i - 10);
const ramps = new Map<string, string[]>();
export function ramp(ink: string): readonly string[] {
  let values = ramps.get(ink);
  if (!values) {
    values = SHADE_STEPS.map(step => {
      if (!step) return ink;
      const target = step < 0 ? INK.coal : INK.paper;
      return "#" + [1, 3, 5].map(i => {
        const a = parseInt(ink.slice(i, i + 2), 16);
        const b = parseInt(target.slice(i, i + 2), 16);
        return Math.round(a + (b - a) * Math.abs(step) * (step < 0 ? .09 : .105)).toString(16).padStart(2, "0");
      }).join("").toUpperCase();
    });
    ramps.set(ink, values);
  }
  return values;
}

export const tone = (ink: string, step: number): string => ramp(ink)[Math.max(0, Math.min(15, 10 + step))]!;

/** A hit, a figure gone to stone, or an actor standing beyond the lamp. */
export type Lighting = number | "flash" | "stone";
export function stageInk(ink: string, light: Lighting): string {
  if (light === 0) return ink;
  if (light === "flash") return INK.rime;
  if (light === "stone") {
    const v = parseInt(ink.slice(1), 16);
    const value = ((v >>> 16) + 2*((v >>> 8) & 255) + (v & 255))/4;
    return tone(INK.stone, Math.round((value-140)/18));
  }
  return tone(ink, light);
}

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
  fell: { sky: "#14273D", skyLow: "#438294", far: "#285264", top: "#879041", course: "#A38D70", lip: "#53452B", strata: [["#62432D", 2], ["#453325", 1]], under: "#27261D" },
  salt: { sky: "#0D1D25", skyLow: "#287882", far: "#174451", top: "#488E84", course: "#739997", lip: "#274645", strata: [["#28494A", 2], ["#263E44", 1]], under: "#11272B" },
  hall: { sky: "#201A1A", skyLow: "#894226", far: "#522D23", top: "#875A40", course: "#A67758", lip: "#553127", strata: [["#54332A", 2], ["#422621", 1]], under: "#271C1C" },
};

export const RUN = {
  sky: "#437B91", skyLow: "#F1C982", turf: INK.turf, turfDeep: INK.pine,
  open: ["#91562D", "#62737B", "#336461"],
  shut: ["#553724", "#363536", "#1B3537"],
  dug: "#B57630",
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
    // Darkness is a lower step of the actor's own skin. No enclosing line.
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
