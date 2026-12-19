// The owner, 2026-12-19: real voxels, cubes with pixel textures (LN471).
// The shell asks for drawings by key and dimensions. Keep combat and page
// geometry with their existing owners. This table supplies only the surfaces.

import { backdrop, courseStone, pitch, strata } from "./skin/rooms.ts";
import type { ArtTable, Drawn, Size, StageTable } from "../../../packages/shell/src/game.ts";
import { hashId, svgUrl } from "../../../packages/shell/src/art/seed.ts";
import type { BlockLook, Look, Place } from "./shape.tsx";
import { HOUSE_ART, RUN_ART } from "./shape.tsx";
import { INK } from "./skin.tsx";

import { familyOf, figure, posesOf } from "./skin/cast.ts";
import { illustrated, vignette } from "./skin/cards.ts";
import { host } from "./skin/portraits.ts";
import { keepsake, objects, type KeepsakeLook } from "./skin/keepsakes.ts";
import { construction } from "./skin/equipment.ts";
import { cached } from "./skin/voxels.ts";
import { Theatre } from "./skin/theatre.tsx";
export { familyOf as standInFamily, figureAspect, ownLook } from "./skin/cast.ts";

// The only files still used are the story and item illustrations.
const FINALS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(import.meta.glob<string>("../../../../art-runs/yard-delve/final/voxel/{panel,relic}.*.webp", { eager: true, query: "?url", import: "default" })).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1).replace(/\.webp$/, ""), url]),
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

const n = (v: number): string => String(Math.round(v * 100) / 100);

function svg(size: Size, body: string, box = `0 0 ${n(size.w)} ${n(size.h)}`, aspect = "xMidYMax meet"): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.max(1, Math.round(size.w))}" height="${Math.max(1, Math.round(size.h))}" viewBox="${box}" preserveAspectRatio="${aspect}">${body}</svg>`;
}

const rect = (x: number, y: number, w: number, h: number, fill: string, extra = ""): string => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${fill}"${extra}/>`;

function courseBlock(b: BlockLook): Drawn {
  return size => courseStone(b).svg(size, "xMidYMax meet");
}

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
  return objects[hashId(id) % objects.length]!;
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
    if (key.startsWith("bust/")) return size => host(key.slice(5)).svg(size, "xMidYMax meet");
    if (key.startsWith("panel/")) return backdrop(key.includes("night") ? "fell" : key.includes("dusk") ? "hall" : "home");
    if (key.startsWith("relic/")) return size => keepsake(keepsakeLook(key)).svg(size, "xMidYMid meet");
    if (key.startsWith("card/")) return size => vignette(key).svg(size);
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
  cardArt: (card) => illustrated(card) ? `card/${card}` : null,
};
