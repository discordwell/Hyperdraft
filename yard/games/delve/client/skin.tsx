// The owner, 2026-12-19 (LN471). Real voxels with pixel textures. All ramps, including
// the world and its cast, start here. One step is the same change on any material.

import type { CSSProperties } from "react";
import type { CardFace, Skin, SkinSet } from "../../../packages/shell/src/game.ts";
import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import { loosened } from "./line-room.ts";
import type { Place, TIER_NAMES } from "../mechanics/types.ts";

// LN9 (retained by LN48). The large fills come from stone, water and
// reflected sky. Coal and heated metal are confined to details.
export const INK = {
  key: "#17496F", text: "#183852", panel: "#2D495B", panelHi: "#46637C", bar: "#304553", trough: "#193951",
  paper: "#ECF6F5", paperDim: "#C3DEE9",
  health: "#ABDC5C", hot: "#85405B", rose: "#FF8976", hit: "#FFA861", guard: "#87D9F2", gold: "#FFDA60",
  work: "#FFD544", workDeep: "#987329", lamp: "#FFF6AC", moss: "#CDE857", rime: "#F2FAFF", unread: "#345875",
  wood: "#B39363", stone: "#94A7AB", bluesilver: "#76CFFF", lakeIron: "#1EC598", rootsMetal: "#F36745",
  uncommon: "#168BD6", rare: "#8543BE", azure: "#3396C7", roseLight: "#8BD4C2", gemLight: "#F0A74F", slateLight: "#C2D7DB",
  skin: "#E7A36A", hair: "#593F42", coat: "#E7AE23", scarf: "#D64638", trouser: "#344867", pack: "#577F71",
  fur: "#92938A", furDeep: "#615251", furPale: "#EBE2CB", mane: "#443843", eye: "#FFF9DE",
  shell: "#CB5866", shellDeep: "#84435E", folk: "#729190", folkDeep: "#374357", mask: "#DDD1AD", litEye: "#FFDF69",
  mantle: "#396579", mantleDeep: "#225958", crown: "#F6B92E", beard: "#EFE1C4", dress: "#A73422", apron: "#278078",
  greyHair: "#B8AC97", iron: "#AFC5CF", slate: "#6693B0", slateDeep: "#2B6390", turf: "#568F52", turfLit: "#9BC751",
  ice: "#79D4FF", water: "#177DBA",
  // Air, distant ridges, water, cut timber and local light.
  coal: "#13293B", peat: "#3F4051", oak: "#71614E", bark: "#51475A", ash: "#DEC684",
  brass: "#C7A04B", amber: "#FF9325", flame: "#FFE048", soot: "#201F20",
  moon: "#FFF6CD", cloud: "#BAE5E8", mist: "#8EB7B9", hill: "#338171", pine: "#22665A",
  lake: "#196280", deep: "#163E64", drip: "#76F7F6", jade: "#25ADAE",
  granite: "#577086", basalt: "#3D4B64", copper: "#287773", wine: "#49477B", tile: "#776293",
} as const;

export const SHADE_STEPS = Array.from({ length: 16 }, (_, i) => i - 10);
/** How much of `INK.coal` is in an ink a step darker. */
export const DARKER = .09;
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
        return Math.round(a + (b - a) * Math.abs(step) * (step < 0 ? DARKER : .105)).toString(16).padStart(2, "0");
      }).join("").toUpperCase();
    });
    ramps.set(ink, values);
  }
  return values;
}

export const tone = (ink: string, step: number): string => ramp(ink)[Math.max(0, Math.min(15, 10 + step))]!;

/** The light each act has of its own, which what the pointer is on catches on its edge: the sun on the Fell, the lit salt of the Stair, the hall's lamps. */
export const LIGHT: { readonly [P in Place]: string } = { fell: INK.flame, salt: INK.drip, hall: INK.amber };

/** A hit, a figure gone to stone, or an actor standing beyond the lamp. */
export type Lighting = number | "flash" | "stone" | `${"eyes" | "lamps"}-${number}`;
/** What gives light of its own in the dark: gold and lit eyes on a figure, a lamp's glass in a room. */
const GLOWS = { eyes: [INK.gold, INK.litEye], lamps: [INK.lamp, INK.flame] } as const;
const glowing = new Map<string, ReadonlySet<string>>();
export function stageInk(ink: string, light: Lighting): string {
  if (light === 0) return ink;
  if (typeof light === "string" && light !== "flash" && light !== "stone") {
    // So many steps darker, but for what glows.
    const [what, steps] = light.split("-") as ["eyes" | "lamps", string];
    if (!glowing.has(what)) glowing.set(what, new Set(GLOWS[what].flatMap(ramp)));
    return glowing.get(what)!.has(ink) ? ink : tone(ink, -Number(steps));
  }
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

/** Each place's inks, and those of the bare rock under the meadow (skin/under.ts), where no grass is. */
export const GROUND: { readonly [P in Place | "rock" | "earth"]: PlaceInks } = {
  fell: { sky: "#205278", skyLow: "#377592", far: "#347D86", top: "#52996F", course: "#A2AE9E", lip: "#386D65", strata: [["#506F68", 2], ["#345567", 1]], under: "#215648" },
  salt: { sky: "#203D79", skyLow: "#36679D", far: "#234872", top: "#558FBC", course: "#9FC9D0", lip: "#316D94", strata: [["#375783", 2], ["#324866", 1]], under: "#1E4768" },
  hall: { sky: "#3C3656", skyLow: "#64516D", far: "#584B74", top: "#8A76AC", course: "#B6A2AD", lip: "#715E88", strata: [["#5B4969", 2], ["#493C5F", 1]], under: "#503D68" },
  rock: { sky: "#24424F", skyLow: "#24424F", far: "#345567", top: "#506F68", course: "#A2AE9E", lip: "#2F5560", strata: [["#506F68", 2], ["#345567", 1]], under: "#24424F" },
  earth: { sky: "#24424F", skyLow: "#24424F", far: "#345567", top: "#6E6B5C", course: "#A2AE9E", lip: "#51545A", strata: [["#5A625E", 2], ["#345567", 1]], under: "#24424F" },
};

export const RUN = {
  sky: "#529FC5", skyLow: "#B7E1DF", turf: INK.turf, turfDeep: INK.pine,
  open: ["#548977", "#577D97", "#23536C"],
  shut: ["#56766B", "#475B73", "#35485E"],
  dug: "#A69658",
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
const DISPLAY = `"${ROUND.family}", "Arial Rounded MT Bold", "Nunito", "Varela Round", "${SANS.family}", sans-serif`;

/** The least size a sign's name is printed at under it with Names on: 13 px on a window 1728 wide (2026-12-23, as asked: "bring it to 13 or more"). */
export const NAMED_PX = 12.6;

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
    hot: { fill: INK.hot, text: INK.paper },
    // Every button in Wren's mustard, as Work and "Dig on" are on the composed screens (L61), its word in the text ink.
    button: { fill: INK.work, text: INK.text, frame: INK.workDeep },
    tip: { fill: INK.paper, text: INK.text },
    chip: { fill: INK.panel, text: INK.paper, frame: INK.panel },
    // A plate is a flat slab one step off the page's ground, its frame its fill and its trough within the art check's
    // edge step of it, so it draws no box in the figures' band (T7 r7 fixer, 2026-12-10, looker-screen 1). Every health
    // bar uses the same spring green against the stone trough.
    plate: { fill: INK.panel, text: INK.paper, frame: INK.panel, trough: INK.trough, back: INK.panel, least: 15.5, named: NAMED_PX, health: { hero: INK.health, enemy: INK.health, boss: INK.health, villain: INK.health } },
    // Rarity reads by shape as well as ink (the shell's printed corner): uncommon azure, rare amethyst.
    card: { fill: INK.paper, text: INK.text, frame: INK.key, back: { fill: INK.unread, text: INK.bluesilver }, rarity: { starter: INK.key, common: INK.key, uncommon: INK.uncommon, rare: INK.rare, special: INK.stone } },
    // Darkness is a lower step of the actor's own skin. No enclosing line.
    stage: { keyline: null, flash: INK.rime, pool: INK.lamp, dark: INK.unread, rim: INK.bluesilver, shade: INK.key },
  },
  fonts: {
    // One face for a card's rules wherever it stands (2026-12-22): they took the button's in an offer and the page's in the
    // hand. The rounded one: at a card's 9 to 13 px its numbers hold beside the drawn signs, where the thin ones fade.
    faces: { display: DISPLAY, body: `"${SANS.family}", ${SANS.fallbacks.map((f) => (f === "sans-serif" ? f : `"${f}"`)).join(", ")}`, card: DISPLAY, mono: "Menlo, Consolas, monospace" },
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
    ...Object.fromEntries((Object.keys(GROUND) as (keyof typeof GROUND)[]).flatMap((p) => [
      [`${p}-course`, GROUND[p].course],
      [`${p}-lip`, GROUND[p].lip],
      [`${p}-under`, GROUND[p].under],
      [`${p}-sky`, GROUND[p].sky],
    ])),
  },
  // LN121 (the maintainer, 2026-12-12; ask T7-card-metal): a card's frame is its metal (packet section 8), so the shell
  // strokes every frame in `--card-frame` and marks rarity by its printed corner alone. A card's drawer sets that ink to
  // the card's metal with `cardFrame`; one that does not draws the skin's `card.frame`, the keyline.
  // 2026-12-23: the frame is cut with a notch for each tier the card fires at (`Notches`), and no sign on the face says it.
  card: { frame: "game", reads: readsAt, pinned: (what, h) => <Notches n={tierPinned(what)} signs={what.split(" ")[1]} h={h} /> },
};

/** A name that takes three lines on a narrow face and leaves its signs no room, as it is written there (2026-12-23, as asked: "shortening the name on that face"). */
export const SHORT_NAMES: Readonly<Record<string, string>> = { "Quarryman's Bar": "Quarry Bar" };

/** What a face `w` by `h` is read at on a desk (table.tsx `READ`), a group of its line too wide for it broken: its words are fitted before their signs are drawn larger (`SIGNS_CSS`). */
export function readsAt(face: Pick<CardFace, "title" | "text" | "pinned" | "first">, w: number, h: number): { readonly name: number; readonly words: number; readonly text: string; readonly title: string } | null {
  // A card of the hand is as wide as its blocks: a little under 112 in a full one (table.tsx `HAND_LAID`).
  if (w < 96 || h < 140) return null;
  if (face.first !== undefined) return { name: 15.5, words: 16, title: (w < 136 ? SHORT_NAMES[face.title] : undefined) ?? face.title, text: face.text };
  const signs = Number(face.pinned?.split(" ")[1] ?? 100);
  const words = Math.ceil(1550 / signs);
  return { name: 15.5, words, title: (w < 136 ? SHORT_NAMES[face.title] : undefined) ?? face.title, text: loosened(face.text, ((w - 2 * (w < 136 ? 5 : 7)) * 100) / (words * signs)) };
}

/** What a face has pinned on it (`CardFace.pinned`): the tier it fires at, for its notches, and how large its signs stand, in hundredths of its words' size (`SIGNS_CSS`). */
export const pinnedOf = (tier: number, signs: number): string => `${tier} ${signs}`;
export const tierPinned = (what: string | undefined): number => Number(what?.split(" ")[0] ?? NaN);

/** How large a card's signs may stand, in hundredths of the size its words are fitted at, largest first (table.tsx `signSize`). */
export const SIGNS = [150, 135, 120, 100] as const;
/** 2026-12-23, off a film: a card's signs stand up to half as large again. In em, so the shell's fit measures them as drawn. */
export const SIGNS_CSS = SIGNS.filter((n) => n > 100).map((n) => `.card:has([data-signs="${n}"]) .card-text > div { font-size: ${n / 100}em; }\n`).join("");

/** The most notches drawn one by one; past them (a card honed all fight) a number stands in the metal. */
const NOTCHES = 5;

/**
 * A card's tier on its frame (2026-12-23): a strap of the tier's metal over the frame's left edge, beside the picture, with
 * a notch cut in it for each tier. It stands in the frame and the face's own margin, so it covers no word and no picture,
 * and in the metal of the tier itself, so a card fired higher than its own metal shows both. Wood has none.
 */
function Notches(props: { readonly n: number; readonly signs: string | undefined; readonly h: number }) {
  const { n, signs } = props;
  if (!(n > 0)) return <span hidden data-signs={signs} />;
  const u = Math.max(0.8, Math.min(1.6, props.h / 157));
  const many = n > NOTCHES, w = many ? 17 : 10, tall = many ? 16 : n * 11 + 5;
  return (
    <svg data-notches={n} data-signs={signs} aria-hidden="true" width={w * u} height={tall * u} viewBox={`0 0 ${w} ${tall}`} style={{ position: "absolute", left: -6 * u, top: 40 * u, pointerEvents: "none", overflow: "visible" }}>
      <path d={`M0 0H${w}V${tall}H0Z`} style={{ fill: cardFrame(n)["--card-frame" as keyof CSSProperties] as string, stroke: INK.text, strokeWidth: 1.5 }} />
      {many ? (
        <text x={w / 2} y={12.5} textAnchor="middle" className="display" style={{ fontSize: 13, fill: INK.text }}>{n}</text>
      ) : (
        Array.from({ length: n }, (_, i) => <path key={i} d={`M0 ${5 + i * 11}h6.5v6h-6.5Z`} style={{ fill: INK.text }} />)
      )}
    </svg>
  );
}

/**
 * The style a card's wrapper sets so the card is drawn in its metal (LN121): `--card-frame` as the skin's ink for the
 * tier's metal (`--game-metal-<name>`), past the last the last.
 */
export function cardFrame(tier: number): CSSProperties {
  const names = Object.keys(METAL) as (keyof typeof METAL)[];
  const name = names[Math.max(0, Math.min(names.length - 1, Math.floor(tier)))]!;
  return { "--card-frame": `var(--game-metal-${name})` } as CSSProperties;
}

/** The ring round a thing of the King's keepers' kit on the run bar (bar.tsx `KitThing`; A4 r3, LN470): the gold ink. */
export const KIT_RING: CSSProperties = { outline: `1px solid ${INK.gold}` };

/** The template's drawing inks, by its names, in the voxel's: what a file of the client that draws in code may read. */
export const DRAW = { ground: GROUND.fell.course, wall: RUN.shut[1], line: INK.key, paper: INK.paper, ink: INK.key, hero: INK.coat, enemy: INK.rose, boss: INK.rose, light: INK.lamp } as const;

export const skins: SkinSet = { skins: [voxel], pick: () => voxel };
