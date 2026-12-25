/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Last Train's pictures (the early slice's art unit, 2026-12-14; contract.md section 8), in the kept style `night-line`
// (docs/yard/last-train/style/packet-night-line.md).
//
// - `art`: the art table. It serves every final of the kept style (`art-runs/yard-last-train/final/night-line`), read
//   through vite's glob, each by the name the art run gives it, so a final Codex adds is served with no line here
//   (LN374, LN375: the slice paints nothing and reads the pictures by the content's keys). A picture is `picture(key)`,
//   the final whose name is the key with each slash a dot: `card/coal_shovel`, `bg/low_country/line`, `panel/intro_road`,
//   and the three logos `logo/last_train`, `logo/cowtrain`, `logo/cowtrans` (LN305, LN312, LN375). A figure is
//   `figure(art, pose)`: Daisy is `hero` or `player`; a foe `enemy/<id>`; the train's own figures by their bare ids
//   (`engine`, `car_<card kind>`, `car_empty`, `car_caboose`; shape.tsx `ART`). A pose that is a card's kind (the pose
//   beat before a car fires or Daisy plays, LN330) draws the figure's attack picture; a pose it has no picture of (its
//   hit, where none is painted) draws its idle. A key with no final stands in as a drawing made in code in
//   the packet's palette (`standIn`).
// - `stage`: each figure's painted poses, idle first; its hit flashes and its defeat fades (a beaten foe is left behind:
//   the beats slide it off to the right, packet section 7); the act's place as the fight's backdrop; a glow under
//   whoever acts. The volumetric Theatre is not merged, so the stage table names no renderer: the 2D stage and these
//   painted poses are what every screen check reads (LN328, LN342, LN368).
// - `aspectOf`: how wide a figure's idle stands for its height, from the measured finals (sizes.tsx).
//
// Every ink is the skin's (skin.tsx); nothing here is a literal colour (the colour lint).

import type { ArtTable, Drawn, Size, StageTable } from "../../../packages/shell/src/game.ts";
import { hashId, pick } from "../../../packages/shell/src/art/seed.ts";
import type { SmallSheet } from "../../../packages/shell/src/art/small.ts";
import { game } from "../content/index.ts";
import { HIRED, drawnAs } from "../content/keys.ts";
import type { CardData, FoeData, Paint } from "../mechanics/types.ts";
import { TRAIN } from "../mechanics/types.ts";
import type { Aspect } from "./shape.tsx";
import { ART, isHouse } from "./shape.tsx";
import { CAP, CAP_AT, CAP_URL } from "./hired.ts";
import { CUT_OUTS, cutOutUrl } from "./cutouts.ts";
import { folk, folkAspect, isFolk } from "./folk.tsx";
import MIDDLES from "./middles.json" with { type: "json" };
import { PLATE_FALLS_MS, PLATE_STAYS_MS, ROPES_MS } from "./blow.ts";
import { footOf, gaitOf, isBurst, paintedFacing, ropes, starred } from "./rail/ride.ts";
import { MENU_CAR as MENU_BOX } from "./front.ts";
import { struckFoot } from "./reach.ts";
import { SIZES, type FinalSize } from "./sizes.tsx";
import type { Act } from "./skin.tsx";
import { DRAW, NIGHT, PAINT } from "./skin.tsx";

// ---- the finals -----------------------------------------------------------------------------------------------------

/**
 * Every final of the kept style, by its name in the art run (no extension), each the URL of its file as the build
 * serves it. The build, vitest and the shell's node loader all run the client through vite, so the glob reaches the art
 * run from the client's folder.
 */
const FINALS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(import.meta.glob<string>("../../../../art-runs/yard-last-train/final/night-line/*.webp", { eager: true, query: "?url", import: "default" })).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1).replace(/\.webp$/, ""), url]),
);

/** What is thrown at a foe, by its name in rail/fly-cuts.ts (art/flies.py): pictures of their own beside the finals. */
const FLIES: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(import.meta.glob<string>("../../../../art-runs/yard-last-train/final/night-line/flies/*.webp", { eager: true, query: "?url", import: "default" })).map(([path, url]) => [path.slice(path.lastIndexOf("/") + 1).replace(/\.webp$/, ""), url]),
);
/** Null in a build without it: the old shot flies in its place. */
export const flyUrl = (name: string): string | null => FLIES[name] ?? null;

/**
 * The bare flatcar cut short (art/gear.py, from the painted one): the running gear's own picture, beside the finals and
 * not one of them. Undefined in a build without it: the painted flatcar stands in its place, squeezed to its length.
 */
const FLAT_CAR = Object.values(import.meta.glob<string>("../../../../art-runs/yard-last-train/final/night-line/gear/flatcar.webp", { eager: true, query: "?url", import: "default" }))[0];

/** The running gear's own sheet, its parts cut out by rail/gear-cuts.ts: what a page shows of a wheel or a lantern alone. Null in a build without it. */
export const GEAR_SHEET: string | null = Object.values(import.meta.glob<string>("../../../../art-runs/yard-last-train/final/night-line/gear/running.webp", { eager: true, query: "?url", import: "default" }))[0] ?? null;

/** What pages paint of the night themselves, beside the finals: the goods car the title is lettered on, in three paints, and the moon (night.tsx), and the strips of the land lying still (there, and on a lost run's ticket). */
const BESIDE: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries({
    ...import.meta.glob<string>("../../../../art-runs/yard-last-train/final/night-line/page/*.webp", { eager: true, query: "?url", import: "default" }),
    ...import.meta.glob<string>("../../../../art-runs/yard-last-train/final/night-line/land/*.webp", { eager: true, query: "?url", import: "default" }),
  }).map(([path, url]) => [path.split("/").slice(-2).join("/").replace(".webp", ""), url]),
);
/** The page's picture of the goods car, by the figure drawn by it. A build without the two in other paint has the plain one in their place. */
const painted = (key: string): string => (BESIDE[key] === undefined ? "page/menu_car" : key);
export const MENU_CARS: Readonly<Record<string, string>> = { [ART.menu]: "page/menu_car", [ART.menuHard]: painted("page/menu_car_hard"), [ART.menuSmall]: painted("page/menu_car_small") };
/** Its address, or undefined for a figure that is none, or in a build without it. */
const menuCar = (id: string): string | undefined => BESIDE[MENU_CARS[id] ?? ""];

/** The cut-outs of the bosses with no painting yet (cutouts.ts), by the names their paintings will have. */
const CUTS = Object.entries(CUT_OUTS).filter(([foe]) => FINALS[`char.${foe}.idle`] === undefined).flatMap(([foe, c]) => (["idle", "attack", "hit"] as const).flatMap((pose) => (c[pose] === undefined ? [] : [{ name: `char.${foe}.${pose}`, c, url: cutOutUrl(c, c[pose]) }])));
const CUT_SIZES: Readonly<Record<string, FinalSize>> = Object.fromEntries(CUTS.map(({ name, c }) => [name, { w: c.w, h: c.h, box: [0, 0, c.w, c.h] }]));
/** Every picture that goes by a final's name. */
const FILES: Readonly<Record<string, string>> = { ...FINALS, ...Object.fromEntries(CUTS.map(({ name, url }) => [name, url])) };

/** The finals this client serves, by their names in the art run. */
export const FINAL_NAMES: readonly string[] = Object.keys(FINALS).sort();
/** A final's address by its name. */
export const finalUrl = (name: string): string | null => FINALS[name] ?? null;

/** The art run's id of Daisy's figure: her finals are `char.player.<pose>`. */
export const HERO_ART = "player";

/** Act 1's line, the Low Country's painting: the ground of the page of a phone held upright, and the title's where the land's own files are not here. */
export const TITLE_PLACE = "bg/low_country/line";
/** The engine she stole, as a picture. */
export const TITLE_ENGINE = "char/engine/idle";

/** The three logos, each a final drawn by name (LN305, LN308, LN312, LN375). */
export const LOGO = { title: "logo/last_train", railway: "logo/cowtrain", authority: "logo/cowtrans" } as const;

/** The card kinds of the pack: a pose by one of these names is the figure at work (LN330's pose beats). */
const CARD_KINDS: ReadonlySet<string> = new Set(Object.keys(game.content.cards));

/**
 * The final id a figure key draws: Daisy's (`hero`, `player`), a foe's (`enemy/<id>`), or a train figure's bare id
 * (`engine`, `car_<kind>`, `car_empty`, `car_caboose`). Null for a key that names no figure.
 */
export function figureId(key: string): string | null {
  if (key === "hero" || key === ART.hero) return HERO_ART;
  if (key.startsWith("enemy/")) return drawnAs(key.slice("enemy/".length)) || null;
  return /^[a-z0-9_]+$/.test(key) ? key : null;
}

/**
 * The figure whose finals a key draws: its own; for the car of a card the art run paints no car for (the Cinder's and
 * the Ear Tag's, junk laid as a dead car: "The two junk cards have no car", LN375's first pass), the bare flatcar's,
 * its card's chip over it saying what it carries. The scene keeps the car's own art id (`car_cinder`, LN330), so a
 * stage with a car of its own for it draws that. Regression (early slice, verifier r2 finding 8): such a car stood in as
 * a cream box with a lamp in it, the one unfinished thing on the train.
 */
export function paintedId(key: string): string | null {
  const id = figureId(key);
  if (id === ART.flat) return FLAT_CAR === undefined ? ART.empty : id;
  if (id !== null && MENU_CARS[id] !== undefined) return menuCar(id) === undefined ? ART.empty : id;
  if (id === null || !id.startsWith("car_") || isPainted(id)) return id;
  return CARD_KINDS.has(id.slice("car_".length)) && FINALS[`char.${ART.empty}.idle`] !== undefined ? ART.empty : id;
}

/** The foes that stand on the line ahead, by the picture each is drawn as. */
const AHEAD: ReadonlySet<string> = new Set(Object.entries(game.content.enemies).flatMap(([kind, e]) => ((e.mech?.[TRAIN] as FoeData | undefined)?.at === "ahead" ? [drawnAs(kind)] : [])));

/** Whether a figure's idle is painted, or cut out until it is. */
export const isPainted = (id: string): boolean => FILES[`char.${id}.idle`] !== undefined;
/** Whether a card's car has a picture of its own; a junk card's has none. */
export const hasOwnCar = (kind: string): boolean => isPainted(`car_${kind}`);

/** A picture's sheet and what is on it, as measured (sizes.tsx). */
export const figureSheet = (id: string, pose: string): FinalSize | null => SIZES[`char.${id}.${pose}`] ?? CUT_SIZES[`char.${id}.${pose}`] ?? null;

/**
 * A figure's picture in a pose: its own final when painted; for a pose that is a card's kind, its attack (a car at work,
 * Daisy playing); for any other pose it has no picture of (a hit, where none is painted), its idle. Null when the
 * figure has no final at all: the stage then draws its stand-in.
 */
export function figureUrl(key: string, pose: string): string | null {
  if (key === CAP) return CAP_URL;
  const id = paintedId(key);
  if (id === null) return null;
  if (id === ART.flat) return FLAT_CAR ?? null;
  if (MENU_CARS[id] !== undefined) return menuCar(id) ?? null;
  const p = poseOf(id, pose);
  return p === null ? null : (FILES[`char.${id}.${p}`] ?? null);
}

/** The pose a figure's picture for a pose is of, by its key. Null: it has no picture. */
export function drawnPose(key: string, pose: string): string | null {
  const id = paintedId(key);
  return id === null ? null : OWN_BOX[id] !== undefined ? "idle" : poseOf(id, pose);
}

/** Whether a card's car is painted at work too, and not at rest alone. */
export const paintedAtWork = (kind: string): boolean => drawnPose(`car_${kind}`, "attack") === "attack";

/** How much taller a card's car stands at work than at rest (its lid up, its fire out), as a share of its height at rest: 0 for one no taller. */
export function risesAtWork(kind: string): number {
  const [rest, work] = [figureSheet(`car_${kind}`, "idle"), figureSheet(`car_${kind}`, "attack")];
  return rest === null || work === null || !paintedAtWork(kind) ? 0 : Math.max(0, (rest.box[1] - work.box[1]) / (rest.box[3] - rest.box[1]));
}

/** `drawnPose` of a painted id. */
function poseOf(id: string, pose: string): string | null {
  const has = (p: string) => FILES[`char.${id}.${p}`] !== undefined;
  if (has(pose)) return pose;
  if (!has("idle")) return null;
  return CARD_KINDS.has(pose) && has("attack") ? "attack" : "idle";
}

/**
 * The px of the picture on the page for one px of the painting it was made from: the page is sent a figure no larger
 * than it is drawn (sent.ts). `w`: how wide the picture on the page is.
 */
export function sentShare(key: string, pose: string, w: number): number {
  const id = paintedId(key);
  const own = id === null ? undefined : OWN_BOX[id];
  const p = id === null || own !== undefined ? null : poseOf(id, pose);
  const painting = own !== undefined ? own.w : p === null ? undefined : figureSheet(id!, p)?.w;
  return painting === undefined ? 1 : w / painting;
}

/** The rail's row in every act's painted place, as a share of its height (packet section 3). */
export const RAIL_ROW = 0.39;

/** The poses the style paints, in the order the stage reads them, idle first (style/poses.json `painted`, then a boss's contact, `drink`, Doctor Sulfur with what is left him, and `fall`, a boss as he goes). */
const POSES = ["idle", "attack", "hit", "contact", "burst", "cast", "drink", "fall", "hangs", "sits", "air"] as const;

// ---- the drawing kit ------------------------------------------------------------------------------------------------

const n = (v: number): string => String(Math.round(v * 100) / 100);

function svg(size: Size, body: string, box: string, aspect = "xMidYMax meet"): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.max(1, Math.round(size.w))}" height="${Math.max(1, Math.round(size.h))}" viewBox="${box}" preserveAspectRatio="${aspect}">${body}</svg>`;
}

/** A shape drawn round with the packet's one plum line. */
const lined = (d: string, ink: string, w = 3): string => `<path d="${d}" fill="${ink}" stroke="${DRAW.line}" stroke-width="${w}" stroke-linejoin="round"/>`;
const disc = (x: number, y: number, r: number, ink: string, w = 3): string => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${ink}" stroke="${DRAW.line}" stroke-width="${w}"/>`;
const box = (x: number, y: number, w: number, h: number, ink: string, line = 3): string => lined(`M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}Z`, ink, line);

/** The paint a card's car wears (its train data's `paint`), or bone for a card the train does not know. */
function paintOf(kind: string): string {
  const def = (game.content.cards as Readonly<Record<string, { readonly mech?: Readonly<Record<string, unknown>> } | undefined>>)[kind];
  const p = (def?.mech?.[TRAIN] as CardData | undefined)?.paint as Paint | undefined;
  return p === undefined ? PAINT.bone : PAINT[p];
}

// ---- the train's stand-ins: one side-on vehicle each, in its own box (its aspect is the box's) -----------------------

/** A vehicle's stand-in box, width by height: what `aspectOf` gives for a figure with no final. */
const VEHICLE = { engine: { w: 310, h: 100 }, car: { w: 240, h: 100 }, empty: { w: 240, h: 54 }, caboose: { w: 190, h: 100 } } as const;
type Vehicle = keyof typeof VEHICLE;

/** Two trucks of two wheels under a deck from x0 to x1, the deck's top at y. */
function running(x0: number, x1: number, y: number, h: number): string {
  const r = h * 0.11;
  const wy = y + h * 0.26;
  const wheels = [x0 + (x1 - x0) * 0.12, x0 + (x1 - x0) * 0.26, x0 + (x1 - x0) * 0.74, x0 + (x1 - x0) * 0.88];
  return box(x0, y, x1 - x0, h * 0.12, DRAW.iron, 2.5) + wheels.map((x) => disc(x, wy, r, DRAW.steel, 2.5)).join("");
}

/** The engine and tender (packet section 2): cowcatcher ahead (left), the boiler, the flared stack, the open footplate, the tender. */
const engineBody = (): string => {
  const { w, h } = VEHICLE.engine;
  const deck = h * 0.7;
  return (
    running(16, w - 4, deck, h) +
    lined(`M4 ${n(h * 0.86)}L22 ${n(deck)}H34V${n(h * 0.86)}Z`, DRAW.steel, 2.5) +
    box(28, h * 0.34, 120, deck - h * 0.34, DRAW.iron) +
    box(44, h * 0.08, 18, h * 0.26, DRAW.ironDeep) +
    lined(`M38 ${n(h * 0.08)}h30l-4 ${n(h * 0.06)}h-22Z`, DRAW.iron, 2.5) +
    box(24, h * 0.4, 10, h * 0.12, DRAW.lamp, 2) +
    // the open footplate under its roof on four posts
    box(150, h * 0.18, 56, 6, DRAW.iron, 2.5) +
    [154, 200].map((x) => box(x, h * 0.18 + 6, 3, deck - h * 0.18 - 6, DRAW.iron, 1.5)).join("") +
    // the tender heaped with coal
    box(214, h * 0.32, w - 222, deck - h * 0.32, DRAW.iron) +
    lined(`M216 ${n(h * 0.32)}q${n((w - 226) / 2)} ${n(-h * 0.2)} ${n(w - 226)} 0Z`, DRAW.soot, 2.5)
  );
};

/** A car: a flatcar carrying its card's machine, a block in the card's paint with a lamp in it. */
function carBody(kind: string): string {
  const { w, h } = VEHICLE.car;
  const deck = h * 0.7;
  const s = hashId(kind);
  const tall = pick(s, 1, 0.38, 0.6) * h;
  const wide = pick(s, 2, 0.5, 0.78) * w;
  const x = (w - wide) / 2;
  return running(4, w - 4, deck, h) + box(x, deck - tall, wide, tall, paintOf(kind)) + disc(x + wide * pick(s, 3, 0.25, 0.75), deck - tall * 0.55, tall * 0.16, DRAW.lamp, 2);
}

/** A free carriage is a bare flatcar (packet section 3). */
const emptyBody = (): string => running(4, VEHICLE.empty.w - 4, VEHICLE.empty.h * 0.28, VEHICLE.empty.h * 1.8);

/** The caboose: a little house on the last car, its cupola and lit windows. */
const cabooseBody = (): string => {
  const { w, h } = VEHICLE.caboose;
  const deck = h * 0.7;
  return running(4, w - 4, deck, h) + box(18, h * 0.24, w - 36, deck - h * 0.24, DRAW.iron) + box(w * 0.38, h * 0.06, w * 0.24, h * 0.18, DRAW.ironDeep) + [0.28, 0.6].map((k) => box(w * k, h * 0.36, w * 0.12, h * 0.14, DRAW.lamp, 2)).join("");
};

function vehicleOf(id: string): Vehicle | null {
  if (id === "engine" || id.startsWith("engine_")) return "engine";
  if (id === ART.caboose) return "caboose";
  if (id === ART.empty || id === ART.flat) return "empty";
  return id.startsWith("car_") ? "car" : null;
}

function vehicle(id: string, v: Vehicle): Drawn {
  const { w, h } = VEHICLE[v];
  const body = v === "engine" ? engineBody() : v === "caboose" ? cabooseBody() : v === "empty" ? emptyBody() : carBody(id.slice("car_".length));
  return (size) => svg(size, body, `0 0 ${w} ${h}`);
}

// ---- the cast's stand-ins ------------------------------------------------------------------------------------------

/** Daisy's stand-in box: a cow side-on, on four legs, facing left (packet section 2). */
const COW = { w: 200, h: 120 } as const;
/** A foe's stand-in box: a tall figure facing left. */
const FOE = { w: 100, h: 200 } as const;

/** A cow on four legs, side-on, facing left: cream with cocoa patches, ears out, no horns, a lemon tag in her ear. */
const cowBody = (): string =>
  [
    ...[40, 62, 132, 154].map((x) => box(x, 72, 13, 44, DRAW.hide, 2.5)),
    lined("M32 34Q34 22 60 24H150Q172 26 172 50V74Q170 84 150 84H56Q34 82 32 64Z", DRAW.hide),
    lined("M80 30q16-4 28 6q-6 18-26 14q-8-8-2-20Z", DRAW.patch, 2),
    lined("M126 50q14-6 22 6q-4 16-20 12q-6-8-2-18Z", DRAW.patch, 2),
    lined("M168 34q14 10 16 34", DRAW.hide, 2.5),
    lined("M6 30Q8 16 22 14Q36 14 40 30V52Q36 62 22 62H12Q4 60 6 50Z", DRAW.hide),
    lined("M4 44q0 14 12 16h10q8-2 8-12v-6H6Z", DRAW.muzzle, 2),
    lined("M30 16l14-8 2 10Z", DRAW.hide, 2),
    lined("M40 14l6 8h-8Z", DRAW.lamp, 2),
    `<circle cx="18" cy="28" r="3" fill="${DRAW.line}"/>`,
  ].join("");

/**
 * One of the Devil's hands, standing and facing left: a long coat, a wide hat with his raspberry band (packet section 1,
 * "a band or a collar on each of his hands"), drawn wider, leaner or stooped by the key's hash, so no two foes read alike.
 */
function foeBody(key: string): string {
  const s = hashId(key);
  const wide = pick(s, 1, 30, 52);
  const lean = pick(s, 2, -8, 8);
  const coat = [DRAW.iron, DRAW.steel, DRAW.soot][s % 3]!;
  const cx = 50 + lean / 2;
  return [
    lined(`M${n(50 - wide / 2)} 70L${n(50 + wide / 2)} 70L${n(50 + wide / 2.4)} 192H${n(50 - wide / 2.4)}Z`, coat),
    box(38, 150, 9, 46, DRAW.ironDeep, 2.5) + box(54, 150, 9, 46, DRAW.ironDeep, 2.5),
    disc(cx, 50, 15, DRAW.wash, 2.5),
    lined(`M${n(cx - 30)} 36h60l-8 6h-44Z`, DRAW.ironDeep, 2.5),
    lined(`M${n(cx - 14)} 18h28v18h-28Z`, DRAW.ironDeep, 2.5),
    box(cx - 14, 30, 28, 5, DRAW.devil, 1.5),
    `<circle cx="${n(cx - 6)}" cy="50" r="2.4" fill="${DRAW.lamp}"/>`,
  ].join("");
}

function cow(): Drawn {
  return (size) => svg(size, cowBody(), `0 0 ${COW.w} ${COW.h}`);
}

function foe(key: string): Drawn {
  const body = foeBody(key);
  return (size) => svg(size, body, `0 0 ${FOE.w} ${FOE.h}`);
}

// ---- places, panels, cards, fittings, logos ------------------------------------------------------------------------

/** The act a place's key names (its folder in the art run), else one by the key's hash. */
function actOfPlace(key: string): Act {
  if (key.includes("low_country")) return 1;
  if (key.includes("steerworks")) return 2;
  if (key.includes("over_the_moon") || key.includes("act3")) return 3;
  return ((hashId(key) % 3) + 1) as Act;
}

/**
 * An act's place at a size (packet section 1, "Each place"): its night, paler at the horizon, the horizon and the rail
 * on row 0.39 (section 3), the open ground under it shading to its foot, the moon where the act has it.
 */
function placeBody(act: Act, w: number, h: number): string {
  const g = NIGHT[act];
  const rail = Math.round(h * 0.39);
  const moon = act === 1 ? { x: w * 0.24, y: h * 0.13 } : act === 2 ? { x: w * 0.7, y: rail - h * 0.02 } : { x: w * 0.5, y: rail + h * 0.08 };
  return [
    `<rect width="${n(w)}" height="${n(rail)}" fill="${g.sky}"/>`,
    `<rect y="${n(rail * 0.55)}" width="${n(w)}" height="${n(rail * 0.45)}" fill="${g.low}" fill-opacity="0.55"/>`,
    `<circle cx="${n(moon.x)}" cy="${n(moon.y)}" r="${n(h * 0.04)}" fill="${DRAW.moon}"/>`,
    `<rect y="${n(rail)}" width="${n(w)}" height="${n(h - rail)}" fill="${g.ground}"/>`,
    `<rect y="${n(h * 0.8)}" width="${n(w)}" height="${n(h * 0.2)}" fill="${g.foot}" fill-opacity="0.6"/>`,
    `<rect y="${n(rail - h * 0.012)}" width="${n(w)}" height="${n(h * 0.016)}" fill="${DRAW.steel}"/>`,
    `<path d="M0 ${n(rail + h * 0.004)}H${n(w)}" stroke="${DRAW.line}" stroke-width="${n(Math.max(1, h * 0.004))}"/>`,
  ].join("");
}

function place(key: string): Drawn {
  const act = actOfPlace(key);
  return (size) => svg(size, placeBody(act, size.w, size.h), `0 0 ${n(size.w)} ${n(size.h)}`, "none");
}

/** A story picture (`panel/<id>`, `scene/<id>`): the act's place with the engine on the line, heading left. */
function panel(key: string): Drawn {
  const act = actOfPlace(key);
  return (size) => {
    const { w, h } = size;
    const eh = h * 0.2;
    const ew = (eh * VEHICLE.engine.w) / VEHICLE.engine.h;
    const x = w * pick(hashId(key), 1, 0.2, 0.5);
    const train = `<g transform="translate(${n(x)} ${n(h * 0.39 - eh)}) scale(${n(eh / VEHICLE.engine.h)})">${engineBody()}</g>`;
    return svg(size, placeBody(act, w, h) + train, `0 0 ${n(w)} ${n(h)}`, "none");
  };
}

/** A card's picture: its car on the Low Country's night, the card's paint on its machine. */
function cardPicture(key: string): Drawn {
  const kind = key.slice(key.indexOf("/") + 1);
  return (size) => {
    const { w, h } = size;
    const cw = w * 0.86;
    const ch = (cw * VEHICLE.car.h) / VEHICLE.car.w;
    const car = `<g transform="translate(${n((w - cw) / 2)} ${n(h * 0.78 - ch * 0.82)}) scale(${n(cw / VEHICLE.car.w)})">${carBody(kind)}</g>`;
    return svg(size, placeBody(1, w, h) + car, `0 0 ${n(w)} ${n(h)}`, "none");
  };
}

/** A fitting (`relic/<id>`): a hex nut of steel on its washer, a ring of a paint by the key's hash. */
function fitting(key: string): Drawn {
  const paints = Object.values(PAINT);
  const ring = paints[hashId(key) % paints.length]!;
  const body = disc(50, 50, 40, ring) + lined("M50 22l24 14v28L50 78 26 64V36Z", DRAW.steel) + disc(50, 50, 11, DRAW.ironDeep);
  return (size) => svg(size, body, "0 0 100 100", "xMidYMid meet");
}

/**
 * A logo while its final is missing: a transit agency's mark, slanted heavy bars beside a lamp's disc, in the logo's
 * own ink (no letters: a stand-in says nothing a player would read as the name).
 */
function logo(key: string): Drawn {
  const ink = key.endsWith("cowtrans") ? PAINT.jade : key.endsWith("cowtrain") ? DRAW.hide : DRAW.lamp;
  const bars = [0, 1, 2, 3, 4].map((i) => lined(`M${n(110 + i * 70)} 76l18-56h52l-18 56Z`, ink, 5)).join("");
  return (size) => svg(size, disc(50, 48, 34, ink, 5) + bars, "0 0 470 96", "xMidYMid meet");
}

/** Anything else: a framed box with a diagonal, so a missing picture is plain to see. */
const missing: Drawn = (size) => svg(size, `<rect x="1" y="1" width="${n(size.w - 2)}" height="${n(size.h - 2)}" fill="${DRAW.wash}" stroke="${DRAW.line}" stroke-width="2"/><path d="M0 0L${n(size.w)} ${n(size.h)}" stroke="${DRAW.line}"/>`, `0 0 ${n(size.w)} ${n(size.h)}`, "none");

/** The stand-in of a figure's id: Daisy, someone who stands by the line (folk.tsx), the train's own, or a foe. */
function figureStandIn(id: string): Drawn {
  if (isFolk(id)) return folk(id);
  if (id === HERO_ART || id === "herd") return cow();
  const v = vehicleOf(id);
  return v === null ? foe(`enemy/${id}`) : vehicle(id, v);
}

/** What a key stands in as, by its kind: for the look test, which holds every kind to a drawing of its own. */
export type StandInKind = "cow" | "folk" | "foe" | Vehicle | "place" | "panel" | "card" | "fitting" | "logo" | "missing";

export function standInKind(key: string): StandInKind {
  const char = /^char\/([a-z0-9_]+)\/[a-z0-9_]+$/.exec(key);
  const id = char !== null ? char[1]! : figureId(key);
  if (id !== null) return isFolk(id) ? "folk" : id === HERO_ART || id === "herd" ? "cow" : (vehicleOf(id) ?? "foe");
  if (key.startsWith("bg/")) return "place";
  if (key.startsWith("panel/") || key.startsWith("scene/")) return "panel";
  if (key.startsWith("card/")) return "card";
  if (key.startsWith("relic/")) return "fitting";
  if (key.startsWith("logo/")) return "logo";
  return "missing";
}

// ---- the tables ---------------------------------------------------------------------------------------------------

/** A picture drawn for one page alone, by name (`shed`): a checkout without the art run has none, and the page its own ground. */
export const pagePicture = (name: string): string | undefined => BESIDE[`page/${name}`];

/** The sheets of the small copies (packages/shell/node/small.ts), where a build made them. */
const SHEETS = Object.values(import.meta.glob<unknown>("./small.ts", { eager: true, query: "?sheets", import: "default" })).flatMap((made) => (Array.isArray(made) ? (made as readonly SmallSheet[]) : []));

/** The final a key's picture is in: a hired foe's card has the picture of the card that hired it. */
const pictureOf = (key: string): string => (key === `card/${HIRED}` ? "card.youre_hired" : key.replaceAll("/", "."));

export const art: ArtTable = {
  ...(SHEETS.length === 0 ? {} : { small: { sheets: SHEETS, address: (name: string) => BESIDE[name] ?? finalUrl(name) } }),
  picture: (key) => FILES[pictureOf(key)] ?? BESIDE[key] ?? null,
  middle: (key) => (MIDDLES as unknown as Readonly<Record<string, readonly [number, number]>>)[pictureOf(key)] ?? null,
  figure: figureUrl,
  hero: HERO_ART,
  painted: (key) => figureSheet(paintedId(key) ?? "", "idle"),
  // A foe ahead of the train stands on either side of Daisy (layout.tsx `NEAR`), and is drawn facing her from there. Any
  // other is always on the right of her, as it is painted. Regression (2026-12-22): the Yard Bull swung with his back to the
  // train; (2026-12-23) the second Gandy Dancer did.
  drawnFacing: (key, pose) => (key === CAP ? "left" : AHEAD.has(figureId(key) ?? "") ? paintedFacing(figureId(key)!, pose) : null),
  footAt: (key, pose) => key === CAP ? CAP_AT : footOf(figureId(key) ?? "", pose) ?? struckFoot(figureId(key) ?? "", pose),
  standIn: (key) => {
    const char = /^char\/([a-z0-9_]+)\/[a-z0-9_]+$/.exec(key);
    const id = char !== null ? char[1]! : figureId(key);
    if (id !== null) return figureStandIn(id);
    switch (standInKind(key)) {
      case "place":
        return place(key);
      case "panel":
        return panel(key);
      case "card":
        return cardPicture(key);
      case "fitting":
        return fitting(key);
      case "logo":
        return logo(key);
      default:
        return missing;
    }
  },
};

/** How long a blow painted as it lands stands from its contact, in ms; one who throws a rope holds it taut (`ROPES_MS`). */
const BURSTS_MS = 120;

export const stage: StageTable = {
  // 2026-12-14, LN328 and LN368 (the maintainer): the volumetric Theatre plugs in here as `renderer: Theatre` (from
  // ./skin/theatre.tsx) once the commit that holds it is named and merged. Until then no renderer: the 2D stage and the
  // painted poses below are the fallback every screen check reads, and stay so after it lands.
  // Every pose the style painted for the figure, idle first; a stand-in leans its one drawing as idle, attack and hit.
  poses: (key) => (OWN_BOX[paintedId(key) ?? ""] !== undefined ? ["idle"] : figureUrl(key, "idle") === null ? ["idle", "attack", "hit"] : POSES.filter((p) => poseOf(paintedId(key)!, p) === p)),
  // A struck figure flashes toward white fire, never red (packet section 7). The train is there already, running, and
  // never walks; a foe draws up beside it, and beaten it is left behind, a man off his feet, a beast on its haunches (the owner's pitch, BRIEF 5.37).
  // To strike the train a dog leaps up at it, lets go and runs home beside it, one in the air goes up to it, and a man springs from his handcar and back onto it; a machine stays on its
  // rail, and what it strikes with crosses to it (beats.tsx, rail/drives.ts). A blow painted as it lands is seen from its contact on, and gone before he turns home.
  looks: (key) => ({ hit: "flash", defeat: ["legs", "trolley"].includes(gaitOf(key) ?? "") ? "tumbles" : "slides", ...(["paws", "hooves", "legs"].includes(gaitOf(key) ?? "") ? { passes: true as const } : {}), ...(gaitOf(key) === "trolley" ? { leaps: "springs" as const } : ["paws", "legs"].includes(gaitOf(key) ?? "") ? { leaps: "drops" as const } : gaitOf(key) === "air" ? { leaps: true as const } : gaitOf(key) === "wheels" || key.startsWith("car_") || isHouse(key.slice(key.indexOf("/") + 1)) ? { rigid: true as const } : {}), ...(isBurst(key) ? { bursts: ropes(key) ? ROPES_MS : BURSTS_MS } : {}), ...(starred(key) ? { star: true as const } : {}), plateStays: PLATE_STAYS_MS + PLATE_FALLS_MS, ...(key.startsWith("enemy/") ? { enters: "slides" as const } : { enters: "stands" as const, floor: false as const }) }),
  // The act's place, read through the art table by its key (its stand-in included), its rail on the stage's rail.
  backdrop: (key) => ({ picture: key, holds: RAIL_ROW }),
  // The land going by, the wheels and rods, the smoke and the sway (rail/scenery.ts), drawn out to the window's sides,
  // on one stage across the title, the run and its fights: "tearing through the underworld ... connecting rods pumping"
  // (the owner, 2026-12-13, BRIEF 5.37; built 2026-12-21).
  scenery: () => import("./rail/scenery.ts").then((m) => m.makeScenery),
  bleeds: true,
  pages: ["title", "run", "fight", "reward", "rest", "service", "ending"],
  // No light under a foe: a flat oval on ground that goes by read as a sticker on it.
  pool: null,
};

/** The bare flatcar's alpha box (gear/flatcar.webp). */
export const FLAT_BOX = { w: 1144, h: 255 } as const;
/** The alpha boxes of the cars that are no finals: the bare flatcar's (gear/flatcar.webp) and the title's goods car. */
const OWN_BOX: Readonly<Record<string, { readonly w: number; readonly h: number }>> = { [ART.flat]: FLAT_BOX, [ART.menu]: MENU_BOX, [ART.menuHard]: MENU_BOX, [ART.menuSmall]: MENU_BOX };

/** A figure's idle box in its own pixels: what its sheet holds, or null for a figure with no picture. */
function idleBox(key: string): { readonly w: number; readonly h: number } | null {
  const id = paintedId(key);
  const own = id === null ? undefined : OWN_BOX[id];
  if (own !== undefined) return own;
  const s = id === null ? null : figureSheet(id, "idle");
  if (s === null) return null;
  const [l, t, r, b] = s.box;
  return { w: r - l, h: b - t };
}

/**
 * How wide a figure's idle stands for its height (shape.tsx `Aspect`): its final's alpha box, as the stage sizes a
 * picture by it (actors.ts: a figure's height is its idle's alpha box's), else its stand-in's box.
 */
export const aspectOf: Aspect = (key) => {
  const b = idleBox(key);
  if (b !== null && b.h > 0) return b.w / b.h;
  const id = figureId(key);
  if (id === null) return FOE.w / FOE.h;
  if (id === HERO_ART || id === "herd") return COW.w / COW.h;
  if (isFolk(id)) return folkAspect(id);
  const v = vehicleOf(id);
  return v === null ? FOE.w / FOE.h : VEHICLE[v].w / VEHICLE[v].h;
};
