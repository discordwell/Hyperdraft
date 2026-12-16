/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Only Skating's pictures (T7 r1, the look unit, 2026-12-14; docs/yard/only-skating/style/packet-hot-rose.md). The slice
// paints none (LN372: its visuals go to Codex); it draws the finals the art run keeps, by their names, and a stand-in
// made in code for every key with none (standins.tsx).
//
// - `art`: every final of `art-runs/yard-only-skating/final/hot-rose`, by the name the art run gives it, through the
//   shell's rule (packages/shell/src/art/names.ts `callOf`), which the wiring check asks by. Scuff is drawn as `hero` and
//   as `player` alike (LN331: her figure's art is `player`). A figure with no final in a pose is its stand-in's drawing
//   of that pose, so each stand-in has its own idle, attack and hit, never one drawing leaned.
// - `stage`: each figure's poses (idle, attack and hit; a boss adds contact and defeat), its hit (a flash of paper) and
//   its defeat (out of register, `split`). A fight on Act 1 or 2 stands on the dark ground (LN314, the T6 referee's
//   finding 1): its plate with the ground under the place laid over in the key ink, served as a picture at the plate's
//   own size, so the stage covers it at its shape and a resize never stretches it. The rim of paper round each figure is
//   the skin's keyline (skin.tsx). The renderer slot stays open (LN329, LN343, LN369): `RENDERER` is the one line to set
//   when a Codex commit is merged.
// - `look`: the art key of each foe, fight and card (shape.tsx `Look`).
//
// Every ink is the skin's; nothing here is a literal colour (the colour lint).

import type { ArtTable, Drawn, Size, StageTable, Theatre } from "../../../packages/shell/src/game.ts";
import { svgUrl } from "../../../packages/shell/src/art/seed.ts";
import { game } from "../content/index.ts";
import type { Look } from "./shape.tsx";
import { ART, SEVEN_TWENTY } from "./shape.tsx";
import { GROUND, PALETTE } from "./skin.tsx";
import { BOSS_POSES, FIGURE_POSES, figureId, mapPage, posesOf, standIn, standInOrMissing } from "./standins.tsx";

// ---- the finals ---------------------------------------------------------------------------------------------------------

/**
 * Every final of the kept style, by its name in the art run (`char.trooper.idle`), each the URL of its file as the build
 * serves it. The table reads the folder through vite's glob (the build, vitest and the shell's node loader all run the
 * client through vite), so a final the art run adds is served with no line here.
 */
const FINALS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(import.meta.glob<string>("../../../../art-runs/yard-only-skating/final/hot-rose/*.webp", { eager: true, query: "?url", import: "default" })).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1).replace(/\.webp$/, ""), url]),
);

/** The finals this client names, by their names in the art run. */
export const FINAL_NAMES: readonly string[] = Object.keys(FINALS).sort();

/** The art run's id of Scuff's figure: her finals are `char.player.<pose>` (LN331). */
export const HERO_ART = ART.hero;

/** The final a figure key draws by (`char.<id>.<pose>`): `hero` and `player` are Scuff's, `enemy/<id>` (or `person/`, `char/`) its id. */
const figureFinal = (key: string, pose: string): string | null => {
  const id = figureId(key);
  return id === null ? null : (FINALS[`char.${id}.${pose}`] ?? null);
};

// ---- the dark ground ------------------------------------------------------------------------------------------------------

/**
 * The plates a fight stands on dark (LN314; the T6 referee: "put the story's dark on Act 1's and Act 2's fights"), each
 * with the share of its height where its place ends and its ground begins, read off the finals (the last row of the
 * place's drawing: the stair's balustrade foot, the trench's far wall, the stash's wall and its violet spill). The
 * dome's ground is the sun-bleached concrete of the story's noon and stays bare.
 */
export const VEILED: Readonly<Record<string, number>> = {
  "bg/city/stair": 0.392,
  "bg/front/trench": 0.456,
  "bg/city/rail": 0.475,
};

/** The finals' plate size in pixels (each `bg.*` final is 1672 by 941: look.test.tsx reads their headers). */
export const PLATE_PX = { w: 1672, h: 941 } as const;

/** A veiled plate's key, which the stage table names and the art table draws; never a final's name. */
const DARK = "@dark";
export const darkKey = (plate: string): string => `${plate}${DARK}`;

/**
 * The veiled plates' own bytes, inlined: an SVG drawn as an image loads nothing from outside itself, so the plate is
 * written into it. Read once, at the module's load, for the three plates `VEILED` names.
 */
const INLINE: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>(["../../../../art-runs/yard-only-skating/final/hot-rose/bg.city.stair.webp", "../../../../art-runs/yard-only-skating/final/hot-rose/bg.front.trench.webp", "../../../../art-runs/yard-only-skating/final/hot-rose/bg.city.rail.webp"], {
      eager: true,
      query: "?inline",
      import: "default",
    }),
  ).map(([path, data]) => [path.slice(path.lastIndexOf("/") + 1).replace(/\.webp$/, "").replaceAll(".", "/"), data]),
);

/** The SVG of a veiled plate: the plate at its own size, its ground laid over in the key ink from the place's foot down. */
export function veiledSvg(plate: string, data: string): string {
  const { w, h } = PLATE_PX;
  const y = Math.round((VEILED[plate] ?? 0) * h);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><image href="${data}" width="${w}" height="${h}"/><rect y="${y}" width="${w}" height="${h - y}" fill="${GROUND.ink}" fill-opacity="${GROUND.alpha}"/></svg>`;
}

const veiled = new Map<string, string>();
/** A veiled plate's address, made once; null when the plate is not veiled or its bytes are not here. */
function veiledUrl(plate: string): string | null {
  const hit = veiled.get(plate);
  if (hit !== undefined) return hit;
  const data = INLINE[plate];
  if (data === undefined || !data.startsWith("data:") || VEILED[plate] === undefined) return null;
  const url = svgUrl(veiledSvg(plate, data));
  veiled.set(plate, url);
  return url;
}

// ---- the tables -----------------------------------------------------------------------------------------------------------

/** A stand-in's SVG sized for its box (the shell rasterizes it at that size). */
const sized = (svg: string, size: Size): string => svg.replace("<svg ", `<svg width="${Math.max(1, Math.round(size.w))}" height="${Math.max(1, Math.round(size.h))}" `);

/** A stand-in figure's drawing at its natural size: twice its view box, so it rasterizes crisp. */
const NATURAL = 2;
function figureStandIn(key: string, pose: string): string | null {
  const svg = standIn(key, pose);
  if (svg === null) return null;
  const box = /viewBox="0 0 ([0-9.]+) ([0-9.]+)"/.exec(svg);
  const w = box === null ? 160 : Number(box[1]);
  const h = box === null ? 240 : Number(box[2]);
  return sized(svg, { w: w * NATURAL, h: h * NATURAL });
}

/**
 * Scuff's poses drawn off the ground (`StageFigure.lifts`, a share of her idle height; ask T6-pose-lift): `pop`, the
 * contact frame of her trick lifted into the air as she rides it out, and a 720 higher still, its four spin lines drawn
 * round her (`sevenTwentySvg`). Both are her painted attack, raised: the stage keeps her shadow on the floor (packet
 * section 6: "the hero's air is made in code from the pop"). The fight's scene passes `LIFTS[art]` for her figure.
 */
export const LIFTS: Readonly<Record<string, Readonly<Record<string, number>>>> = {
  [HERO_ART]: { pop: 0.28, [SEVEN_TWENTY]: 0.5 },
  hero: { pop: 0.28, [SEVEN_TWENTY]: 0.5 },
};

/** Scuff's air poses, each her painted pop. */
export const AIR: readonly string[] = ["pop", SEVEN_TWENTY];
const heroArt = (key: string): boolean => key === "hero" || key === HERO_ART;

/** The finals' manifest: each figure's canvas, in the pixels of its own file. */
type FinalsManifest = { readonly characters: Readonly<Record<string, { readonly canvas: readonly [number, number] }>> };
const MANIFEST: FinalsManifest | undefined = Object.values(import.meta.glob<FinalsManifest>("../../../../art-runs/yard-only-skating/final/hot-rose/manifest.json", { eager: true, import: "default" }))[0];

/** A painted figure's canvas in its own file's pixels (every pose of it the same), or null for one the art run has not painted. */
export const canvasOf = (id: string): readonly [number, number] | null => MANIFEST?.characters[id]?.canvas ?? null;

/** Her painted pop's own bytes, for the 720 drawn round it (an SVG drawn as an image loads nothing from outside). */
const POP_BYTES: string | undefined = Object.values(import.meta.glob<string>("../../../../art-runs/yard-only-skating/final/hot-rose/char.player.attack.webp", { eager: true, query: "?inline", import: "default" }))[0];

/**
 * The 720 as the 2D stage draws it (packet section 6: "a 720 draws four" spin lines, each a half turn): her painted pop
 * with four half turns of paper in a key-ink edge climbing round her, the near ones in front of her and the far ones
 * behind. Drawn at
 * half its pixel size, since the stage rasterizes a drawing at twice its size: so one unit is one pixel of her own file,
 * and the pose stands at the scale her idle sets. The lines stay clear of her wheels, so her feet stay where they stand.
 */
export function sevenTwentySvg(data: string, canvas: readonly [number, number]): string {
  const [w, h] = canvas;
  const m = Math.round(w * 0.32);
  const cx = w / 2;
  // From her knees up to her shoulders: the first half turn near, the next far, and so on.
  const arcs = [0, 1, 2, 3].map((i) => ({ rx: w * (0.56 - i * 0.03), ry: h * 0.08, cy: h * (0.58 - i * 0.1), near: i % 2 === 0 }));
  const half = (a: { rx: number; ry: number; cy: number; near: boolean }): string => {
    const d = `M${Math.round(cx - a.rx)} ${Math.round(a.cy)}A${Math.round(a.rx)} ${Math.round(a.ry)} 0 0 ${a.near ? 0 : 1} ${Math.round(cx + a.rx)} ${Math.round(a.cy)}`;
    return `<path d="${d}" fill="none" stroke="${PALETTE.key}" stroke-width="16" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${PALETTE.paper}" stroke-width="7" stroke-linecap="round"/>`;
  };
  const vw = w + 2 * m;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${vw / 2}" height="${h / 2}" viewBox="${-m} 0 ${vw} ${h}">${arcs.filter((a) => !a.near).map(half).join("")}<image href="${data}" width="${w}" height="${h}"/>${arcs.filter((a) => a.near).map(half).join("")}</svg>`;
}

let sevenTwenty: string | null | undefined;
/** The 720's drawing, made once; null when her pop's bytes or canvas are not here (the plain pop is drawn then). */
function sevenTwentyUrl(): string | null {
  if (sevenTwenty !== undefined) return sevenTwenty;
  const canvas = MANIFEST?.characters[HERO_ART]?.canvas;
  sevenTwenty = POP_BYTES === undefined || !POP_BYTES.startsWith("data:") || canvas === undefined ? null : svgUrl(sevenTwentySvg(POP_BYTES, canvas));
  return sevenTwenty;
}

const drawnFigures = new Map<string, string | null>();
/** A figure's drawing in a pose: its final, else its stand-in's own drawing of that pose (made once a key and pose). */
function figureUrl(key: string, pose: string): string | null {
  if (heroArt(key) && pose === SEVEN_TWENTY) return sevenTwentyUrl() ?? figureFinal(key, "attack");
  if (heroArt(key) && AIR.includes(pose)) return figureFinal(key, "attack");
  const final = figureFinal(key, pose);
  if (final !== null) return final;
  const id = figureId(key);
  if (id === null) return null;
  // A figure painted in some poses is drawn in those alone; a pose it lacks is the stage's (its idle, leaned).
  if (FINALS[`char.${id}.idle`] !== undefined) return null;
  const at = `${id}|${pose}`;
  if (!drawnFigures.has(at)) {
    const svg = figureStandIn(key, pose);
    drawnFigures.set(at, svg === null ? null : svgUrl(svg));
  }
  return drawnFigures.get(at) ?? null;
}

export const art: ArtTable = {
  picture: (key) => (key.endsWith(DARK) ? veiledUrl(key.slice(0, -DARK.length)) : (FINALS[key.replaceAll("/", ".")] ?? null)),
  figure: figureUrl,
  hero: HERO_ART,
  standIn: (key): Drawn => {
    const plain = key.endsWith(DARK) ? key.slice(0, -DARK.length) : key;
    // The act's map page is drawn at the page's own shape, so its skyline is never cut or flattened (standins.tsx `mapPage`).
    const map = /^map\/act([0-9]+)$/.exec(plain);
    if (map !== null) return (size) => sized(mapPage(Number(map[1]), Math.max(1, Math.round(size.w)), Math.max(1, Math.round(size.h))), size);
    return (size) => sized(standInOrMissing(plain, "idle"), size);
  },
};

/**
 * A stage of the game's own (game.ts `Theatre`: Codex's volumetric stage, LN329, LN343, LN369), or null for the 2D stage.
 * Set it to the Theatre a merged commit names; the 2D stage stays the fallback the screen checks read.
 */
const RENDERER: Theatre | null = null;

export const stage: StageTable = {
  ...(RENDERER === null ? {} : { renderer: RENDERER }),
  // Idle first. Scuff: her three painted poses and her air; a painted foe: its painted poses; a stand-in: its drawings.
  poses: (key) => {
    if (heroArt(key)) return ["idle", "attack", "hit", ...AIR];
    const id = figureId(key);
    if (id === null) return FIGURE_POSES;
    const painted = BOSS_POSES.filter((p) => FINALS[`char.${id}.${p}`] !== undefined);
    return painted.length > 0 ? painted : posesOf(id);
  },
  // A hit prints one frame in bare paper; a beaten foe prints out of register and is gone (packet section 6).
  looks: () => ({ hit: "flash", defeat: "split" }),
  // A veiled plate as the picture of its dark ground; any other key as itself (its final, or its stand-in drawn).
  backdrop: (key) => ({ picture: VEILED[key] !== undefined && veiledUrl(key) !== null ? darkKey(key) : key }),
  pool: "rings",
};

/** The plate a fight stands on: its case's own where the art run has one, else its act's (shape.tsx `ART.plate`). */
export const look: Look = {
  // The Unbending Sentry is drawn by the figure painted for the Unbending (decision 7 of the architect); no other final
  // is lent to another foe.
  figureArt: (enemy) => (enemy === "knight" ? "enemy/unbending" : ART.foe(enemy)),
  backdrop: (caseId, act) => {
    const plate = (game.content.cases as Readonly<Record<string, { readonly place?: { readonly plate?: string } }>>)[caseId]?.place?.plate;
    return plate !== undefined && FINALS[plate.replaceAll("/", ".")] !== undefined ? plate : ART.plate(act);
  },
  cardArt: (card) => (FINALS[`card.${card}`] === undefined ? null : ART.card(card)),
};
