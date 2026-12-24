/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Only Skating's pictures and stage (T7 r1, the look unit, 2026-12-14; brought to the kept look `vigil` by T7 r5's look
// unit, 2026-12-20: docs/yard/only-skating/style/packet-vigil.md; LN518, LN519, LN527, LN369). The slice paints no
// picture (LN372, LN527): the stage is the look's own Theatre, drawn in code, and every picture is a render of that code
// the art run keeps, or a stand-in made in code (standins.tsx).
//
// - `stage.renderer` is the Theatre Codex drew (client/skin/theatre.tsx, LN369): the shell's 3D route, which falls back
//   to the 2D stage without WebGL2 or with `?nowebgl`. The 2D stage is the fallback the screen checks read: it draws
//   each figure's vigil final in each pose it was rendered in, and the stand-in's own drawing of a pose where the art run
//   has none.
// - `art`: every final of `art-runs/yard-only-skating/final/vigil`, by the name the art run gives it, through the shell's
//   rule (packages/shell/src/art/names.ts `callOf`). Scuff is drawn as `hero`, `player` and `player~<gods>` alike (the
//   2D stage draws her unblessed finals; the Theatre her changes, shape.tsx `heroArt`). A figure the pack names by an id
//   of its own is drawn by the finals of the figure it is (Velvet by `villain`'s, every Bailiff by `bailiff`'s); no final
//   is lent to another figure (the T6 r5 referee: the Sentry is now the knight's own).
// - `look`: the art key of each foe, fight and card (shape.tsx `Look`); a fight's backdrop is its place's plate.
//
// Every ink is the skin's; nothing here is a literal colour (the colour lint).

import type { ArtTable, Drawn, Size, StageTable } from "../../../packages/shell/src/game.ts";
import { svgUrl } from "../../../packages/shell/src/art/seed.ts";
import { game } from "../content/index.ts";
import { looksLike } from "../content/keys.ts";
import { cardLineOf } from "../mechanics/line/data.ts";
import type { Look } from "./shape.tsx";
import { ART, SEVEN_TWENTY, flatPlate, heroGodsOf } from "./shape.tsx";
import { Theatre } from "./skin/site.tsx";
import { SPANS } from "./spans.ts";
import { FIGURE_POSES, figureId, posesOf, standIn, standInOrMissing } from "./standins.tsx";

// ---- the finals ---------------------------------------------------------------------------------------------------------

/** The kept style: the art run's folder of finals, and the packet. */
export const STYLE = "vigil";

/**
 * Every final of the kept style, by its name in the art run (`char.trooper.idle`), each the URL of its file as the build
 * serves it. The table reads the folder through vite's glob (the build, vitest and the shell's node loader all run the
 * client through vite), so a final the art run adds is served with no line here.
 */
const FINALS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(import.meta.glob<string>("../../../../art-runs/yard-only-skating/final/vigil/*.webp", { eager: true, query: "?url", import: "default" })).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1).replace(/\.webp$/, ""), url]),
);

/** Everybody cut out close and small, by name (`foe/trooper`, `person/mentor`; skin/render/wiki.ts): the map's, one who has no final among them; and each foe's head, for a sign (`sign/trooper`). */
const CUT_OUT: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(import.meta.glob<string>("../../../../art-runs/yard-only-skating/final/vigil/wiki/{foe,person,sign}.*.webp", { eager: true, query: "?url", import: "default" })).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1).replace(/\.webp$/, "").replace(".", "/"), url]),
);
export const CUT_OUTS: readonly string[] = Object.keys(CUT_OUT).sort();
/** A foe cut out, by the figure he is. */
export const cutOut = (foe: string): string => `foe/${finalIdOf(foe) ?? foe}`;
/** His head alone, for where he stands small beside a number. */
export const headOf = (foe: string): string => `sign/${finalIdOf(foe) ?? foe}`;

/** The finals this client names, by their names in the art run. */
export const FINAL_NAMES: readonly string[] = Object.keys(FINALS).sort();

/** The art run's id of Scuff's figure: her finals are `char.player.<pose>` (LN331). */
export const HERO_ART = ART.hero;

/**
 * A figure the pack names by an id of its own, drawn by the finals of the figure it is: Velvet (the pack's boss
 * `velvet`, the story's `villain`), every Bailiff (one a god and the rails' ones, the look's one Bailiff with his god's
 * sign on the 3D stage), the Pay Wagon's men by the Trooper's, the Receiver by the story's `holder`, Wheels by `wheels`.
 */
const SAME_FIGURE: Readonly<Record<string, string>> = {
  velvet: "villain",
  unpaid: "trooper",
  bailiff_spin: "bailiff",
  bailiff_grind: "bailiff",
  bailiff_hands: "bailiff",
  bailiff_flip: "bailiff",
  rails_bailiff: "bailiff",
  holder: "receiver",
  wheels: "mentor",
};

/** The art run's id a figure key is drawn by (`char.<id>.<pose>`): Scuff's keys `player`, a foe its own or `SAME_FIGURE`'s; null for no figure. */
export function finalIdOf(key: string): string | null {
  if (heroGodsOf(key) !== null) return HERO_ART;
  const id = figureId(looksLike(key));
  return id === null ? null : (SAME_FIGURE[id] ?? looksLike(id));
}

/** The poses the art run rendered a figure in, idle first (its `char.<id>.<pose>` finals). */
function paintedPoses(id: string): readonly string[] {
  const poses = FINAL_NAMES.filter((n) => n.startsWith(`char.${id}.`)).map((n) => n.slice(`char.${id}.`.length));
  return poses.includes("idle") ? ["idle", ...poses.filter((p) => p !== "idle").sort()] : [];
}

/** A painted figure's canvas in its own file's pixels (every pose of it the same: the look renders one window a figure), or null. */
export const canvasOf = (id: string): readonly [number, number] | null => {
  const fid = finalIdOf(id) ?? id;
  return SPANS[fid]?.canvas ?? null;
};

// ---- Scuff's poses ------------------------------------------------------------------------------------------------------

/**
 * The pose her final draws for a card of each kind (the look's moves, client/skin/poses.ts; style/poses.json):
 * a flip her pop (the look renders no flip of the board alone), a spin her spin, a grind her grind, Hands her grab, a
 * trick of no kind her pop, a card that is no trick her roll.
 */
export const KIND_POSE = { flip: "pop", spin: "spin", grind: "grind", hands: "grab", none: "pop", play: "roll" } as const;

/**
 * The pose the 2D stage draws for a card she plays (its art slug's move on the 3D stage, `poses.json`): her final of its
 * kind's move, from the pack's own line data. The beats name a card's slug and fall back to `as`
 * (beats.tsx `AS`); a beat whose `as` is this pose shows the card's kind on the 2D stage.
 */
export function poseOfCard(card: string): string {
  const def = (game.content.cards as Readonly<Record<string, (typeof game.content.cards)[keyof typeof game.content.cards]>>)[card];
  if (def === undefined) return KIND_POSE.play;
  const line = cardLineOf(game, def);
  if (line === null) return KIND_POSE.play;
  return line.kind === null ? KIND_POSE.none : KIND_POSE[line.kind];
}

/** Her poses beside her finals' own: the 720 is her spin (the beats' `seven_twenty`, LN331). */
const HERO_MORE: Readonly<Record<string, string>> = { [SEVEN_TWENTY]: "spin" };

/**
 * The poses drawn off the ground (`StageFigure.lifts`, a share of the figure's idle height), by art key: the look renders
 * every pose of a figure in one window on one feet line, so a pose in the air (her pop, spin and grab; Velvet's attack
 * and hit, all air in the last fight) stands that far over the idle's feet (spans.ts, measured off the finals by
 * art/spans/measure.mjs). The fight's scene passes `LIFTS[art]` for each figure.
 */
export const LIFTS: Readonly<Record<string, Readonly<Record<string, number>>>> = Object.fromEntries(
  Object.entries(SPANS).flatMap(([id, s]) => (s.lifts === undefined ? [] : id === HERO_ART ? [[HERO_ART, s.lifts], ["hero", s.lifts]] : [[ART.foe(id), s.lifts]])),
);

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

const drawnFigures = new Map<string, string | null>();
/** A figure's drawing in a pose: its final, else its stand-in's own drawing of that pose (made once a key and pose). */
function figureUrl(key: string, pose: string): string | null {
  const id = finalIdOf(key);
  if (id === null) return null;
  const final = FINALS[`char.${id}.${id === HERO_ART ? (HERO_MORE[pose] ?? pose) : pose}`];
  if (final !== undefined) return final;
  // A figure painted in some poses is drawn in those alone; a pose it lacks is the stage's (its idle, leaned).
  if (FINALS[`char.${id}.idle`] !== undefined) return null;
  const at = `${id}|${pose}`;
  if (!drawnFigures.has(at)) {
    const svg = figureStandIn(`enemy/${id}`, pose) ?? figureStandIn(id, pose);
    drawnFigures.set(at, svg === null ? null : svgUrl(svg));
  }
  return drawnFigures.get(at) ?? null;
}

const NOTHING = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"></svg>`;

export const art: ArtTable = {
  // A spot's backdrop is built, never painted: with no 3D it is its country's plate.
  picture: (key) => FINALS[flatPlate(key).replaceAll("/", ".")] ?? CUT_OUT[key] ?? null,
  figure: figureUrl,
  hero: HERO_ART,
  standIn: (key): Drawn => {
    // Whoever has a picture is nobody else until it is here: his place stands empty. So does that of a picture with no drawing of its own.
    const final = (FINALS[key.replaceAll("/", ".")] ?? CUT_OUT[key]) !== undefined, drawn = final && figureId(key) !== null ? null : standIn(key, "idle");
    return (size) => sized(drawn ?? (final ? NOTHING : standInOrMissing(key, "idle")), size);
  },
  // A desk's window is wider than a story picture: what it cannot show is cut from the ground, never from their heads.
  middle: (key) => (key.startsWith("scene/") ? [0.5, 0.1] : null),
};

/**
 * The plates the 2D stage and the pages drew dark under a veil in the retired zine look (LN314). The vigil plates are
 * the look's own dark renders: nothing is veiled, and a key is drawn as itself. Kept for the pages that name it.
 */
export const VEILED: Readonly<Record<string, number>> = {};
export const darkKey = (plate: string): string => plate;

/** The bosses, by their figures' art keys. */
/** Who was there before her and comes in from nowhere: a tower. */
const BUILT: ReadonlySet<string> = new Set([ART.foe("town_clock")]);
const BOSSES: ReadonlySet<string> = new Set(Object.values(game.content.cases).flatMap((c) => (c.tier === "boss" ? c.enemies.map((e) => ART.foe(typeof e === "string" ? e : (e as { readonly enemy: string }).enemy)) : [])));

export const stage: StageTable = {
  // The look's Theatre (LN369, LN527); the 2D stage stays the fallback the screen checks read.
  renderer: Theatre,
  // Idle first. Scuff: her finals' poses and the 720; a painted foe: its painted poses; a stand-in: its drawings.
  poses: (key) => {
    const id = finalIdOf(key);
    if (id === HERO_ART) return [...paintedPoses(HERO_ART), ...Object.keys(HERO_MORE)];
    if (id === null) return FIGURE_POSES;
    const painted = paintedPoses(id);
    return painted.length > 0 ? painted : posesOf(id);
  },
  // A hit flashes one frame of bone; a beaten foe prints out of register and is gone.
  // A boss comes to a stop that is felt; she comes on her board.
  looks: (key) => ({ hit: "flash", defeat: "split", ...(heroGodsOf(key) === null ? {} : { blocks: "stands" as const, enters: "glides" as const }), ...(BUILT.has(key) ? { enters: "stands" as const } : BOSSES.has(key) ? { enters: "brakes" as const } : {}) }),
  // Every backdrop is its picture: a place's vigil final, or its stand-in drawn.
  backdrop: (key) => ({ picture: key }),
  pool: "rings",
};

/** Each foe, fight and card by its art key (shape.tsx `Look`). */
export const look: Look = {
  // Every foe is drawn as itself (the art table draws the figure it is: `finalIdOf`).
  figureArt: (enemy) => ART.foe(looksLike(enemy)),
  // A fight stands in its place (shape.tsx `placeOfFight`), drawn by the place's plate; the Theatre's world by its key.
  backdrop: (caseId, act) => ART.plate(act, caseId),
  cardArt: (card) => (FINALS[`card.${card}`] === undefined ? null : ART.card(card)),
};
