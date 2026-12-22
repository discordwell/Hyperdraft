// Last Train's one skin, `night-line` (docs/yard/last-train/style/packet-night-line.md, sections 1, 5 and 6; the early
// slice's art unit, 2026-12-14). Every colour of the client lives here (the colour lint, packages/shell/test/
// theme.test.ts): the shell's tokens, the game's own as `--game-<name>`, and the inks the drawings made in code take
// theirs from (art.tsx, title.tsx). The colours are the packet's by role:
//
// - the line round every shape and the flat panels: deep plum; the paper and the words on plum: bone;
// - iron: slate, never black, and the cab's iron is the page round the window and the hand's band; steel: pale steel
//   grey;
// - lamps, sparks and the heart of a fire: lemon and white; the moon: lime; brimstone: pale blue;
// - raspberry is the Devil's alone: his side's health bars (a mark on each of his hands and machines) and nothing else;
// - each act its own night: violet dusk, iron blue, bottle green;
// - Daisy's cars wear lemon, azure, jade and bone white by what their card does, and the fifth, ash, is Codex's smoke
//   lilac (2026-12-14, LN375: "Ash = smoke lilac #BCA2FA");
// - a card's rarity is marked in steel (uncommon) and the moon's lime (rare): neither is one of the five paints nor
//   raspberry, so no colour means two things on one card (T6 referee, finding 7; LN279).
//
// Nothing is near black (L* 20 or more) and nothing is orange (no strong colour in the red or orange band): the look
// test (test/art.test.tsx) holds every ink here to both.

import type { Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import type { Paint } from "../mechanics/types.ts";

/** The packet's inks by role (section 1, "Colour by role"). */
export const INK = {
  // ---- the line and the furniture (sections 1, 5, 6: "flat plum panels") ----
  /** The line round every shape; the words on bone. */
  plum: "#4A2C63",
  /** The darkest the game draws: a panel, a plate, a chip, the run bar (L* 20.6: deep, never near black). */
  plumDeep: "#3F2955",
  /** A panel's edge, a trough's lit side. */
  plumLight: "#6E4C8C",
  /** Paper: the chart's sheet, a tooltip, a button; the words on plum. */
  bone: "#F2EBDB",
  boneDim: "#D8CDB6",
  /** A way shut on the chart: washed out of the plum ink. */
  wash: "#C9BCD6",
  // ---- the machine ----
  /** Iron: the engine, the cars' frames. Slate, never black. */
  slate: "#4D5B78",
  slateDeep: "#3C4865",
  /** Steel: rods, wheels, bands, the cowcatcher. */
  steel: "#A9B8CB",
  /** Soot: the way taken on the chart, the smoke's heart. */
  soot: "#4E4A60",
  // ---- light ----
  /** Lamps, sparks, the heart of a fire; the next car to fire is ringed in it. */
  lemon: "#F4EC5A",
  /** White fire: a struck figure's flash, the hottest spark. */
  white: "#FBF9EE",
  /** The moon. */
  lime: "#C2F05A",
  /** Brimstone and the furnaces: the branding fires. */
  brim: "#9ED6F2",
  // ---- the Devil's own ----
  raspberry: "#D63C7E",
  // ---- Daisy ----
  cream: "#F3E9CF",
  cocoa: "#6B4F45",
  muzzle: "#C9A9B0",
} as const;

/** A car's paint (packet section 3, "How an installed card is seen"; LN290, LN375 the fifth). */
export const PAINT: { readonly [P in Paint]: string } = {
  lemon: "#F4EC5A",
  azure: "#5DB2EE",
  jade: "#3EC495",
  bone: "#EFE7D4",
  // 2026-12-14, LN375: Codex named the ash cards' paint, smoke lilac #BCA2FA; kept as given.
  ash: "#BCA2FA",
  // The sixth, for the cards that bring cows: a candy pink, as pale as the others and far from the Devil's raspberry.
  pink: "#F7A6C8",
};

/** Each act's night (packet section 1, "Each place"): its sky, the sky low at the horizon, its open ground, the ground's foot. */
export const NIGHT = {
  1: { sky: "#5A3F8E", low: "#8A6BB8", ground: "#8FA67E", foot: "#5E5A78" },
  2: { sky: "#35517F", low: "#6E93BF", ground: "#7E9FAF", foot: "#3E4F6E" },
  3: { sky: "#2E5E52", low: "#5E9A86", ground: "#A3A39B", foot: "#3A5A52" },
} as const;
export type Act = keyof typeof NIGHT;

/**
 * A card's rarity ink (T6 referee finding 7, LN279): marked on an uncommon's and a rare's frame and corner (the shell's
 * printed corner, a diamond and a star), in inks that are none of the paints and not the Devil's raspberry.
 */
export const RARITY = { plain: INK.boneDim, uncommon: INK.steel, rare: "#ADE85C" } as const;

/** The faces: a heavy condensed sans for the display (the logo's kind of letter), a plain sans for the words. */
export const FACES = {
  display: { family: "Avenir Next Condensed", fallbacks: ["Arial Narrow", "Helvetica Neue", "Arial", "sans-serif"] },
  body: { family: "Avenir Next", fallbacks: ["Avenir", "Segoe UI", "Helvetica Neue", "Arial", "sans-serif"] },
} as const;

const stack = (f: { readonly family: string; readonly fallbacks: readonly string[] }): string => [`"${f.family}"`, ...f.fallbacks.map((x) => (x === "sans-serif" ? x : `"${x}"`))].join(", ");

const kebab = (s: string): string => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

export const nightLine: Skin = {
  id: "night-line",
  title: "Night Line",
  tokens: {
    ink: INK.plumDeep,
    paper: INK.bone,
    onPaper: INK.plum,
    // The page round the window is the cab's iron wall, as the home and the chart draw the cab (section 1, "Home: the
    // cab: slate walls lined in pale steel"). Regression (G1 r1, art.screens, LN411): in deep plum, the ground, the
    // band and the sky were one violet holding 54% to 61% of a fight's strong colour, and every fight screen of Acts 1
    // and 3 held 3.2 to 3.6 hues, under the accepted screens' least 3.83.
    ground: INK.slateDeep,
    line: INK.steel,
    shadow: INK.plumDeep,
    focus: INK.lemon,
    // A lit thing: an open way on the chart, a button that warns. Lamp-lemon, as the chart lights its open ways.
    hot: { fill: INK.lemon, text: INK.plum },
    // A button is a bone ticket with plum words, flat (section 5: panels are flat).
    button: { fill: INK.bone, text: INK.plum, frame: INK.plum },
    tip: { fill: INK.bone, text: INK.plum },
    chip: { fill: INK.plumDeep, text: INK.bone, frame: INK.plumLight },
    // Section 6: plates are flat plum panels. Daisy's health is her own cream; every foe is one of the Devil's hands and
    // machines, which wear his raspberry (section 1: "a band or a collar on each of his hands, machines and hounds").
    plate: { fill: INK.plumDeep, text: INK.bone, frame: INK.plumLight, trough: INK.plum, back: INK.plumDeep, health: { hero: INK.cream, enemy: INK.raspberry, boss: INK.raspberry } },
    // Section 5: a card is flat and plum, its words readable; its rarity is its frame's line (finding 7: not a paint).
    card: { fill: INK.plum, text: INK.bone, frame: RARITY.plain, back: { fill: INK.slate, text: INK.lemon }, rarity: { starter: RARITY.plain, common: RARITY.plain, uncommon: RARITY.uncommon, rare: RARITY.rare, special: RARITY.plain } },
    // The pictures carry the packet's one plum line, and the stage edges it in pale steel, the moonlight the lit rim
    // already is. Regression (G1 r1, art.outline): with no keyline, a pale foe on Act 3's ash ground and the flatcars
    // on its canyon rim lost their edge, 41 figures out on the composed fights; edged in plum, 142 (the figures' own line
    // is plum, so a plum edge outside it erases it); in steel, 22. A struck figure flashes toward white fire, never red
    // (section 7); the light under whoever acts is lamp-lemon.
    stage: { keyline: INK.steel, flash: INK.white, pool: INK.lemon, dark: INK.slateDeep, rim: INK.steel, shade: INK.plumDeep },
  },
  fonts: {
    faces: { display: stack(FACES.display), body: stack(FACES.body), mono: "Menlo, Consolas, monospace" },
    load: (fonts) => loadFaces(fonts, [`700 20px "${FACES.display.family}"`, `400 16px "${FACES.body.family}"`, `600 16px "${FACES.body.family}"`]),
  },
  game: {
    // ---- the paints (shape.tsx `paintToken`: `var(--game-paint-<paint>)`) ----
    ...Object.fromEntries(Object.entries(PAINT).map(([k, v]) => [`paint-${k}`, v])),
    // ---- the Devil's own ----
    devil: INK.raspberry,
    // ---- the chart (packet section 4, corrected by LN279): plum ink on bone paper, the way taken in soot, the ways
    // open lit lamp-lemon, the ways shut washed out, the night of the act it charts ----
    "chart-paper": INK.bone,
    "chart-ink": INK.plum,
    soot: INK.soot,
    lamp: INK.lemon,
    shut: INK.wash,
    night: NIGHT[1].sky,
    ...Object.fromEntries((Object.keys(NIGHT) as unknown as Act[]).flatMap((a) => [
      [`night-${a}`, NIGHT[a].sky],
      [`night-${a}-low`, NIGHT[a].low],
      [`ground-${a}`, NIGHT[a].ground],
      [`ground-${a}-foot`, NIGHT[a].foot],
    ])),
    moon: INK.lime,
    // The country the chart charts, by act (the kept style's compose/chart.py: the range along the sheet's top in the
    // act's night, its low ground along the foot, a creek of brimstone blue), drawn as washes on the paper.
    ...Object.fromEntries((Object.keys(NIGHT) as unknown as Act[]).flatMap((a) => [
      [`chart-range-${a}`, NIGHT[a].low],
      [`chart-ground-${a}`, NIGHT[a].ground],
    ])),
    "chart-creek": INK.brim,
    /** The cab wall the chart is pinned on, iron (the kept style's compose/chart.py). */
    "cab-wall": INK.slateDeep,
    // ---- the train and the fight (packet sections 3 and 5) ----
    /** The hand's band: the cab's iron under the window, where its gauge and whistle stand (the page's ground, above). */
    band: INK.slateDeep,
    /** The next car to fire is ringed, and a car a foe's intent names is bracketed, in lamp-lemon. */
    ring: INK.lemon,
    bracket: INK.lemon,
    /** The boiler's pressure gauge (energy): its bone face, its plum needle and figures, its slate rim. */
    gauge: INK.bone,
    needle: INK.plum,
    "gauge-rim": INK.slate,
    /** The whistle's disc (END TURN): slate iron with a steel rim, the glyph in bone. */
    whistle: INK.slate,
    "whistle-rim": INK.steel,
    /** Heat on the engine, Drag on the caboose, Cinders in the band. */
    heat: INK.lemon,
    drag: INK.steel,
    cinder: PAINT.ash,
    // ---- the story's scenes (staged.tsx): the ending's morning, the fire going out, an old ox's grey ----
    "morning-high": "#7FC4EC",
    "morning-low": "#F6F2C4",
    "morning-light": INK.lemon,
    "fire-out": "#6C6A93",
    "fire-dark": INK.plumDeep,
    ember: "#D86C9C",
    // ---- rarity marks (finding 7) ----
    "rarity-uncommon": RARITY.uncommon,
    "rarity-rare": RARITY.rare,
    // ---- every ink by name (`--game-ink-plum-deep`...) ----
    ...Object.fromEntries(Object.entries(INK).map(([k, v]) => [`ink-${kebab(k)}`, v])),
  },
};

/** The stand-ins' inks (art.tsx), by the template's names, in the night line's. */
export const DRAW = {
  line: INK.plum,
  paper: INK.bone,
  iron: INK.slate,
  ironDeep: INK.slateDeep,
  steel: INK.steel,
  lamp: INK.lemon,
  white: INK.white,
  moon: INK.lime,
  brim: INK.brim,
  devil: INK.raspberry,
  hide: INK.cream,
  patch: INK.cocoa,
  muzzle: INK.muzzle,
  soot: INK.soot,
  wash: INK.wash,
} as const;

/** Every ink the skin names, upper case: what a drawing made in code may draw with (the look test reads it). */
export const ALL_INKS: ReadonlySet<string> = new Set(
  [...Object.values(INK), ...Object.values(PAINT), ...Object.values(RARITY), ...Object.values(NIGHT).flatMap((n) => Object.values(n))].map((c) => c.toUpperCase()),
);

export const skins: SkinSet = { skins: [nightLine], pick: () => nightLine };
