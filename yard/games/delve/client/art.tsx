// The owner, 2026-12-19: real voxels, cubes with pixel textures (LN471).
// The shell asks for drawings by key and dimensions. Keep combat and page
// geometry with their existing owners. This table supplies only the surfaces.

import { backdrop, courseStone, pitch, strata } from "./skin/rooms.ts";
import type { ArtTable, Drawn, Size, StageTable } from "../../../packages/shell/src/game.ts";
import { hashId, svgUrl } from "../../../packages/shell/src/art/seed.ts";
import type { BlockLook, Look, Place } from "./shape.tsx";
import { HOUSE_ART, RUN_ART } from "./shape.tsx";
import { GROUND, INK, METAL, RUN } from "./skin.tsx";

import { familyOf, figure, posesOf } from "./skin/cast.ts";
import { construction } from "./skin/equipment.ts";
import { cached } from "./skin/voxels.ts";
import { Theatre } from "./skin/theatre.tsx";
export { familyOf as standInFamily, figureAspect, ownLook } from "./skin/cast.ts";

// The only files still used are the story and item illustrations.
const FINALS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(import.meta.glob<string>("../../../../art-runs/yard-delve/final/voxel/{bust,card,panel,relic}.*.webp", { eager: true, query: "?url", import: "default" })).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1).replace(/\.webp$/, ""), url]),
);

/** The finals this client names, by their names in the art run. */
export const FINAL_NAMES: readonly string[] = Object.keys(FINALS).sort();

export const HERO_ART = "player";

// The shell asks for a URL for each pose on the no-WebGL page. Use the
// projection's own aspect so a wide creature can stand at full height.
const poseUrl = cached(64, name => {
  const [key, pose] = name.split(":");
  const r = figure(key!, pose!);
  return svgUrl(r.svg({ w: r.w * 8, h: r.h * 8 }));
});

/** Each place's plate, the fight's backdrop (packet section 4): the meadow at night, the King's Stair, the Old Country. */
export const PLATE: { readonly [P in Place]: string } = { fell: "bg.meadow.night", salt: "bg.caves.stair", hall: "bg.oldcountry.hall" };

/**
 * Art keys the client names that are not a final's own call: the run page's picture is the run's layer, and the rest's
 * the house by day (G2, 2026-12-12: the rest is the house's bunk, never a place in the ground).
 */
const ALIAS: Readonly<Record<string, string>> = { [RUN_ART]: "bg.run.section", [HOUSE_ART]: "bg.home.day" };

const finalOfKey = (key: string): string => ALIAS[key] ?? key.replaceAll("/", ".");

// ---- the drawing kit: cubes of flat colour, the keyline round what is near ---------------------------------------

const n = (v: number): string => String(Math.round(v * 100) / 100);

function svg(size: Size, body: string, box = `0 0 ${n(size.w)} ${n(size.h)}`, aspect = "xMidYMax meet"): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.max(1, Math.round(size.w))}" height="${Math.max(1, Math.round(size.h))}" viewBox="${box}" preserveAspectRatio="${aspect}">${body}</svg>`;
}

const rect = (x: number, y: number, w: number, h: number, fill: string, extra = ""): string => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${extra}/>`;
/** A light or a shade laid over a face: the paper's ink to lift it, the keyline's to sink it. */
const veil = (x: number, y: number, w: number, h: number, ink: string, alpha: number): string => rect(x, y, w, h, ink, ` fill-opacity="${n(alpha)}"`);
/** A block's own shade, by its place in a grid: a little lighter or darker than the next (packet section 1). */
function shadeOf(seed: string, x: number, y: number, w: number, h: number, amount = 0.07): string {
  const t = ((hashId(seed) >>> 8) % 1000) / 1000 * 2 - 1;
  return Math.abs(t) < 0.15 ? "" : veil(x, y, w, h, t > 0 ? INK.paper : INK.key, Math.abs(t) * amount);
}

/**
 * One cube seen face on, w by h at (x, y): its face in its ink, a hair of light along its top, its foot a shade down,
 * the keyline round it when it is a near thing (a ground's own blocks carry none). Never a top and two sides (packet
 * section 7).
 */
function cube(x: number, y: number, w: number, h: number, ink: string, o: { readonly key?: boolean; readonly seed?: string } = {}): string {
  const s = Math.min(w, h);
  let out = o.key === true ? rect(x - s * 0.06, y - s * 0.06, w + s * 0.12, h + s * 0.12, INK.key) : "";
  out += rect(x, y, w, h, ink) + veil(x, y + h * 0.86, w, h * 0.14, INK.key, 0.16) + veil(x, y, w, h * 0.08, INK.paper, 0.22);
  if (o.seed !== undefined) out += shadeOf(o.seed, x, y, w, h);
  return out;
}

// ---- the course's blocks (packet section 8, "The row"; compose/screens.py `block` and `vein`) ----------------------

function courseBlock(b: BlockLook): Drawn {
  return size => courseStone(b).svg(size, "xMidYMax meet");
}

// ---- places, the run, panels, relics and cards with no final: blocks of their inks ---------------------------------

/** Rows of blocks across a width, each block its own shade (no keyline: a ground's blocks carry none). */
function blockRows(w: number, y0: number, y1: number, s: number, inkAt: (row: number) => string, seed: string, offset = true): string {
  let out = "";
  for (let r = 0, y = y0; y < y1; r++, y += s) {
    const off = offset && r % 2 === 1 ? -s / 2 : 0;
    const ink = inkAt(r);
    for (let c = 0, x = off; x < w; c++, x += s) out += rect(x, y, s + 0.5, Math.min(s, y1 - y) + 0.5, ink) + shadeOf(`${seed}:${r}:${c}`, x, y, s, Math.min(s, y1 - y));
  }
  return out;
}

/** The sky as flat bands from overhead to the horizon, the far band lightest. */
function sky(w: number, h: number, top: string, low: string): string {
  return rect(0, 0, w, h, top) + veil(0, h * 0.45, w, h * 0.55, low, 0.35) + veil(0, h * 0.75, w, h * 0.25, low, 0.45);
}

/**
 * A place's plate drawn in code for a stage of a size, while its final is missing: its air, a far shape of blocks, the
 * floor's top at the stage's foot, where the feet stand.
 */
function panelStandIn(key: string): Drawn {
  const id = key.slice(key.indexOf("/") + 1);
  const night = id.includes("night");
  const dusk = id.includes("dusk");
  return (size) => {
    const { w, h } = size;
    const s = h / 8;
    const yG = h - s * 2.5;
    let body = night ? sky(w, yG, GROUND.fell.sky, GROUND.fell.skyLow) : dusk ? sky(w, yG, INK.furDeep, INK.gemLight) : sky(w, yG, RUN.sky, RUN.skyLow);
    if (night) body += `<circle cx="${n(w * 0.22)}" cy="${n(s * 1.4)}" r="${n(s * 0.55)}" fill="${INK.rime}"/>`;
    // the hill with its door, and the turf, the soil and the stone under it
    const hx = w * 0.56;
    body += `<g transform="translate(${n(hx)} ${n(yG - s * 3)})">${blockRows(s * 5, 0, s * 3, s, () => INK.turf, `${id}:hill`, false)}</g>`;
    body += rect(hx + s * 2, yG - s * 1.6, s, s * 1.6, INK.hair);
    body += blockRows(w, yG, yG + s, s, () => INK.turf, `${id}:turf`, false) + blockRows(w, yG + s, h, s, (r) => (r < 1 ? GROUND.fell.strata[0]![0] : RUN.open[1]), `${id}:soil`);
    body += rect(w * 0.18, yG - s * 1.5, s * 0.3, s * 1.5, INK.slateDeep) + rect(w * 0.18 - s * 0.2, yG - s * 2.1, s * 0.7, s * 0.6, INK.lamp);
    if (night) body += `<g transform="translate(${n(hx + s * 0.6)} ${n(yG - s * 5.2)}) scale(${n(s * 0.32)})">${silhouetteBody("enemy/delve_tor")}</g>`;
    return svg(size, body, `0 0 ${n(w)} ${n(h)}`, "xMidYMid slice");
  };
}

/** A figure's cubes alone (no box), for a panel that sets one in its scene. */
function silhouetteBody(key: string): string {
  return figure(key).paths();
}

const KEEPSAKE: { readonly [K in "keystone" | "horn" | "bucket" | "sack" | "shield" | "cairn" | "line" | "wall" | "band" | "hone" | "fleece" | "bell" | "rod" | "lantern"]: (seed: string) => string } = {
  // a block cut to fit a door, stepped narrower down, a vein of gold up its face
  keystone: (seed) => [[14, 12, 72, 20], [20, 32, 60, 20], [26, 52, 48, 20], [32, 72, 36, 18]].map(([x, y, w, h], i) => cube(x!, y!, w!, h!, INK.bluesilver, { key: true, seed: `${seed}:${i}` })).join("") + rect(44, 26, 8, 22, INK.gold) + rect(40, 46, 8, 24, INK.gold),
  // a horn of pale bone widening to its bell, bound in the King's green
  horn: (seed) => [[6, 62, 14, 14], [20, 56, 16, 20], [36, 48, 18, 26], [54, 36, 20, 36], [74, 22, 20, 54]].map(([x, y, w, h], i) => cube(x!, y!, w!, h!, INK.beard, { key: true, seed: `${seed}:${i}` })).join("") + rect(38, 48, 5, 26, INK.mantle) + rect(62, 36, 5, 36, INK.mantle) + rect(80, 34, 8, 30, INK.paperDim),
  // an iron bucket with glowing mortar to its brim, and its handle
  bucket: (seed) => `<path d="M24 34C24 6 76 6 76 34" fill="none" stroke="${INK.key}" stroke-width="6"/><path d="M24 34C24 6 76 6 76 34" fill="none" stroke="${INK.iron}" stroke-width="3"/>` + cube(20, 30, 60, 12, INK.iron, { key: true, seed }) + rect(24, 30, 52, 6, INK.moss) + cube(24, 42, 52, 48, INK.iron, { key: true, seed: `${seed}:body` }) + rect(24, 58, 52, 5, INK.slate),
  // a cloth sack tied at its neck, the lights it stole glowing through
  sack: (seed) => cube(38, 10, 24, 10, INK.folk, { key: true }) + cube(30, 20, 40, 8, INK.wood, { key: true }) + cube(18, 28, 64, 62, INK.folk, { key: true, seed }) + rect(28, 40, 10, 10, INK.lamp) + rect(56, 50, 12, 12, INK.moss) + rect(36, 66, 10, 10, INK.lamp) + rect(62, 74, 8, 8, INK.lamp),
  // a slab of dark stone as tall as a door, rimmed in iron
  shield: (seed) => cube(24, 6, 52, 88, INK.iron, { key: true }) + cube(31, 13, 38, 74, INK.slateDeep, { seed }) + rect(46, 13, 8, 74, INK.slate),
  // stones stacked smaller up, a cube of lampstone on top
  cairn: (seed) => [[14, 72, 72, 20], [24, 50, 52, 20], [34, 30, 32, 18]].map(([x, y, w, h], i) => cube(x!, y!, w!, h!, i % 2 === 0 ? INK.slate : INK.slateDeep, { key: true, seed: `${seed}:${i}` })).join("") + cube(43, 14, 14, 14, INK.lamp, { key: true }),
  // a waller's line: a stake with its cord wound on it, the cord run out to a stone plumb bob
  line: (seed) =>
    `<path d="M32 30H76V56" fill="none" stroke="${INK.key}" stroke-width="6"/><path d="M32 30H76V56" fill="none" stroke="${INK.scarf}" stroke-width="3"/>` +
    cube(18, 8, 14, 84, INK.wood, { key: true, seed }) + [26, 38, 50].map((y) => rect(16, y, 18, 5, INK.scarf)).join("") + cube(68, 56, 16, 20, INK.slate, { key: true }) + cube(72, 76, 8, 8, INK.slate, { key: true }),
  // a drystone wall's stones laid in a bond
  wall: (seed) => [[6, 64, 28, 26], [36, 64, 28, 26], [66, 64, 28, 26], [20, 36, 28, 26], [50, 36, 28, 26], [35, 8, 28, 26]].map(([x, y, w, h], i) => cube(x!, y!, w!, h!, i % 2 === 0 ? INK.stone : INK.slate, { key: true, seed: `${seed}:${i}` })).join(""),
  // a band of bluesilver, square cut, lit along its top
  band: (seed) => [[14, 14, 72, 18], [14, 68, 72, 18], [14, 32, 18, 36], [68, 32, 18, 36]].map(([x, y, w, h], i) => cube(x!, y!, w!, h!, INK.bluesilver, { key: true, seed: `${seed}:${i}` })).join("") + rect(22, 18, 34, 4, INK.paper),
  // a hone of stone with a bluesilver edge laid across it, its edge bright
  hone: (seed) => cube(10, 62, 80, 24, INK.stone, { key: true, seed }) + `<path d="M18 52L78 10L90 14L34 62Z" fill="${INK.bluesilver}" stroke="${INK.key}" stroke-width="3" stroke-linejoin="miter"/>` + rect(42, 30, 34, 3, INK.paper) + cube(8, 50, 16, 16, INK.wood, { key: true }),
  // a roll of pale fleece, its wool heaped on top, tied round its middle
  fleece: (seed) => [[18, 22, 20, 14], [40, 16, 20, 16], [62, 22, 20, 14]].map(([x, y, w, h], i) => cube(x!, y!, w!, h!, INK.furPale, { key: true, seed: `${seed}:${i}` })).join("") + cube(12, 32, 76, 54, INK.furPale, { key: true, seed }) + rect(12, 46, 8, 26, INK.paper) + rect(46, 32, 8, 54, INK.wood),
  // a bell of iron bound in a rose cloth that keeps its ring in
  bell: (seed) => [[42, 8, 16, 10], [32, 18, 36, 22], [24, 40, 52, 26], [16, 66, 68, 12]].map(([x, y, w, h], i) => cube(x!, y!, w!, h!, INK.iron, { key: true, seed: `${seed}:${i}` })).join("") + rect(24, 48, 52, 10, INK.scarf) + cube(44, 78, 12, 12, INK.lamp, { key: true }),
  // a forked rod of hazel, a bud of green at one tip
  rod: (seed) => [[44, 50, 12, 44], [32, 36, 12, 16], [20, 22, 12, 16], [10, 8, 12, 16], [56, 36, 12, 16], [68, 22, 12, 16], [78, 8, 12, 16]].map(([x, y, w, h], i) => cube(x!, y!, w!, h!, INK.wood, { key: true, seed: `${seed}:${i}` })).join("") + rect(12, 4, 8, 6, INK.turfLit),
  // a lampstone lantern in a frame of dark stone, its heart of moss
  lantern: (seed) => cube(42, 4, 16, 12, INK.slateDeep, { key: true }) + cube(24, 16, 52, 10, INK.slateDeep, { key: true }) + cube(28, 26, 44, 48, INK.lamp, { key: true, seed }) + rect(42, 40, 16, 18, INK.moss) + cube(24, 74, 52, 12, INK.slateDeep, { key: true }),
};

type KeepsakeLook = keyof typeof KEEPSAKE;

/** The words of a keepsake's id that name its object, first match first. */
const KEEPSAKE_WORDS: readonly (readonly [RegExp, KeepsakeLook])[] = [
  [/keystone/, "keystone"],
  [/horn|song/, "horn"],
  [/bucket|dew|mortar/, "bucket"],
  [/sack|colour|thief/, "sack"],
  [/shield|warmth/, "shield"],
  [/waymark|cairn/, "cairn"],
  [/line|plumb|reel/, "line"],
  [/wall|fold|mason|drystone/, "wall"],
  [/band/, "band"],
  [/edge|hone|whet|smith|temper/, "hone"],
  [/fleece|wrap|wool/, "fleece"],
  [/spike|ring|bell|hush|quiet|muffle/, "bell"],
  [/rod|hazel|fork/, "rod"],
  [/rim|lamp|lantern|sight|wake/, "lantern"],
];

/** The object a keepsake's stand-in is drawn as, by its art key (`relic/<id>`): named by its id, else picked by it. */
export function keepsakeLook(key: string): KeepsakeLook {
  const id = key.slice(key.indexOf("/") + 1);
  const named = KEEPSAKE_WORDS.find(([words]) => words.test(id));
  if (named !== undefined) return named[1];
  const all = Object.keys(KEEPSAKE) as KeepsakeLook[];
  return all[hashId(id) % all.length]!;
}

/** A keepsake while its final is missing: its object of cubes, shaded by its id. */
function relicStandIn(key: string): Drawn {
  const body = KEEPSAKE[keepsakeLook(key)](key);
  return (size) => svg(size, body, "0 0 100 100", "xMidYMid meet");
}

/** A card's picture while its final is missing: a block of a metal on the meadow's turf, in a slab of the night's sky. */
function cardStandIn(key: string): Drawn {
  const metals = Object.values(METAL);
  const metal = metals[hashId(key) % metals.length]!;
  return (size) => {
    const { w, h } = size;
    const s = Math.min(w, h) * 0.5;
    const body = rect(0, 0, w, h, GROUND.fell.sky) + rect(0, h * 0.72, w, h * 0.28, INK.turf) + cube((w - s) / 2, h * 0.72 - s, s, s, metal, { key: true, seed: key });
    return svg(size, body, `0 0 ${n(w)} ${n(h)}`, "none");
  };
}

/** Anything else: a framed box with a diagonal, so a missing picture is plain to see. */
const missing: Drawn = (size) => svg(size, rect(1, 1, size.w - 2, size.h - 2, INK.panelHi, ` stroke="${INK.key}" stroke-width="2"`) + `<path d="M0 0L${n(size.w)} ${n(size.h)}" stroke="${INK.key}" stroke-width="1"/>`);

/** The place whose plate a key draws, if it is one. */
const placeOfKey = (key: string): Place | null => (Object.keys(PLATE) as Place[]).find((p) => PLATE[p] === finalOfKey(key)) ?? null;

export const cutFaceBlock = pitch;
export const cutFace = strata;

export const art: ArtTable = {
  picture: (key) => FINALS[finalOfKey(key)] ?? null,
  figure: (key, pose) => poseUrl(`${key}:${pose}`),
  hero: HERO_ART,
  standIn: (key) => {
    if (key === "hero" || key.startsWith("enemy/")) return size => figure(key).svg(size, "xMidYMax meet");
    const place = placeOfKey(key);
    if (place !== null) return backdrop(place);
    if (finalOfKey(key) === ALIAS[RUN_ART]) return backdrop("run");
    if (finalOfKey(key) === ALIAS[HOUSE_ART]) return backdrop("home");
    if (key.startsWith("panel/")) return panelStandIn(key);
    if (key.startsWith("relic/")) return relicStandIn(key);
    if (key.startsWith("card/")) return cardStandIn(key);
    return missing;
  },
};

export const portraitArt = (enemy: string): string => `enemy/${enemy}`;

export const stage: StageTable = {
  renderer: Theatre,
  poses: posesOf,
  looks: key => ({ hit: "flash", defeat: familyOf(key) === "stone" || key === "enemy/delve_hound" ? "stone" : "fade" }),
  backdrop: (key) => ({ drawn: art.standIn(key) }),
  pool: "rings",
};

export const look: Look = {
  block: courseBlock,
  built: (kind, place) => (size) => construction(kind, place).svg(size, "xMidYMax meet"),
  rings: (heard, of, place) => (size) => {
    const R = Math.min(size.w, size.h) / 2 - 2;
    const cx = size.w / 2;
    const cy = size.h / 2;
    const width = Math.max(1.5, R * 0.1);
    let body = "";
    for (let i = Math.max(0, of); i >= 1; i--) {
      const r = (R * i) / of;
      const part = Math.max(0, Math.min(1, heard - (i - 1)));
      const ring = `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="none"`;
      if (part >= 1) body += `${ring} stroke="${INK.key}" stroke-width="${n(width + 2)}"/>${ring} stroke="${INK.rose}" stroke-width="${n(width)}" data-ring="heard"/>`;
      else {
        // a ring not yet heard is a faint dashed line in the place's ground; a part ring is its arc, from the top round
        body += `${ring} stroke="${place === "hall" ? INK.paperDim : INK.paper}" stroke-opacity="0.6" stroke-width="${n(Math.max(1, R * 0.04))}" stroke-dasharray="${n(Math.max(2, R * 0.12))} ${n(Math.max(2, R * 0.1))}"/>`;
        if (part > 0) {
          const a = part * 2 * Math.PI;
          const x1 = cx + r * Math.sin(a);
          const y1 = cy - r * Math.cos(a);
          const arc = `d="M${n(cx)} ${n(cy - r)}A${n(r)} ${n(r)} 0 ${part > 0.5 ? 1 : 0} 1 ${n(x1)} ${n(y1)}" fill="none" stroke-linecap="butt"`;
          body += `<path ${arc} stroke="${INK.key}" stroke-width="${n(width + 2)}"/><path ${arc} stroke="${INK.rose}" stroke-width="${n(width)}" data-ring="part"/>`;
        }
      }
    }
    return svg(size, body, `0 0 ${n(size.w)} ${n(size.h)}`, "none");
  },
  figureArt: (enemy) => `enemy/${enemy}`,
  backdrop: (place) => PLATE[place].replaceAll(".", "/"),
  cardArt: (card) => (FINALS[`card.${card}`] === undefined ? null : `card/${card}`),
};
