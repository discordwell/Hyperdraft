// Delve's one skin, the print (docs/yard/delve/style/packet.md): flat inks on cool paper, one deep indigo keyline round
// everything, and no black (the dark is deep indigo and violet). Every colour of the client lives here (the colour lint,
// packages/shell/test/theme.test.ts): the shell's tokens, the game's own as `--game-<name>`, and the inks the drawings
// made in code take theirs from (art.tsx, glyphs.tsx).

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import type { Place } from "../mechanics/types.ts";

/**
 * The packet's inks (section 2, the table and round 2's): every colour a drawn part uses is one of these. Soft gold
 * (`sun`, `sunRing`) is the splinter's heart and the caged sun's, and nothing else; madder rose is the one warm ink.
 */
export const INK = {
  /** The keyline round every figure and object, and every carved cut-line (L* 23.5, over the near-black line). */
  key: "#2A3468",
  deep: "#2E3672",
  night: "#2B3A7A",
  // The page's ground and the hand's band (T7 integrator, 2026-12-09): the night's slate, under the strong-colour line
  // (C* 17.5 and 17.7), so the screen's colour is its figures', cards' and lights' and never the furniture's. On the
  // night blue (C* 41.6) every composed screen read 1.2 to 2.8 hues, led by blue, against the accepted screens' 3.83
  // (LN16 (2)).
  slateNight: "#303D57",
  slateDeep: "#2A3650",
  /**
   * A plate's ground: one step lighter than the course's night (`slateNight`), within the art check's edge step of it, so a
   * plate is read by its numbers and its bar and draws no box in the figures' band (T7 r7 fixer, 2026-12-10, looker-screen
   * 1: paper plates on the night band were 3 to 4 points of the band's edges).
   */
  plate: "#3B4762",
  prussian: "#1E4D8C",
  azure: "#3A8FD6",
  sky: "#B9D8EE",
  slate: "#6F86A8",
  slateDark: "#4E6696",
  slateLight: "#9DB2CF",
  quartz: "#F4F7FA",
  seaglass: "#6CCBB0",
  moss: "#4FBF7A",
  lamp: "#DDF5E4",
  cyan: "#3CC6D6",
  brine: "#9FE6EC",
  salt: "#F3F6F4",
  saltShade: "#D9D2EE",
  violet: "#6B55B8",
  violetDark: "#4A3C93",
  lilac: "#BCA9E3",
  lilacLight: "#E3DAF3",
  flesh: "#EBD3C2",
  sun: "#E8C35A",
  noon: "#F7F6FB",
  metal: "#D8D4F0",
  paper: "#EEF2F4",
  frost: "#E2ECF4",
  nightViolet: "#4A3478",
  litRing: "#7FD3A6",
  litFace: "#BCE7CE",
  crust: "#3FB88A",
  crustLight: "#86D4B4",
  brineRing: "#4DBFCF",
  rose: "#C4527F",
  roseLight: "#E7A9C2",
  gem: "#7A4FC4",
  gemFace: "#744AC0",
  gemCut: "#6A42B6",
  gemDark: "#5A3A9E",
  gemLight: "#A98BE0",
  sunRing: "#F2DC9A",
} as const;

/** A ground's inks in one light (kit.py `_grounds`, as picked): a block's face, its alternate course and its carved cut; the floor's cut; a back wall's face, alternate and joint. */
export type GroundInks = { readonly face: string; readonly face2: string; readonly cut: string; readonly floor: string; readonly back: string; readonly back2: string; readonly joint: string };

/**
 * Each place's ground (packet section 3): in its own light (`moon`), at the room's sides in its dark (`dark`), and inside
 * a light set down (`lit`, and `glow` at its heart). Calm inks, under the strong-colour line, so the strong colour sits on the things. The Fell's
 * dark where a fight stands in it is night violet; a figure past the light takes `past` (the unread ground's ink).
 */
export const GROUND: { readonly [P in Place]: { readonly moon: GroundInks; readonly dark: GroundInks; readonly lit: GroundInks; readonly glow: GroundInks } } = {
  fell: {
    moon: { face: "#7185A1", face2: "#6A7E99", cut: "#677B96", floor: "#5F738E", back: "#4C607A", back2: "#485C76", joint: "#425670" },
    dark: { face: "#4A3478", face2: "#46317A", cut: "#3F2C69", floor: "#3F2C69", back: "#4A3478", back2: "#483276", joint: "#432F6F" },
    lit: { face: "#84C3A0", face2: "#7CBB98", cut: "#79B896", floor: "#71B08E", back: "#77B693", back2: "#73B28F", joint: "#6CAB89" },
    glow: { face: "#BCE7CE", face2: "#B4DEC6", cut: "#B1DBC3", floor: "#A9D3BB", back: "#AED8C0", back2: "#AAD4BC", joint: "#A4CDB5" },
  },
  salt: {
    moon: { face: "#DBEFF1", face2: "#D2E6E9", cut: "#CFE3E6", floor: "#C7DBDD", back: "#CDE1E3", back2: "#C8DCDF", joint: "#C2D5D8" },
    dark: { face: "#B8AAD5", face2: "#B0A2CC", cut: "#AD9FCA", floor: "#A597C1", back: "#AA9DC7", back2: "#A699C3", joint: "#9F92BC" },
    lit: { face: "#6DD6E1", face2: "#64CDD9", cut: "#61CAD6", floor: "#58C2CE", back: "#5EC8D3", back2: "#5AC4CF", joint: "#52BDC8" },
    glow: { face: "#B3E9EF", face2: "#ABE1E7", cut: "#A8DEE4", floor: "#A0D5DC", back: "#A5DBE1", back2: "#A1D7DD", joint: "#9AD0D6" },
  },
  hall: {
    moon: { face: "#F2EFF7", face2: "#EAE7EE", cut: "#E7E4EC", floor: "#DEDCE3", back: "#E4E1E9", back2: "#E0DDE4", joint: "#D9D6DD" },
    dark: { face: "#CBC3D9", face2: "#C2BBD0", cut: "#BFB8CE", floor: "#B7B0C5", back: "#BDB5CB", back2: "#B9B1C7", joint: "#B2ABC0" },
    lit: { face: "#B3E2C7", face2: "#ABD9BF", cut: "#A8D6BC", floor: "#A0CEB4", back: "#A5D4B9", back2: "#A1CFB5", joint: "#9BC8AE" },
    glow: { face: "#D1EFDE", face2: "#C9E7D5", cut: "#C6E4D2", floor: "#BEDBCA", back: "#C4E1D0", back2: "#BFDDCB", joint: "#B9D6C4" },
  },
};

/** The rest of the grounds' inks: the Salt's crusted floor course, a hole's back, a figure past the light. */
export const GROUND_MORE = {
  saltCrust: { face: "#B4EFD7", face2: "#AEE9D2", cut: "#A9E3CC" },
  /** A shaft, a hole's back. */
  deep: "#273A51",
  /** A dug cell's back where a light reaches it. */
  hole: "#45566C",
  /** The unread ground's ink a figure past the light is printed in (`g_fell_dark_b`). */
  past: "#33425D",
} as const;

const kebab = (s: string): string => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/**
 * The display slab: Rockwell, its line box moved so its capitals stand inside it. Rockwell's capitals rise 0.748 of its
 * size, past its own ascent of 0.68 (with a descent of 0.32; measured in the gfx loop's Chromium, 2026-12-09), so a title
 * in a box one line high lost the tops of its capitals, on one line or two, and a button's word sat 0.19 of its size above
 * the button's middle (T7 r1 p1 fixer, 2026-12-09: looker-first-timer F3, looker-screen 4 and 14, looker-rules 7). With an
 * ascent of 0.86 and a descent of 0.14 a line box of one size holds the capitals, centred. A name not found locally leaves
 * the next face of the list, as it was.
 */
export const SLAB = { family: "Delve Slab", cap: 0.748, ascent: 0.86, descent: 0.14, local: { 400: ["Rockwell", "Rockwell Regular", "Rockwell-Regular"], 700: ["Rockwell Bold", "Rockwell-Bold"] } } as const;

function addSlab(fonts: FontFaceSet): void {
  if (typeof FontFace === "undefined") return;
  for (const [weight, names] of Object.entries(SLAB.local)) {
    const face = new FontFace(SLAB.family, names.map((n) => `local("${n}")`).join(", "), { weight, ascentOverride: `${SLAB.ascent * 100}%`, descentOverride: `${SLAB.descent * 100}%` });
    fonts.add(face);
  }
}

/**
 * The words' face: Gill Sans with its spaces taken from the system's own Gill Sans, so no kerning pair closes a space. In
 * Gill Sans a space after a full stop closed up before W, T and Y ("You'reWren.Where", "light.You": "light. You" was
 * 69.2 px wide where its three parts are 74.2, in the gfx loop's Chromium); a space drawn from another face is a run of
 * its own, which nothing kerns across (T7 r2 fixer, 2026-12-09, looker-screen 5).
 */
export const SANS = { family: "Delve Sans", range: "U+21-9F, U+A1-10FFFF", local: { 400: ["Gill Sans", "GillSans", "Gill Sans MT"], 600: ["Gill Sans SemiBold", "GillSans-SemiBold", "Gill Sans MT Bold"] } } as const;

function addSans(fonts: FontFaceSet): void {
  if (typeof FontFace === "undefined") return;
  for (const [weight, names] of Object.entries(SANS.local)) fonts.add(new FontFace(SANS.family, names.map((n) => `local("${n}")`).join(", "), { weight, unicodeRange: SANS.range }));
}

export const print: Skin = {
  id: "print",
  title: "Print",
  tokens: {
    ink: INK.key,
    paper: INK.paper,
    onPaper: INK.key,
    ground: INK.slateNight,
    line: INK.sky,
    shadow: INK.key,
    focus: INK.litRing,
    hot: { fill: INK.rose, text: INK.paper },
    button: { fill: INK.prussian, text: INK.paper, frame: INK.sky },
    tip: { fill: INK.paper, text: INK.key },
    chip: { fill: INK.paper, text: INK.key, frame: INK.key },
    // Whose health a bar is reads at a glance (packet section 6): Wren's sea-glass, a foe's madder rose, Stowe's gem
    // violet. A plate is the night's own, a step lighter, its words in paper; its frame is its fill and the empty trough
    // is the course's night, so neither draws an edge on the band (T7 r7 fixer, 2026-12-10, looker-screen 1).
    plate: { fill: INK.plate, text: INK.paper, frame: INK.plate, trough: INK.slateNight, back: INK.plate, health: { hero: INK.seaglass, enemy: INK.rose, boss: INK.rose, villain: INK.gem } },
    // Rarity reads by shape as well as ink (the shell's printed corner): uncommon azure, rare gem violet.
    card: { fill: INK.paper, text: INK.key, frame: INK.key, back: { fill: INK.prussian, text: INK.sky }, rarity: { starter: INK.key, common: INK.key, uncommon: INK.azure, rare: INK.gem, special: INK.slateDark } },
    // A struck figure flashes toward pale sky, never red; a figure past the light is the unread ground's ink with a moonlight rim.
    stage: { keyline: INK.key, flash: INK.sky, pool: INK.sky, dark: GROUND_MORE.past, rim: INK.sky, shade: INK.key },
  },
  fonts: {
    // The print's letters: a carved slab for the display and the numbers, Gill Sans for the words (style/draft-1's kit).
    // The slab is Rockwell with its line box set so its capitals sit inside it (`SLAB`).
    faces: { display: `"${SLAB.family}", Rockwell, "Rockwell Nova", "Roboto Slab", Georgia, serif`, body: `"${SANS.family}", "Gill Sans", "Gill Sans MT", Seravek, "Trebuchet MS", sans-serif`, mono: "Menlo, Consolas, monospace" },
    load: (fonts) => {
      addSlab(fonts);
      addSans(fonts);
      return loadFaces(fonts, [`400 20px "${SLAB.family}"`, '400 20px Rockwell', `400 16px "${SANS.family}"`, `600 16px "${SANS.family}"`, '400 16px "Gill Sans"', '600 16px "Gill Sans"']);
    },
  },
  game: {
    // The run layer's grid (grid.tsx): ground not dug, ground deeper down, a cell dug out, and the row being dug.
    wall: GROUND.fell.moon.back,
    floor: GROUND.fell.moon.floor,
    sky: INK.night,
    // The fight's hand band (fight.tsx).
    band: INK.slateDeep,
    block: GROUND.fell.moon.face,
    deep: GROUND_MORE.deep,
    hollow: GROUND_MORE.hole,
    lit: GROUND.fell.lit.face,
    // Every ink by name (`--game-sea-glass`...), and each place's ground (`--game-fell-face`, `--game-salt-back`...).
    ...Object.fromEntries(Object.entries(INK).map(([k, v]) => [`ink-${kebab(k)}`, v])),
    ...Object.fromEntries((Object.keys(GROUND) as Place[]).flatMap((p) => [
      [`${p}-face`, GROUND[p].moon.face],
      [`${p}-cut`, GROUND[p].moon.cut],
      [`${p}-back`, GROUND[p].moon.back],
      [`${p}-dark`, GROUND[p].dark.face],
      [`${p}-lit`, GROUND[p].lit.face],
    ])),
  },
};

/** The template's drawing inks, by its names, in the print's: what a file of the client that draws in code may read. */
export const DRAW = { ground: GROUND.fell.moon.face, wall: GROUND.fell.moon.back, line: INK.key, paper: INK.paper, ink: INK.key, hero: INK.azure, enemy: INK.rose, boss: INK.gem, light: INK.litRing } as const;

export const skins: SkinSet = { skins: [print], pick: () => print };
