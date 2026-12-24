/// <reference path="../../../packages/shell/node_modules/vite/client.d.ts" />
// Beast's pictures and drawings (the T7 unit "look", 2026-12-11; round 10 on the cage, 2026-12-15), in the gloss
// (docs/yard/beast/style/packet-gloss.md).
//
// - `art`: the art table. It names every final of the kept style (`art-runs/yard-beast/final/gloss`) by its file name,
//   read from the folder as the build reads it, so a picture the packet's batch keeps is drawn as soon as it is there.
//   A figure is drawn by its art id (shape.tsx `THING_ART`, `HERO_ART`) or by its content id (`beast_moth`). A figure
//   with no final stands in as an organic silhouette in the packet's inks, never one built from boxes; the plan of an
//   act (`map/act<n>`), the host's face (`face/host`), a ground with no plate, a story picture not painted yet, a card's
//   and a trophy's picture are drawn in code the same way.
// - `stage`: the code-built 3D Site and cast (skin/theatre.tsx `Theatre`, LN367), with the shell's 2D stage kept for a
//   page with no WebGL2, one opened with `?nowebgl` and a stage that throws (the screen checks read the 2D stage). Each
//   figure's poses (the ones painted, idle first; a figure with none stands in for all four), its hit (a flash toward
//   paper) and its defeat (`stays`: a caught thing sits in its cage for the rest of the fight, and the Beast sulks;
//   nothing in the style shows a death, packet "Caged, not killed"), each place's plate.
// - `look`: the art key of each figure, place and card, and the drawings the fight lays over its figures: the one open
//   cage (2.4) over what has run into it, a shut cell over a caught figure whose caged pose is not painted, his chalk
//   tally, his camera.
// - The fallen (LN203 to LN208): a person of the Site lying on a room's floor, `fallen/<role>`, drawn in code until the
//   3D redo paints them (LN193; art/tables.ts lists them): on the 2D stage a figure lying, in the 3D cast a plain person
//   rig laid flat (skin/cast.ts `makeFallen`).
// - What the later acts name with no picture of their own (G2, the unit "look", 2026-12-17; A4's acts, 2026-12-19), each
//   stood in on the nearest picture the game has (LN193, LN200: no new picture is painted): Act 2's and Act 3's grounds
//   on the style's plates of the Offices and the Yard, their scenes on those plates with whoever is there, the Director
//   drawn in code, their other things as silhouettes until the style paints them,
//   SCP-3125 as the packet draws it (a smudge with no line), the boss trophies on the three trophies painted ahead of the
//   pool, the end card on his block, his own reading on the Offices. `STAND_INS` lists every key, for G3 and the redo.
//
// Every ink is the skin's (skin.tsx `PALETTE`); nothing here is a literal colour (the colour lint).

import type { ArtTable, Drawn, Rect, Size, StageTable } from "../../../packages/shell/src/game.ts";
import { hashId } from "../../../packages/shell/src/art/seed.ts";
import type { FallenRole, Look } from "./shape.tsx";
import { ART, HERO_ART, THING_ART } from "./shape.tsx";
import { GIVES_WAY } from "./unlocks.ts";
import { chalk, eye, inked } from "./ink.ts";
import type { Drawn as DrawnOver, Him, Others } from "./lines.ts";
import { box, ellipse, fine, flat, laid, n, poly, stroke, svg } from "./lines.ts";
import type { RoomSet } from "./sets.ts";
import { NEAR_FOOT, drawSet, edgesOver, frontOf, hornIn, lightOf, loudspeaker, setOf, shadowUnder } from "./sets.ts";
import { PALETTE } from "./skin.tsx";
import { CAGE_BODY } from "./shares.ts";
import { roomNamed } from "./skin/brush.ts";
import * as steel from "./skin/cage.ts";
import { CONTAINMENT, drawnRoom } from "./skin/drawn-room.ts";
import { DIRECTOR, PORTER, ROOM_DOOR_ART, SIDE_DOOR, SMUDGE } from "./skin/names.ts";
import { cardPictured, drawnPicture } from "./skin/pictures.ts";
import { DOORMAN_DRAWN, greyManLetOut, noAfterYou } from "./skin/after_you.ts";
import { lockedIn } from "./skin/locked_in.ts";
import { afterYou, dayOne, gateShut, hisPage, morning, notGoing, roomLeftOpen, roomShut, spiderKept, stillWaiting } from "./skin/day_one.ts";
import { greyManShutIn } from "./skin/shut_in.ts";
import type { View } from "./framing.ts";
import { PAGE_KEPT, carriedOn, layIn, standIn } from "./framing.ts";
import type { Wholes } from "./whole.ts";
import { DAY_ONE, wholeOf, wholesIn } from "./whole.ts";
import { unstanced } from "./skin/foe-acts.ts";
import { everyDoorShut, everyoneLeaves, heldByTheBook, letOut, onEveryScreen, onEveryScreenLoose } from "./skin/leaving.ts";
import { CAST_AIR, CAST_FEET, CAST_REACH, CAST_RIGHT } from "./skin/reach.ts";
import { Theatre } from "./skin/site.tsx";
import hisFace from "./skin/face.jpg?inline";
import titleHall from "./skin/title-hall.jpg?url";
import { titleSoft } from "./skin/title-soft.ts";
import { BOSSES_LATER } from "./acts.ts";
import { actOneThingId } from "../content/act1/things.ts";
import { game as pack } from "../content/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { story } from "../bible/story.ts";

// ---- the finals -------------------------------------------------------------------------------------------------------

/**
 * Every picture of the kept style, by its name in the art run (`char.beast_moth.idle`), each the URL of its file as the
 * build serves it. Read from the folder, so the packet's batch is drawn as soon as its finals are kept; a name kept both
 * as a PNG and a WebP draws the WebP. The pictures no page shows are left out, so nobody fetches them (2026-12-22): the
 * cards' paintings, whose cards the game draws itself (skin/stills.ts, and skin/plain/cards.ts for the wiki), and the
 * figures of the Counting Man and the Porter, whose places The Grey Man and the Doorman have, and a trader the game has
 * no more.
 */
const FILES: Readonly<Record<string, string>> = import.meta.glob(["../../../../art-runs/yard-beast/final/gloss/*.{png,webp}", "!../../../../art-runs/yard-beast/final/gloss/{card,char.beast_counting,char.villain,char.trader}.*"], { eager: true, query: "?url", import: "default" });

const FINALS: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(FILES)
    .map(([path, url]) => [path.split("/").at(-1)!, url] as const)
    .sort(([a], [b]) => (a.endsWith(".webp") === b.endsWith(".webp") ? a.localeCompare(b) : a.endsWith(".webp") ? 1 : -1))
    .map(([file, url]) => [file.replace(/\.(png|webp)$/, ""), url] as const),
);

/** The story's pages painted whole (whole.ts). */
const WHOLES = wholesIn(FINALS);

/** The finals this client draws, by their names in the art run. */
export const FINAL_NAMES: readonly string[] = Object.keys(FINALS).sort();

/** The address of each of them, in the names' order. */
export const FINAL_URLS: readonly string[] = FINAL_NAMES.map((x) => FINALS[x]!);

/**
 * The art run's manifest of the kept style (`final/gloss/manifest.json`, written by `pnpm art:finals`): each figure's
 * height as the style stood it, in the background's height.
 */
const MANIFEST = Object.values(import.meta.glob("../../../../art-runs/yard-beast/final/gloss/manifest.json", { eager: true, import: "default" }))[0] as
  | {
      readonly stage?: { readonly spritePxPerUnit?: number };
      readonly characters?: Readonly<Record<string, { readonly height?: number; readonly canvas?: readonly [number, number]; readonly anchor?: number }>>;
    }
  | undefined;

/**
 * The painted figures a story picture drawn in code stands in its room (a scene's stand-in, the lost ending), each named
 * by its file: the shell writes them into the drawing as the page shows it (packages/shell/src/art/held.ts). Held in the
 * script, they and the plates below were 858 KB of the first page (2026-12-22).
 */
const PAINTED: Readonly<Record<string, string>> = Object.fromEntries(
  // Him with his camera and his thumb up, him sulking, Ruth, and the moth and the drain's hands that crowd round
  // the shut locker (story a1-mid) and Cell Nine (a1-late): the glob names each, so no other picture is held. G2 adds
  // the Thing from the Bottom and the Site's guard, standing and caught (the Director, the
  // office security and Gus in Acts 2 and 3), and him waving (the end card, his own reading). His poses with the camera
  // in a scene of his own (`STAGED`): waving at somebody, his hand held out, hugging it.
  Object.entries(import.meta.glob("../../../../art-runs/yard-beast/final/gloss/char.{player.host,player.idle,player.defeat,player.camidle,player.camhit,player.camattack,keeper.idle,runner.idle,beast_guard.{idle,attack,defeat},fence_walker.attack,kennel_dog.attack,beast_moth.{idle,attack},beast_eyes.attack,beast_hands.idle}.webp", { eager: true, query: "?url", import: "default" }) as Record<string, string>).map(
    ([path, url]) => [path.split("/").at(-1)!.replace(/\.webp$/, ""), url] as const,
  ),
);

/**
 * The style's plates a story picture of a later act stands on, named by their files (packet section 6): Act 2's filing room, Act
 * 3's yard at the gate, and his block (the end card's cell). Each is 1672 by 941 (`PLATE`), as compose/grounds.py makes
 * every plate.
 */
const PLATES: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(import.meta.glob("../../../../art-runs/yard-beast/final/gloss/bg.{offices.filing,yard.gate,block.home}.png", { eager: true, query: "?url", import: "default" }) as Record<string, string>).map(
    ([path, url]) => [path.split("/").at(-1)!.replace(/\.png$/, ""), url] as const,
  ),
);
export const PLATE = { w: 1672, h: 941 } as const;

/**
 * The story's pictures drawn over a painting or a plate the style kept (as large as each other, `PLATE`), by the key the
 * story shows each under. The opening's: the same painting with its people drawn again on it, as the fights show them.
 * Regression (2026-12-22): it told of the Doorman and The Grey Man over a picture of the Porter and the Counting Man.
 * The ending's (skin/day_one.ts): a picture for each of its moments. Each is laid in its frame so that what its page
 * names stays in it (framing.ts `PAGE_KEPT`), the opening's first page too, which has its painting as it is.
 */
const REDRAWN: Readonly<Record<string, { readonly painting: string; readonly on: DrawnOver } | undefined>> = {
  [ART.intro(1)]: { painting: "panel.intro_1", on: laid },
  [ART.intro(2)]: { painting: "panel.intro_2", on: noAfterYou },
  [ART.intro(3)]: { painting: "panel.intro_3", on: greyManLetOut },
  [ART.close(1)]: { painting: "panel.act1_close", on: greyManShutIn },
  [ART.lost]: { painting: "panel.intro_1", on: lockedIn },
  "scene/a2-close": { painting: "panel.act1_close", on: letOut },
  "scene/a2-close-book": { painting: "panel.act1_close", on: heldByTheBook },
  "scene/a3-open": { painting: "bg.yard.gate", on: everyoneLeaves },
  "scene/a3-home": { painting: "panel.intro_1", on: everyDoorShut },
  "scene/a3-end": { painting: "bg.yard.gate", on: onEveryScreen },
  "scene/a3-end-loose": { painting: "bg.yard.gate", on: onEveryScreenLoose },
  "scene/a3-end-room-open": { painting: "bg.yard.gate", on: roomLeftOpen },
  "scene/a3-end-room-shut": { painting: "bg.yard.gate", on: roomShut },
  "scene/a3-end-kept": { painting: "bg.yard.gate", on: spiderKept },
  "scene/a3-end-gate": { painting: "bg.yard.gate", on: gateShut },
  "scene/a3-end-after-you": { painting: "panel.intro_2", on: afterYou },
  "scene/a3-end-inside": { painting: "panel.intro_1", on: notGoing },
  "scene/a3-end-waiting": { painting: "panel.intro_1", on: stillWaiting },
  "scene/a3-end-page": { painting: "panel.intro_1", on: hisPage },
  "scene/a3-end-morning": { painting: "panel.intro_1", on: morning },
};

/** Him as he is painted, for those pictures: `tall` is his body's, his feet's middle at (`x`, `foot`). */
const himIn: Him = (pose, x, foot, tall, left = false) => {
  const hero = MANIFEST?.characters?.[HERO_ART]?.height ?? 0;
  return `<g data-who="player">${(hero > 0 ? painted(HERO_ART, pose, x, foot, tall / hero, left) : null) ?? ""}</g>`;
};

/** Everybody else painted, `tall` in the drawing's measure, and a painting of the story's by its name. */
const othersIn: Others = {
  as: (who, pose, x, foot, tall, left = false) => painted(who, pose, x, foot, tall / (MANIFEST?.characters?.[who]?.height ?? 1), left) ?? "",
  painting: (name) => FINALS[name] ?? "",
};

/** His cell on day one as markup in the plates' measure (`PLATE`), for the ending's last picture (back_in.tsx); null until its painting is kept. */
export const dayOneCell = (wholes: Wholes = WHOLES): string | null =>
  wholeOf(DAY_ONE, wholes, PLATE) ?? (FINALS["panel.intro_1"] === undefined ? null : dayOne(FINALS["panel.intro_1"], PLATE, himIn, othersIn));

/** The art run's id of a fallen person's figure, by role: `char.fallen_<role>.<pose>` (art/tables.ts `cast`). */
const FALLEN_PREFIX = "fallen/";
const fallenRoleOf = (key: string): FallenRole | null => {
  const role = key.startsWith(FALLEN_PREFIX) ? key.slice(FALLEN_PREFIX.length) : null;
  return role === "dclass" || role === "scientist" || role === "soldier" ? role : null;
};

/**
 * The final id a figure key draws: `hero` is the Beast's; `enemy/<id>` is a thing's art id, or its content id's;
 * `fallen/<role>` a fallen person's, once the redo paints one.
 */
function finalOf(key: string): string | null {
  if (key === "hero") return HERO_ART;
  const role = fallenRoleOf(key);
  if (role !== null) return `fallen_${role}`;
  if (!key.startsWith("enemy/")) return null;
  const id = unstanced(key)[0].slice("enemy/".length);
  const own = id.startsWith("beast_") ? (THING_ART as Readonly<Record<string, string>>)[id.slice("beast_".length)] : undefined;
  return own ?? id;
}

const figureUrl = (key: string, pose: string): string | null => {
  const id = finalOf(key);
  return id === null ? null : (FINALS[`char.${id}.${pose}`] ?? null);
};

/** The poses a fight plays, in the order the stage table lists them: idle first. */
const FIGHT_POSES = ["idle", "attack", "contact", "hit", "defeat"] as const;

/** A figure with no picture stands in for these, one drawing leaning as each would. */
const STAND_IN_POSES = ["idle", "attack", "hit", "defeat"] as const;

/**
 * A figure's poses: the fight poses painted for it, idle first, or the four a stand-in leans through. A figure with a
 * picture lists only the poses it has, so a pose it lacks draws its idle leaning as the pose would (the shell's rule)
 * and never swaps a painted figure for a drawing in code: an office guard with no caged picture yet stays in his hit.
 */
function posesOf(key: string): readonly string[] {
  const painted = FIGHT_POSES.filter((p) => figureUrl(key, p) !== null);
  if (painted.length > 0 && painted[0] === "idle") return painted;
  // A fallen person lies as they fell: one pose, never leaned through a fight's.
  return fallenRoleOf(key) !== null ? FALLEN_POSES : STAND_IN_POSES;
}

/**
 * A fallen person's one drawing, lying on the floor, under both names the stage reads: the stage stands a figure down in
 * its defeat pose (kind `down`, fallen.tsx), and one with none it crumples, leaning its idle.
 */
const FALLEN_POSES = ["idle", "defeat"] as const;

/**
 * How tall a figure stands beside the Beast, as the style stood it (the manifest's heights over his), so a moth is not a
 * Counting Man's size; for a figure with no picture, the size its stand-in is drawn at.
 */
export function figureScale(key: string): number {
  // Act 3's things the style painted before the pool named them stand at the art tables' heights, as the acts' other
  // things do (`STYLE_ART`, `FIGURE_LOOK`). Regression (the cast-3d looker, 2026-12-20): at their paintings' heights,
  // a tenth under the tables', the Thing from the Bottom, the biggest and oldest thing, stood under the moths beside it.
  const table = STYLE_HEIGHT[key];
  if (table !== undefined) return table;
  const id = finalOf(key);
  const heights = MANIFEST?.characters ?? {};
  const own = id === null ? undefined : heights[id]?.height;
  const hero = heights[HERO_ART]?.height;
  if (own !== undefined && hero !== undefined && hero > 0) return Math.round((own / hero) * 1000) / 1000;
  return lookOf(key).scale;
}

/**
 * How far a figure's drawing reaches to either side of its feet, at most, for each unit of its height (the fixer,
 * 2026-12-11: three moths stood at their style height whatever their width, so at 1024 by 768 their wings covered each
 * other and the last ran off the window). The stage scales a figure by its idle's height (the shell's stage/actors.ts
 * `scaleOf`), and a picture's canvas holds every pose at the idle's scale, so the canvas's width either side of the
 * anchor, over the idle's height in the canvas, bounds how far the idle reaches. A stand-in reaches across its box.
 */
/**
 * Whether a figure's reach is its drawing's own (a stand-in drawn in code, its box tight round it), and not a painted
 * canvas's, which holds every pose and so overstates the idle's.
 */
export const reachDrawn = (key: string): boolean => figureUrl(key, "idle") === null;

/** How far off the floor a thing that hops is in the air, in its own heights (skin/reach.ts `CAST_AIR`); 0 for one that does not. */
export const figureAir = (key: string): number => CAST_AIR[key] ?? 0;

/** How far right of its place in the row it is drawn at the most (skin/reach.ts `CAST_RIGHT`); as far as it reaches, where nobody has measured it. */
export const figureRight = (key: string): number => CAST_RIGHT[key] ?? figureReach(key);
/** How far right of the middle of all it is drawn with its feet are (skin/reach.ts `CAST_FEET`). */
export const figureFeet = (key: string): number => CAST_FEET[key] ?? 0;

export function figureReach(key: string): number {
  // Act 3's things the style painted before the pool named them stand in the 3D cast as figures of their own, so they are
  // as wide as those figures stand, as the acts' other things are (`STYLE_ART`). Regression (the cast-3d looker,
  // 2026-12-20): measured by their painted canvases, which hold every pose, the Fence Walkers asked for room as wide as
  // a stride and stood at 0.59 of the Beast, shorter than the kennel dog beside them.
  if ((key === SMUDGE || STYLE_HEIGHT[key] !== undefined) && CAST_REACH[key] !== undefined) return CAST_REACH[key];
  const id = finalOf(key);
  const c = id === null ? undefined : MANIFEST?.characters?.[id];
  const perUnit = MANIFEST?.stage?.spritePxPerUnit;
  if (id !== null && figureUrl(key, "idle") !== null && c?.canvas !== undefined && c.anchor !== undefined && c.height !== undefined && perUnit !== undefined && c.height > 0) {
    const idleH = c.height * perUnit;
    return Math.max(c.anchor, c.canvas[0] - c.anchor) / idleH;
  }
  // An act's thing stands in the 3D cast as its own figure, as wide as that figure stands (beast cast-3d, 2026-12-20): a
  // car-wide moth measured as the 2D heap's narrow box stood over both its neighbours.
  const family = lookOf(key).family;
  if ((family === "terminal" || (family === "heap" && fallenRoleOf(key) === null)) && CAST_REACH[key] !== undefined) return CAST_REACH[key];
  const [, , w, h] = drawingOf(key).box.split(" ").map(Number);
  return w! / 2 / h!;
}

/** A seeded stream in [0, 1) (mulberry32): a drawing is the same for its key every time. */
function stream(seed: string): () => number {
  let a = hashId(seed);
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---- figures with no final: organic silhouettes in the packet's inks (packet sections 5, 7 and 9) ------------------------

type Family = "beast" | "doorman" | "chair" | "rats" | "monitor" | "hands" | "eyes" | "guard" | "moth" | "heap" | "fallen" | "smudge" | "director" | "terminal" | "doorway";
type Drawing = { readonly box: string; readonly body: string };
type FigureLook = { readonly family: Family; readonly scale: number; readonly main: string; readonly second: string; readonly accent: string };

const KEYW = 3;

/** The Beast: a mop of plum fur with no neck, two small eyes and a grin of square teeth, his teal suit too small. Faces right. */
function beast(): Drawing {
  const legs = inked("M38 168C38 182 36 192 34 198L52 198C52 190 52 180 54 168Z", PALETTE.teal) + inked("M66 168C68 180 68 190 68 198L86 198C84 192 82 182 82 168Z", PALETTE.teal);
  const suit = inked("M28 104C24 128 26 152 34 172C52 178 70 178 88 172C96 152 98 128 94 104Z", PALETTE.teal);
  const patch = flat(box(48, 122, 20, 14), PALETTE.pink);
  const arm = inked("M92 108C108 118 116 140 116 162C116 170 106 172 104 164C102 146 98 130 88 120Z", PALETTE.plum);
  const armL = inked("M30 108C16 118 8 140 8 160C8 168 18 170 20 162C22 146 26 130 34 120Z", PALETTE.plum);
  const mop = inked("M60 20C84 18 104 34 104 60C112 70 108 86 100 92C104 104 92 112 82 108C74 116 50 116 42 108C30 112 18 104 22 92C12 86 10 70 18 60C16 34 36 20 60 20Z", PALETTE.plum);
  const tips = stroke("M36 40C44 34 52 32 60 32M66 30C76 32 84 36 92 44", PALETTE.plumLight, 3);
  const grin = inked("M38 82C46 92 76 92 86 82C84 96 72 102 62 102C50 102 40 96 38 82Z", PALETTE.paper, 2.4) + stroke("M48 86v12M56 88v13M64 88v13M72 87v12", PALETTE.ink, 1.6);
  const eyes = eye(48, 62, 5, PALETTE.hedge, 1) + eye(74, 62, 5, PALETTE.hedge, 1);
  const stick = inked("M98 36L110 30L113 36L101 42Z", PALETTE.pink, 2);
  return { box: "0 0 124 200", body: legs + suit + patch + armL + arm + mop + tips + grin + eyes + stick };
}

/** An office chair that walks the block: a five-star base on castors, a fat seat, a tall back with two eyes in it. Faces left. */
function chair(l: FigureLook): Drawing {
  const castors = [20, 58, 96].map((x) => inked(ellipse(x, 142, 6, 6), l.second, 2.4)).join("");
  const base = inked("M18 134C38 124 52 122 60 120C68 122 82 124 102 134L98 139C80 131 68 128 60 128C52 128 40 131 22 139Z", l.second, 2.6);
  const lift = inked("M55 96C55 108 56 116 56 122L64 122C64 116 65 108 65 96Z", PALETTE.steel, 2.4);
  const back = inked("M80 86C76 60 78 32 88 16C94 8 108 8 112 20C118 42 114 70 104 92Z", l.main);
  const seat = inked("M14 92C14 82 28 78 58 78C88 78 104 82 104 92C104 100 90 104 58 104C26 104 14 100 14 92Z", l.main);
  const shade = flat("M20 96C34 100 82 100 98 95C96 101 84 103 58 103C34 103 22 101 20 96Z", l.second);
  const arm = inked("M26 80C26 68 36 64 48 66L48 72C38 71 32 74 32 82Z", PALETTE.steelDark, 2.4);
  const eyes = eye(90, 34, 5, l.accent, -1, true) + eye(104, 36, 4.4, l.accent, -1, true);
  return { box: "0 0 120 150", body: castors + base + lift + back + seat + shade + arm + eyes };
}

/** A rat, nose at (0, 0), facing left, in a 76 by 24 frame. */
function rat(l: FigureLook, x: number, y: number, s: number): string {
  const tail = stroke("M50 6C62 10 68 -2 76 4", PALETTE.lilacDark, 2.4);
  const body = inked("M0 0C6 -8 18 -12 30 -12C44 -12 52 -4 52 4C52 10 46 12 38 12L12 12C6 12 2 6 0 0Z", l.main, 2.4);
  const belly = flat("M10 8C18 11 34 11 44 9C42 11 38 12 34 12L14 12C12 12 11 10 10 8Z", l.second);
  const ear = inked(ellipse(17, -10, 4.4, 4.4), PALETTE.lilac, 2);
  const nose = flat(ellipse(0.5, 0, 1.8, 1.8), PALETTE.lilacDark);
  const eye_ = flat(ellipse(9, -3, 1.6, 1.6), PALETTE.ink);
  return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(s)})">${tail + body + belly + ear + nose + eye_}</g>`;
}

/**
 * A swarm of rats that move as one: a heap of them, every nose toward the left. The box holds the heap tight, and the
 * lowest rat stands in its middle, so the stage's feet (the shell measures them from the lowest alpha) are the heap's
 * middle and its reach either side is the box's half. Regression (the first-timer and the looker-screen, T7 r7,
 * 2026-12-12): the lowest rat stood right of the middle in a loose box, so the heap stood 1.8 of its height left of its
 * feet and its tooltip, its drop zone and its held door, centred on the feet, took two thirds of it.
 */
function rats(l: FigureLook): Drawing {
  const body = [...RATS.back, ...RATS.front].map(([x, y, s]) => rat(l, x, y, s)).join("");
  return { box: RATS.box, body };
}

/** The rats' heap: each rat's nose (x, y) and scale, the back row drawn first, the lowest last; its box tight round it. */
export const RATS = {
  back: [[20, 66, 0.95], [70, 62, 1], [108, 68, 0.88]],
  front: [[2, 96, 1], [99, 96, 1], [60, 104, 1.1]],
  box: "0 46 177 73",
} as const;

/** A rat's frame (`rat`): its length to the tail's tip, its body's foot below its nose, and its foot's middle. */
export const RAT = { long: 76, foot: 12, feetX: 25 } as const;

/** The Hall Monitor: something tall and pale in a guard's cap and a hall monitor's sash, one long arm out for a door. Faces left. */
function monitor(l: FigureLook): Drawing {
  const feet = inked(ellipse(38, 214, 10, 4), PALETTE.steelDark, 2.4) + inked(ellipse(62, 214, 10, 4), PALETTE.steelDark, 2.4);
  const coat = inked("M34 70C30 100 28 150 24 212L76 212C72 150 70 100 66 70C62 60 38 60 34 70Z", l.main);
  const fold = flat("M50 96C52 140 54 180 56 210L66 210C64 170 60 130 56 96Z", l.second);
  const sash = inked("M38 72L48 70L70 150L62 154Z", l.accent, 2.4);
  const armOut = inked("M36 76C20 92 10 112 6 132L13 134C18 116 28 98 42 86Z", l.main) + inked(ellipse(9, 137, 5, 6), l.main, 2.4);
  const armDown = inked("M64 76C70 100 72 128 70 150L63 150C63 128 61 102 57 84Z", l.main);
  const head = inked(ellipse(50, 48, 12, 15), l.main) + flat(ellipse(44, 50, 1.8, 2.2), PALETTE.ink) + flat(ellipse(53, 50, 1.8, 2.2), PALETTE.ink);
  const cap = inked("M36 40C37 26 63 26 64 40Z", PALETTE.door) + inked("M30 41C40 45 58 45 68 41L69 45C58 49 40 49 29 45Z", PALETTE.doorDark, 2.4) + flat(ellipse(50, 33, 3, 2.4), PALETTE.steel);
  return { box: "0 0 100 220", body: feet + coat + fold + armDown + sash + armOut + head + cap };
}

/** Grey hands coming up through a drain: a grate on the floor and three long arms out of it, reaching left. */
function hands(l: FigureLook): Drawing {
  const grate = inked(ellipse(76, 122, 58, 10), PALETTE.steelDark, 2.6) + [52, 66, 80, 94].map((x) => stroke(`M${x} 116L${x + 4} 128`, PALETTE.ink, 2)).join("");
  const arm = (d: string): string => stroke(d, PALETTE.ink, 15) + stroke(d, l.main, 10);
  const hand = (x: number, y: number, s: number): string =>
    inked(`M${n(x)} ${n(y)}c${n(-8 * s)} ${n(-4 * s)} ${n(-14 * s)} ${n(-14 * s)} ${n(-10 * s)} ${n(-22 * s)}c${n(6 * s)} ${n(-4 * s)} ${n(14 * s)} ${n(-2 * s)} ${n(18 * s)} ${n(6 * s)}c${n(4 * s)} ${n(8 * s)} ${n(2 * s)} ${n(14 * s)} ${n(-8 * s)} ${n(16 * s)}Z`, l.main, 2.4) +
    [[-14, -26, -20, -36], [-8, -28, -10, -42], [-2, -26, 2, -40], [4, -20, 12, -30]].map(([x1, y1, x2, y2]) => stroke(`M${n(x + x1! * s * 0.5)} ${n(y + y1! * s * 0.5)}L${n(x + x2! * s * 0.6)} ${n(y + y2! * s * 0.6)}`, PALETTE.ink, 7 * s) + stroke(`M${n(x + x1! * s * 0.5)} ${n(y + y1! * s * 0.5)}L${n(x + x2! * s * 0.6)} ${n(y + y2! * s * 0.6)}`, l.main, 4 * s)).join("");
  const arms = arm("M56 120C50 96 40 74 30 52") + arm("M80 120C80 90 74 60 64 30") + arm("M100 120C104 98 100 80 92 64");
  return { box: "0 0 150 134", body: arms + hand(30, 52, 1) + hand(64, 30, 1.1) + hand(92, 64, 0.9) + grate };
}

/** The thing with a thousand eyes: a pale heap with eyes all over it, each iris its one strong cold colour, the pupils shrunk. Faces left. */
function eyes(l: FigureLook): Drawing {
  const mass = inked("M14 168C8 120 20 62 50 32C70 12 98 12 114 32C142 64 148 120 140 168Z", l.main);
  const shade = flat("M24 166C24 140 30 120 40 104C46 130 60 150 80 166Z", l.second) + flat("M96 120C112 128 128 140 134 166L110 166C112 150 106 134 96 120Z", l.second);
  const at = [[52, 46, 8], [80, 36, 7], [104, 54, 9], [36, 78, 7], [64, 70, 10], [94, 86, 8], [120, 92, 6], [28, 112, 6], [50, 104, 8], [76, 112, 7], [104, 122, 9], [40, 142, 7], [66, 140, 6], [124, 140, 6]] as const;
  const lids = at.map(([x, y, r]) => eye(x, y, r, l.accent, -1, true)).join("");
  return { box: "0 0 154 172", body: mass + shade + lids };
}

/** A night guard in his round helmet, his catch net up across him. Faces left. */
function guard(l: FigureLook): Drawing {
  const legs = inked("M36 150C36 170 34 186 32 198L48 198C48 186 50 170 52 150Z", l.main) + inked("M56 150C58 170 58 186 60 198L76 198C74 186 72 170 70 150Z", l.main);
  const body = inked("M30 82C26 104 26 130 30 154C48 158 64 158 78 154C82 130 82 104 76 82C70 74 38 74 30 82Z", l.main);
  const belt = flat("M28 132C48 136 64 136 80 132L80 138C64 142 48 142 28 138Z", PALETTE.steel);
  const pole = stroke("M84 196L22 20", PALETTE.ink, 6) + stroke("M84 196L22 20", PALETTE.steel, 3.4);
  const net = inked(ellipse(22, 18, 16, 12), l.accent, 2.4) + stroke("M10 12L34 24M12 24L32 10M22 6V30", PALETTE.ink, 1.4);
  const arm = inked("M34 88C22 100 18 116 22 128L30 126C28 114 32 102 40 96Z", l.main);
  const head = inked(ellipse(53, 58, 12, 14), PALETTE.creamLight) + flat(ellipse(46, 58, 1.8, 2), PALETTE.ink);
  const helmet = inked("M39 54C38 38 68 36 68 54Z", l.main) + inked("M36 55H70V59H36Z", l.second, 2);
  return { box: "0 0 100 200", body: legs + body + belt + pole + net + arm + head + helmet };
}

/** A hall moth as big as a dog: lemon wings with slate eye-spots, a cream body, fern antennae. Faces left. */
function moth(l: FigureLook): Drawing {
  const wings = inked("M70 64C54 20 18 10 8 30C2 46 22 64 52 70Z", l.main) + inked("M80 62C96 18 132 10 142 30C148 46 128 64 98 70Z", l.main);
  const spots = inked(ellipse(34, 38, 9, 8), l.second, 2.4) + inked(ellipse(116, 38, 9, 8), l.second, 2.4);
  const hind = inked("M64 72C44 82 34 104 48 114C60 118 70 100 72 80Z", l.main) + inked("M86 72C106 82 116 104 102 114C90 118 80 100 78 80Z", l.main);
  const body = inked("M75 46C88 46 92 70 88 92C86 106 64 106 62 92C58 70 62 46 75 46Z", l.accent);
  const head = inked(ellipse(75, 42, 10, 9), l.accent) + eye(69, 42, 4, l.second, -1, true) + eye(81, 42, 4, l.second, -1, true);
  const antennae = stroke("M70 34C62 22 56 16 46 14M80 34C88 22 94 16 104 14", l.second, 2.6);
  const legs = stroke("M68 98L58 118M76 100V122M84 98L94 118", l.second, 2.6);
  return { box: "0 0 150 126", body: antennae + wings + hind + spots + legs + body + head };
}

/**
 * A fallen person of the Site (LN203 to LN208), lying on the floor on their back, head to the right, one arm flung out:
 * a D-class in a faded jumpsuit with a number on the chest, a scientist in a white coat with a clipboard dropped by the
 * hand, a soldier in the guards' slate blue with a helmet rolled off. Out cold in the comic way, two crosses for eyes;
 * nothing of a wound or of blood (packet "Caged, not killed": nothing shows a death). The box is tight round the body,
 * so its reach either side of its feet is its length over its height (`figureReach`); the stage takes the middle of its
 * lowest part for its feet, so the lowest thing, the clipboard, lies by the middle of it.
 */
function fallen(l: FigureLook, role: FallenRole): Drawing {
  const legs = inked("M92 36C112 34 136 34 160 36L160 46C136 48 112 48 92 46Z", l.second) + inked("M92 44C114 44 138 46 158 50L156 58C136 56 112 54 92 54Z", l.second);
  const shoes = inked(ellipse(166, 39, 8, 6), PALETTE.ink, 2) + inked(ellipse(164, 54, 8, 6), PALETTE.ink, 2);
  const torso = inked("M38 30C56 26 78 26 96 30L98 56C78 60 56 60 38 56Z", l.main);
  const coatTail = role === "scientist" ? inked("M90 30L112 33L112 55L90 58Z", l.main) : "";
  const armOut = inked("M50 32C46 20 40 10 30 4L36 0C48 6 56 18 60 30Z", l.main) + inked(ellipse(30, 4, 5, 4), PALETTE.creamLight, 2);
  const armDown = inked("M54 54C66 60 80 62 92 60L92 66C78 68 64 66 52 60Z", l.main) + inked(ellipse(96, 63, 5, 4), PALETTE.creamLight, 2);
  const head = inked(ellipse(24, 42, 14, 13), PALETTE.creamLight);
  const out = stroke("M14 36l6 6M20 36l-6 6M22 44l6 6M28 44l-6 6", PALETTE.ink, 1.8);
  const mark =
    role === "dclass"
      ? flat(box(60, 38, 16, 10), PALETTE.paper) + stroke("M64 40v6M68 40h4v3h-4v3h4", PALETTE.ink, 1.4)
      : role === "scientist"
        ? inked(poly([[80, 62], [102, 58], [106, 70], [84, 74]]), PALETTE.cream, 2) + stroke("M86 64l14-3M87 68l14-3", PALETTE.steelDark, 1.4)
        : inked("M2 58C2 46 18 44 26 50C28 56 26 62 22 64H2Z", l.accent, 2.4);
  const hair = role === "soldier" ? "" : inked("M12 34C14 26 30 24 36 34C30 30 18 30 12 34Z", role === "scientist" ? PALETTE.steelDark : PALETTE.plum, 1.6);
  // Drawn from its head at 0, then turned about; the number on a chest reads the right way round.
  const turned = (inner: string) => `<g transform="translate(182 0) scale(-1 1)">${inner}</g>`;
  const number = role === "dclass" ? `<g transform="translate(46 0)">${mark}</g>` : "";
  return { box: "0 -2 182 78", body: turned(legs + shoes + coatTail + torso + armDown + armOut + (role === "dclass" ? "" : mark) + head + hair + out) + number };
}

/** Each fallen role's inks: its coat or jumpsuit, its trousers, and the one thing by it (packet "Character colours"). */
const FALLEN_LOOK: Readonly<Record<FallenRole, FigureLook>> = {
  dclass: { family: "fallen", scale: 0.2, main: PALETTE.sage, second: PALETTE.sage, accent: PALETTE.paper },
  scientist: { family: "fallen", scale: 0.2, main: PALETTE.paper, second: PALETTE.door, accent: PALETTE.cream },
  soldier: { family: "fallen", scale: 0.2, main: PALETTE.door, second: PALETTE.doorDark, accent: PALETTE.steel },
};

/** Ruth at the laptop on the flat stage, her profile above the keys and the open binder on the pull-out shelf. */
function terminal(l: FigureLook): Drawing {
  const desk = inked("M6 86H131V105H23V150H10Z", PALETTE.steelDark) + inked("M5 83H126L136 96H4Z", PALETTE.steel);
  const screen = inked("M13 12L113 4L117 78L18 85Z", PALETTE.grease, 4) +
    stroke("M31 28L39 33L32 39M47 37L96 33M32 52L83 48M32 64L63 62", PALETTE.pool, 5);
  const book = inked("M13 86L36 83L42 86L63 84L70 99L44 101L40 98L18 101Z", l.accent, 2) + stroke("M36 86L40 97", PALETTE.steelDark, 3);
  const seat = stroke("M138 126H177M158 128V151M141 151H175", PALETTE.steel, 8);
  const legs = stroke("M158 115H119Q106 115 104 129L100 146H86", PALETTE.grease, 17);
  const coat = inked("M136 70Q123 82 130 112Q147 123 171 116L165 81Q162 69 136 70Z", l.main);
  const badge = stroke("M141 76L125 103", PALETTE.teal, 3) + flat(box(118, 100, 11, 13), l.accent);
  const arm = stroke("M153 84L126 92L90 81", l.main, 15) + stroke("M86 81L74 80", l.accent, 10);
  const face = inked("M119 26Q105 34 110 46L104 54L110 57Q114 76 138 75L158 55L156 22Z", l.accent, 2);
  const hair = inked("M104 34C98 1 180 -4 171 53Q187 54 193 93Q171 84 163 59L150 71Q140 49 117 32L122 61L111 31Z", l.second);
  const eye = flat(ellipse(118, 51, 3, 5), PALETTE.ink) + stroke("M113 46L122 45M114 63L120 64", PALETTE.ink, 2);
  return { box: "0 0 198 158", body: desk + screen + book + seat + legs + coat + badge + arm + face + hair + eye };
}

/** The side door (side-door.ts), its floor line at the box's foot: a frame with a half door in it, or swung back against the wall. */
function doorway(l: FigureLook, open: boolean): Drawing {
  const frame = inked("M2 0H98V120H89V10H11V120H2Z", l.main) + flat(ellipse(50, 5, 7, 2.6), l.accent);
  const [x, w] = open ? [90, 22] : [12, 76];
  const leaf = inked(box(x, 68, w, 50), l.second) + inked(box(x, 64, w, 6), PALETTE.steel, 2) + (open ? "" : flat(box(19, 88, 5, 13), l.main));
  return { box: "-14 0 128 120", body: frame + leaf };
}

/** The door of SCP-3125's room: shut, one steel leaf; open, all light. */
function roomDoor(l: FigureLook, open: boolean): Drawing {
  const housing = inked("M4 0H96V120H4Z", l.second) + flat(ellipse(50, 7, 9, 2.6), open ? l.accent : l.main);
  const way = open ? flat(box(16, 15, 68, 105), l.accent) + inked(box(84, 15, 20, 105), l.main) : inked(box(16, 15, 68, 105), l.main) + flat(box(22, 66, 6, 14), l.second);
  return { box: "0 0 108 120", body: housing + way };
}

/** A heap in the air (`CAST_AIR`): smaller in the same box, off the floor, with its shadow under it. */
function hopped(d: Drawing): Drawing {
  const [x, y, w, h] = d.box.split(" ").map(Number) as [number, number, number, number];
  return { box: d.box, body: `<g opacity="0.45">${flat(ellipse(x + w / 2, y + h * 0.95, w * 0.3, h * 0.04), PALETTE.ink)}</g><g transform="translate(${n(x + w * 0.14)} ${n(y)}) scale(0.72)">${d.body}</g>` };
}

/** Anything else: a soft heap with two eyes, its ink by its key. Faces left. */
function heap(l: FigureLook): Drawing {
  const mass = inked("M10 120C6 80 24 40 60 34C96 28 120 60 120 96C120 108 118 116 116 120Z", l.main);
  const shade = flat("M18 118C22 96 34 80 48 72C46 92 52 108 64 118Z", l.second);
  return { box: "0 0 130 124", body: mass + shade + eye(42, 64, 7, l.accent, -1, true) + eye(64, 60, 6, l.accent, -1, true) };
}

/** SCP-3125's five arms, clockwise from the top, no two alike: how long each is, how far it bends over at its end, and how far off its fifth it starts. */
const ARMS: readonly (readonly [long: number, bend: number, off: number])[] = [[1, 1, -0.14], [0.97, 1.15, 0.1], [0.86, 0.8, -0.06], [0.93, 1.2, 0.12], [0.9, 0.95, -0.1]];

/** One arm as an outline, thick at its middle and thin at its end; `grown` as `smudge` has it. */
function arm(k: number, grown: number): string {
  const [long, bend, off] = ARMS[k]!;
  const by = (from: number, to: number): number => from + (to - from) * grown;
  const steps = 14;
  const at = (t: number): readonly [number, number] => {
    const out = (12 + 76 * Math.sin(t * 2.05)) * long * by(0.62, 1.04), on = (k / 5) * 2 * Math.PI + off + bend * by(0.3, 1.02) * t ** 2.4;
    return [100 + Math.sin(on) * out, 100 - Math.cos(on) * out];
  };
  const sides: [number, number][][] = [[], []];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps, [x, y] = at(t), [ax, ay] = at(Math.max(0, t - 0.04)), [bx, by_] = at(Math.min(1, t + 0.04));
    const far = Math.hypot(bx - ax, by_ - ay) || 1, wide = by(17, 12.5) * (1 - t) ** 0.7 + by(9, 1.6);
    sides[0]!.push([x - ((by_ - ay) / far) * wide, y + ((bx - ax) / far) * wide]);
    sides[1]!.push([x + ((by_ - ay) / far) * wide, y - ((bx - ax) / far) * wide]);
  }
  // Round through the middle of every two points, so that no corner is left on it.
  const all = [...sides[0]!, ...sides[1]!.reverse()];
  const between = all.map(([x, y], i): string => { const [ax, ay] = all[(i + 1) % all.length]!; return `${n((x + ax) / 2)} ${n((y + ay) / 2)}`; });
  return `M${between.at(-1)}${all.map(([x, y], i) => `Q${n(x)} ${n(y)} ${between[i]}`).join("")}Z`;
}

/**
 * SCP-3125 as his camera has it: a soft pale mark on the glass with no ink line, `grown` from 0, where it could be a
 * thumb's but for five ends that show in it (2026-12-23: with none it was taken for a fault of the picture), to 1, where the glass shows what stands up at the gate (skin/scp_3125.ts): five arms bent over at their ends,
 * about nothing. Nobody ever says it (the coordinator, 2026-12-23, ADDENDUM-289: "a little larger each time, and the
 * last boss is that shape standing up"). `id` keeps two of one picture apart.
 */
function smudge(id = "smudge", grown = 1): Drawing {
  const out = 0.3 + 0.7 * grown, by = (from: number, to: number): number => from + (to - from) * out;
  const arms = `<path d="${ARMS.map((_, k) => arm(k, out)).join("")}" fill="${PALETTE.creamLight}"/>`;
  const middle = `<circle cx="100" cy="100" r="${n(by(30, 24))}" fill="none" stroke="${PALETTE.creamLight}" stroke-width="${n(by(60, 20))}"/>`;
  // While it is small a thumb's ridges lie in it.
  const ridges = [12, 23, 34].map((r, i) => `<ellipse cx="100" cy="${n(98 + i * 3)}" rx="${r}" ry="${n(r * 1.35)}" fill="none" stroke="${PALETTE.paper}" stroke-opacity="${n(Math.max(0, 0.8 - 2 * out))}" stroke-width="3"/>`).join("");
  return {
    box: "0 0 200 200",
    body: `<defs><filter id="${id}" filterUnits="userSpaceOnUse" x="0" y="0" width="200" height="200"><feGaussianBlur stdDeviation="${n(by(8, 2.8))}"/></filter></defs><g opacity="${n(by(0.6, 0.82))}"><g filter="url(#${id})">${middle}${arms}</g>${ridges}</g>`,
  };
}

/**
 * The Director (story 7.2; art/tables.ts `beast_boss_2`: a tall, straight-backed woman in her sixties, short neat
 * iron-grey hair, a calm, tired, unsmiling face, a long plain coat of deep slate blue buttoned to the throat over a cream
 * blouse, a heavy old steel key on a cord round her neck, nothing pink), drawn in code as the Hall Monitor is, until the
 * 3D redo paints her. Faces left, her key held out on its cord. Not the
 * night guard's picture: she stands between two of her guards, and a boss drawn as one of them reads as a third guard.
 */
function director(l: FigureLook): Drawing {
  const shoes = inked(ellipse(40, 222, 10, 4), PALETTE.night, 2.4) + inked(ellipse(60, 222, 10, 4), PALETTE.night, 2.4);
  const coat = inked("M36 74C32 110 30 160 26 218L74 218C70 160 68 110 64 74C60 66 40 66 36 74Z", l.main);
  const fold = flat("M50 100C51 150 52 190 53 216L62 216C60 180 57 140 54 100Z", l.second);
  const buttons = [88, 106, 124, 142, 160].map((y) => flat(ellipse(50, y, 1.9, 1.9), l.accent)).join("");
  const collar = inked("M42 70L50 80L58 70L56 64H44Z", PALETTE.cream, 2);
  const armDown = inked("M62 80C68 104 70 130 68 150L61 150C61 128 59 104 55 88Z", l.main);
  const armOut = inked("M38 80C26 92 16 104 10 118L17 121C23 109 32 98 44 90Z", l.main) + inked(ellipse(13, 121, 5, 5), PALETTE.creamLight, 2);
  const cord = stroke("M46 72C40 92 28 110 12 126", PALETTE.steelDark, 1.4);
  const key = inked(ellipse(11, 131, 5, 5), l.accent, 2) + inked("M9 135C9 140 9 146 9 150L13 150C13 148 16 148 16 146C16 144 13 144 13 142C13 140 13 138 13 135Z", l.accent, 1.8);
  const head = inked(ellipse(50, 50, 11, 14), PALETTE.creamLight) + flat(ellipse(45, 50, 1.6, 1.8), PALETTE.ink) + flat(ellipse(53, 50, 1.6, 1.8), PALETTE.ink) + stroke("M45 59C47 58 50 58 52 59", PALETTE.ink, 1.4);
  const hair = inked("M38 47C36 32 62 28 62 46C60 40 55 37 50 37C45 37 40 40 38 47Z", PALETTE.steelDark, 2);
  return { box: "0 0 100 228", body: shoes + coat + fold + buttons + collar + armDown + cord + armOut + key + head + hair };
}

/**
 * Each figure by its art id: its family, its size beside the Beast and its inks (packet "Character colours"; an old
 * thing is pale with one strong cold colour, LN19 and LN28; the guards slate blue with a net, section 7). A figure the
 * packet's batch paints keeps this until its final is kept.
 */
const FIGURE_LOOK: Readonly<Record<string, FigureLook>> = {
  [HERO_ART]: { family: "beast", scale: 1, main: PALETTE.plum, second: PALETTE.teal, accent: PALETTE.pink },
  [PORTER.slice("enemy/".length)]: { family: "doorman", scale: 1.09, main: PALETTE.pink, second: PALETTE.night, accent: PALETTE.lemon },
  beast_chair: { family: "chair", scale: 0.55, main: PALETTE.door, second: PALETTE.doorDark, accent: PALETTE.hedge },
  beast_rats: { family: "rats", scale: 0.42, main: PALETTE.steelDark, second: PALETTE.steel, accent: PALETTE.ink },
  beast_monitor: { family: "monitor", scale: 1.05, main: PALETTE.grey, second: PALETTE.steel, accent: PALETTE.tile },
  beast_hands: { family: "hands", scale: 0.66, main: PALETTE.steel, second: PALETTE.steelDark, accent: PALETTE.ink },
  beast_eyes: { family: "eyes", scale: 0.9, main: PALETTE.creamLight, second: PALETTE.grey, accent: PALETTE.nightLight },
  beast_guard: { family: "guard", scale: 0.66, main: PALETTE.door, second: PALETTE.doorDark, accent: PALETTE.sage },
  beast_moth: { family: "moth", scale: 0.56, main: PALETTE.lemon, second: PALETTE.door, accent: PALETTE.creamLight },
  // The Director, Act 2's boss: tall, a little under the Hall Monitor.
  [DIRECTOR.slice("enemy/".length)]: { family: "director", scale: 0.96, main: PALETTE.doorDark, second: PALETTE.door, accent: PALETTE.steel },
  // SCP-3125 at the front gate (packet: "as tall as the gatehouse, behind everything that crosses the yard").
  [SMUDGE.slice("enemy/".length)]: { family: "smudge", scale: 1.4, main: PALETTE.creamLight, second: PALETTE.cream, accent: PALETTE.paper },
  // The side door on Hard, as tall as side-door.ts stands it over whoever waits there.
  [SIDE_DOOR.slice("enemy/".length)]: { family: "doorway", scale: 1.2, main: PALETTE.steelDark, second: PALETTE.door, accent: PALETTE.pool },
  // The acts' own things (beast cast-3d, 2026-12-20), each its own figure in the 3D cast (skin/act1.ts to act3.ts): its
  // height beside the Beast the art tables' (art/tables.ts `ACTS_THINGS`), its inks its 3D figure's, a heap on the 2D stage.
  ...actThings({
    beast_third_chair: [0.7, PALETTE.green, PALETTE.hedge, PALETTE.cream],
    beast_shoes: [0.28, PALETTE.door, PALETTE.cream, PALETTE.teal],
    beast_shoes_up: [0.28, PALETTE.door, PALETTE.cream, PALETTE.teal],
    beast_tapper: [0.7, PALETTE.wall, PALETTE.wallDark, PALETTE.cream],
    beast_gold: [0.45, PALETTE.cream, PALETTE.steel, PALETTE.lemon],
    beast_twin: [0.95, PALETTE.steel, PALETTE.door, PALETTE.paper],
    beast_old_wing: [0.95, PALETTE.grey, PALETTE.sage, PALETTE.teal],
    beast_a2_security: [0.72, PALETTE.night, PALETTE.doorDark, PALETTE.steel],
    beast_a2_clerk: [0.6, PALETTE.steel, PALETTE.steelDark, PALETTE.teal],
    beast_a2_typewriter: [0.35, PALETTE.green, PALETTE.hedge, PALETTE.cream],
    beast_a2_lab_rat: [0.3, PALETTE.paper, PALETTE.lilac, PALETTE.door],
    beast_a2_specimen: [0.3, PALETTE.tileLight, PALETTE.tile, PALETTE.nightLight],
    beast_a2_masked: [0.82, PALETTE.steel, PALETTE.sage, PALETTE.pool],
    beast_a2_head: [0.8, PALETTE.grey, PALETTE.night, PALETTE.green],
    beast_a2_vents: [0.9, PALETTE.tile, PALETTE.teal, PALETTE.nightLight],
    beast_a2_white: [0.85, PALETTE.paper, PALETTE.steel, PALETTE.nightLight],
    beast_a2_quiet: [0.6, PALETTE.lilac, PALETTE.steel, PALETTE.teal],
    beast_a2_copier: [0.7, PALETTE.cream, PALETTE.door, PALETTE.pool],
    beast_a2_copy: [0.95, PALETTE.grey, PALETTE.steelDark, PALETTE.paper],
    beast_a2_choir: [1.0, PALETTE.creamLight, PALETTE.lilac, PALETTE.nightLight],
    beast_a2_captain: [0.8, PALETTE.teal, PALETTE.steel, PALETTE.cream],
    beast_a3_crawler: [0.3, PALETTE.cream, PALETTE.grey, PALETTE.steelDark],
    beast_a3_big_moth: [0.88, PALETTE.floorLight, PALETTE.teal, PALETTE.pool],
    beast_a3_storm_arm: [0.9, PALETTE.grey, PALETTE.door, PALETTE.tile],
    beast_a3_gate_guard: [0.72, PALETTE.hedge, PALETTE.door, PALETTE.steel],
    beast_a3_extra_dog: [0.6, PALETTE.floorLight, PALETTE.steel, PALETTE.pool],
    beast_a3_extra_dog_up: [0.6, PALETTE.floorLight, PALETTE.steel, PALETTE.pool],
    beast_a3_pole: [1.1, PALETTE.grey, PALETTE.steel, PALETTE.tile],
    beast_a3_van: [0.7, PALETTE.creamLight, PALETTE.door, PALETTE.pool],
    beast_a3_tall: [1.2, PALETTE.grey, PALETTE.floor, PALETTE.nightLight],
    beast_a3_fog: [0.7, PALETTE.paper, PALETTE.grey, PALETTE.floorLight],
    // The figure pass (2026-12-21): the bosses, the famous SCPs and SCP-3125's things, which stood at one size (0.7) before.
    beast_grey: [1.0, PALETTE.grey, PALETTE.steelDark, PALETTE.paper],
    beast_scp_173: [0.72, PALETTE.wall, PALETTE.wallDark, PALETTE.green],
    beast_scp_096: [0.92, PALETTE.paper, PALETTE.steel, PALETTE.ink],
    beast_scp_1048: [0.5, PALETTE.cream, PALETTE.wallDark, PALETTE.ink],
    beast_bear: [0.34, PALETTE.cream, PALETTE.wall, PALETTE.ink],
    beast_scp_939: [0.62, PALETTE.ink, PALETTE.night, PALETTE.creamLight],
    // At a man and a half's height, as it stands right behind him; from how far it comes is from-far.ts's.
    beast_a2_scp_1471: [1.2, PALETTE.ink, PALETTE.night, PALETTE.creamLight],
    // The first of them: each it lays half of itself into stands smaller (table.tsx `HALVED`).
    beast_a2_scp_3199: [1.1, PALETTE.ink, PALETTE.night, PALETTE.creamLight],
    beast_a2_scp_914: [1.14, PALETTE.lemon, PALETTE.steelDark, PALETTE.paper],
    beast_a2_scp_049: [0.94, PALETTE.night, PALETTE.ink, PALETTE.creamLight],
    beast_a2_patient: [0.72, PALETTE.steel, PALETTE.grey, PALETTE.paper],
    beast_a2_scp_106: [0.76, PALETTE.ink, PALETTE.night, PALETTE.steel],
    beast_a3_scp_079: [0.91, PALETTE.creamLight, PALETTE.steelDark, PALETTE.pool],
    beast_a3_scp_035: [0.95, PALETTE.paper, PALETTE.steel, PALETTE.ink],
    beast_a3_scp_682: [1.25, PALETTE.hedge, PALETTE.steelDark, PALETTE.cream],
    beast_a3_gate_two: [1.34, PALETTE.plum, PALETTE.ink, PALETTE.lemon],
    beast_a3_spider: [0.9, PALETTE.creamLight, PALETTE.lilac, PALETTE.paper],
    beast_a3_door: [0.9, PALETTE.door, PALETTE.steelDark, PALETTE.paper],
    beast_a3_terminal: [0.72, PALETTE.slate, PALETTE.night, PALETTE.cream],
    beast_a3_portal: [1.0, PALETTE.creamLight, PALETTE.grey, PALETTE.lilac],
  }),
};

/** The acts' things' looks, each `[height beside the Beast, main ink, second, accent]`, drawn as heaps on the 2D stage except for Ruth at the terminal. */
function actThings(rows: Readonly<Record<string, readonly [number, string, string, string]>>): Readonly<Record<string, FigureLook>> {
  return Object.fromEntries(Object.entries(rows).map(([id, [scale, main, second, accent]]) => [id, { family: id === "beast_a3_terminal" ? "terminal" : "heap", scale, main, second, accent }] as const));
}

/** A figure's look by its key: a fallen person's by role, its art id's own, else a heap of its key's hash. */
function lookOf(key: string): FigureLook {
  const role = fallenRoleOf(key);
  if (role !== null) return FALLEN_LOOK[role];
  const id = finalOf(key) ?? key;
  const own = FIGURE_LOOK[id];
  if (own !== undefined) return own;
  const inks = [PALETTE.lilac, PALETTE.tile, PALETTE.wall, PALETTE.door, PALETTE.steel] as const;
  const h = hashId(id);
  return { family: "heap", scale: 0.7, main: inks[h % inks.length]!, second: PALETTE.steelDark, accent: PALETTE.nightLight };
}

/** The family a figure's stand-in is drawn from, for the tests. */
export const standInFamily = (key: string): Family => lookOf(key).family;

/** The drawing that stands in for a figure with no final: the same for its key every time, in every pose. */
function silhouette(key: string): Drawn {
  const d = drawingOf(key);
  return (size) => svg(size, d.body, d.box);
}

const drawings = new Map<string, Drawing>();
/** The stand-in's drawing for a figure key, drawn once: a page asks how wide a fallen person lies at every place he could lie (2026-12-23). */
function drawingOf(key: string): Drawing {
  let d = drawings.get(key);
  if (d === undefined) drawings.set(key, (d = drawingFor(key)));
  return d;
}

/** A figure key's drawing, by its family. */
function drawingFor(key: string): Drawing {
  const l = lookOf(key);
  const role = fallenRoleOf(key);
  if (role !== null) return fallen(l, role);
  if (l.family === "terminal") return terminal(l);
  if (key.startsWith(ROOM_DOOR_ART)) return roomDoor(l, key === ROOM_DOOR_ART);
  if (l.family === "doorway") return doorway(l, key !== SIDE_DOOR);
  if (l.family === "doorman") return DOORMAN_DRAWN;
  return l.family === "beast" ? beast() : l.family === "chair" ? chair(l) : l.family === "rats" ? rats(l) : l.family === "monitor" ? monitor(l) : l.family === "hands" ? hands(l) : l.family === "eyes" ? eyes(l) : l.family === "guard" ? guard(l) : l.family === "moth" ? moth(l) : l.family === "smudge" ? smudge() : l.family === "director" ? director(l) : key.endsWith("_up") && figureAir(key.slice(0, -3)) > 0 ? hopped(heap(l)) : heap(l);
}

/**
 * A figure's stand-in drawn inside a story picture drawn in code: its drawing's box `tall` high, the box's middle at
 * `x` and its foot at `foot`, turned toward screen-left when `left` (every stand-in but his faces left as drawn).
 */
function drawnFigure(key: string, x: number, foot: number, tall: number, left: boolean): string {
  const d = drawingOf(key);
  const [bx, by, bw, bh] = d.box.split(" ").map(Number) as [number, number, number, number];
  const k = tall / bh;
  const facesLeft = lookOf(key).family !== "beast";
  const flip = left !== facesLeft;
  const body = `<g transform="translate(${n(-(bx + bw / 2))} ${n(-(by + bh))})">${d.body}</g>`;
  return `<g data-who-drawn="${finalOf(key) ?? key}" transform="translate(${n(x)} ${n(foot)}) scale(${n(flip ? -k : k)} ${n(k)})">${body}</g>`;
}

// ---- the places: each plate, and the Deep Cells' hall drawn where no plate is kept (packet section 6) -------------------

/**
 * The Deep Cells' hall at a size: a ceiling of tubes (one dead), a cream frieze, green gloss, a pool-tile dado, slate-blue
 * cell doors (two shut and chalked, two open on the deep green), blue-grey concrete with no line at the wall's foot,
 * the hall's ends falling to deep green. Measured from the stage's height, so a wider stage shows more hall.
 */
function hall(place: string): Drawn {
  return (size) => {
    const { w, h } = size;
    const foot = h * 0.6;
    const tileStep = h * 0.04;
    let tiles = "";
    for (let y = h * 0.38 + tileStep; y < foot - 1; y += tileStep) tiles += `M0 ${n(y)}H${n(w)}`;
    for (let x = tileStep; x < w; x += tileStep) tiles += `M${n(x)} ${n(h * 0.38)}V${n(foot)}`;
    const tubes = Math.max(3, Math.round(w / (h * 0.45)));
    let lights = "";
    for (let i = 0; i < tubes; i++) {
      const cx = (w * (i + 0.5)) / tubes;
      lights += inked(box(cx - h * 0.09, h * 0.026, h * 0.18, h * 0.018), i === 2 ? PALETTE.tubeDead : PALETTE.tube, Math.max(1, h * 0.003));
    }
    const dw = h * 0.151;
    const door = (x: number, open: boolean, marks: number): string => {
      const y0 = h * 0.2;
      const frame = flat(box(x - dw * 0.06, y0 - dw * 0.06, dw * 1.12, foot - y0 + dw * 0.06), PALETTE.doorDark);
      if (open) return frame + flat(box(x, y0, dw, foot - y0), PALETTE.deep) + inked(poly([[x + dw, y0], [x + dw * 1.34, y0 + (foot - y0) * 0.05], [x + dw * 1.34, foot + (foot - y0) * 0.04], [x + dw, foot]]), PALETTE.door, Math.max(1, h * 0.004));
      let out = frame + inked(box(x, y0, dw, foot - y0), PALETTE.door, Math.max(1, h * 0.004)) + inked(box(x + dw * 0.3, y0 + (foot - y0) * 0.12, dw * 0.4, (foot - y0) * 0.14), PALETTE.doorDark, Math.max(1, h * 0.003));
      out += flat(ellipse(x + dw * 0.85, y0 + (foot - y0) * 0.55, dw * 0.05, dw * 0.05), PALETTE.steel);
      for (let i = 0; i < marks; i++) out += chalk(`M${n(x + dw * (0.2 + i * 0.1))} ${n(y0 + (foot - y0) * 0.36)}l${n(-dw * 0.02)} ${n((foot - y0) * 0.12)}`, Math.max(1.5, h * 0.004));
      return out;
    };
    const doors = door(w * 0.045, false, 3) + door(w * 0.3, true, 0) + door(w * 0.46, true, 0) + door(w * 0.865, false, 1);
    const defs = `<defs><linearGradient id="fl-${place}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${PALETTE.floorLight}"/><stop offset="1" stop-color="${PALETTE.floor}"/></linearGradient><linearGradient id="ends-${place}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${PALETTE.deep}" stop-opacity="0.45"/><stop offset="0.06" stop-color="${PALETTE.deep}" stop-opacity="0"/><stop offset="0.94" stop-color="${PALETTE.deep}" stop-opacity="0"/><stop offset="1" stop-color="${PALETTE.deep}" stop-opacity="0.45"/></linearGradient></defs>`;
    const body =
      flat(box(0, 0, w, h), PALETTE.wall) +
      flat(box(0, 0, w, h * 0.07), PALETTE.ceiling) +
      flat(box(0, h * 0.07, w, h * 0.105), PALETTE.cream) +
      lights +
      flat(box(0, h * 0.38, w, foot - h * 0.38), PALETTE.tile) +
      stroke(tiles, PALETTE.tileLight, Math.max(1, h * 0.002)) +
      `<path d="${box(0, foot, w, h - foot)}" fill="url(#fl-${place})"/>` +
      doors +
      `<path d="${box(0, foot - h * 0.006, w, h * 0.014)}" fill="${PALETTE.strip}" opacity="0.5"/>` +
      `<path d="${box(0, 0, w, h)}" fill="url(#ends-${place})"/>`;
    return svg(size, defs + body, `0 0 ${n(w)} ${n(h)}`, "none");
  };
}

// ---- the plan of an act (packet section 4; LN21 to LN23, B5.27) ---------------------------------------------------------

/**
 * The rows of the plan as the shell's map lays them (packages/shell/src/ui/RunMap.tsx `mapLayout`): a stop's size from
 * the map's rows and its widest row, its pad, and each row's height, so the margin's numbers stand beside the rows the
 * map draws over the sheet. Act 1's plan has 12 rows (the cold open to the stair, content/map.ts) and four rooms at its
 * widest; the bible counts the cold open as row 1 and the stair as row 12.
 */
export const PLAN_ROWS = 12;
const PLAN_WIDEST = 4;
const PLAN_COLS = "ABCDEFG";
const PLACE_OF_ACT: Readonly<Record<number, string>> = { 1: "THE DEEP CELLS", 2: "THE OFFICES", 3: "THE YARD" };

export function planRowY(size: Size, row: number): number {
  const stop = Math.max(44, Math.min(60, (size.h / PLAN_ROWS) * 0.62, (size.w / (PLAN_WIDEST + 1)) * 0.6));
  const pad = stop * 0.75;
  return pad + (1 - row / (PLAN_ROWS - 1)) * (size.h - 2 * pad);
}

/**
 * The Site's own drawing of an act's floor, as the shell's map draws its rooms and corridors over it: pale paper held
 * by four drawing pins, a slate-blue print of rules row by row, the rows numbered down the margin (the bible's), columns
 * A to G across the top, and a title block in the corner. Nothing on it is a room: the map's own stops are the rooms, so
 * what the sheet shows and what the run offers cannot disagree.
 */
function plan(act: number): Drawn {
  return (size) => {
    const { w, h } = size;
    const m = Math.max(10, Math.min(w, h) * 0.02);
    const sheet = flat(box(m * 0.6, m * 0.9, w - m * 0.6, h - m * 0.6), PALETTE.ink) + inked(box(m * 0.3, m * 0.3, w - m * 0.9, h - m * 0.9), PALETTE.sheet, 1.4);
    const fs = Math.max(9, Math.min(15, h / 48));
    let rules = "";
    let numbers = "";
    for (let r = 0; r < PLAN_ROWS; r++) {
      const y = planRowY(size, r);
      rules += `M${n(m * 2.6)} ${n(y)}H${n(w - m * 2)}`;
      numbers += `<text x="${n(m * 1.5)}" y="${n(y + fs * 0.36)}" text-anchor="middle">${r + 1}</text>`;
    }
    let cols = "";
    const x0 = m * 3.6;
    const x1 = w - m * 2.4;
    for (let c = 0; c < PLAN_COLS.length; c++) {
      const x = x0 + ((c + 0.5) * (x1 - x0)) / PLAN_COLS.length;
      cols += `<text x="${n(x)}" y="${n(m * 1.9)}" text-anchor="middle">${PLAN_COLS[c]}</text>`;
      if (c > 0) rules += `M${n(x0 + (c * (x1 - x0)) / PLAN_COLS.length)} ${n(m * 2.6)}V${n(h - m * 1.6)}`;
    }
    const print = `<g font-family="'DIN Alternate', 'Arial Narrow', Arial, sans-serif" font-weight="700" font-size="${n(fs)}" fill="${PALETTE.print}">${numbers}${cols}</g>`;
    const grid = stroke(rules, PALETTE.printLight, 1) + `<path d="${box(m * 2.6, m * 2.6, w - m * 4.6, h - m * 4.2)}" fill="none" stroke="${PALETTE.print}" stroke-width="1.6"/>`;
    // The title block in the bottom-left corner, clear of the rows' rooms (a row's first room stands a fifth of the way in).
    const tw = Math.min(w * 0.2, 220);
    const th = Math.min(h * 0.09, 64);
    const tx = m * 2.6;
    const ty = h - m * 1.6 - th;
    const tf = th / 4.2;
    const title = flat(box(tx, ty, tw, th), PALETTE.sheet) + `<path d="${box(tx, ty, tw, th)}" fill="none" stroke="${PALETTE.print}" stroke-width="1.4"/>` + `<path d="M${n(tx)} ${n(ty + th * 0.48)}H${n(tx + tw)}" stroke="${PALETTE.printLight}" stroke-width="1"/>` + `<g font-family="'DIN Alternate', 'Arial Narrow', Arial, sans-serif" font-weight="700" fill="${PALETTE.print}"><text x="${n(tx + tf * 0.6)}" y="${n(ty + th * 0.36)}" font-size="${n(tf * 1.3)}">${PLACE_OF_ACT[act] ?? "THE SITE"}</text><text x="${n(tx + tf * 0.6)}" y="${n(ty + th * 0.82)}" font-size="${n(tf * 0.9)}">PLAN · SHEET ${act} OF 3</text></g>`;
    const pins = ([[m * 1.2, m * 1.2], [w - m * 1.6, m * 1.2], [m * 1.2, h - m * 1.6], [w - m * 1.6, h - m * 1.6]] as const).map(([x, y]) => inked(ellipse(x, y, m * 0.55, m * 0.55), PALETTE.tile, 1.2)).join("");
    return svg(size, sheet + grid + print + title + pins, `0 0 ${n(w)} ${n(h)}`, "none");
  };
}

// ---- the host's face, the story's pictures, a card's and a trophy's ----------------------------------------------------

/**
 * The host's face for the bar's ring, his pin on the plan and his channel's mark: a photograph of the figure his fights
 * show (art/face.ts). Regression (2026-12-23): it was a round mop drawn by hand, another Beast than the one below it.
 */
const face: Drawn = (size) => svg(size, `<image href="${hisFace}" width="100" height="100"/>`, "0 0 100 100", "xMidYMid slice");

/**
 * A person of the cast in a scene's stand-in where the style painted none: a coat, a head, the hair, in their own colours
 * (packet "Character colours"): Ruth's slate-blue cardigan and night-blue hair.
 */
const PEOPLE_INKS: Readonly<Record<string, { readonly coat: string; readonly hair: string }>> = {
  keeper: { coat: PALETTE.slate, hair: PALETTE.night },
};

/**
 * Who of the bible's cast a story picture stands where its scene gives them lines (story.ts cast ids), in the order they
 * stand from him, each as the figure the style painted for them, Ruth as herself; the Doorman as he is
 * drawn (skin/after_you.ts); G2, for the later acts, the Director as her fight draws her (`ROLE_ART`, in code), the office security and Gus as the Site's night
 * guard, and the Thing from the Bottom as itself. Regression class (the lookers, T7 r1 p1): a scene that draws its
 * speaker reads its lines as his.
 */
const IN_SCENES: readonly { readonly who: string; readonly id: string }[] = [
  { who: "keeper", id: "keeper" },
  { who: "villain", id: PORTER.slice("enemy/".length) },
  { who: "boss-2", id: DIRECTOR.slice("enemy/".length) },
  { who: "sentry", id: "beast_guard" },
  { who: "guard", id: "beast_guard" },
  { who: "runner", id: "runner" },
];

function person(who: string, x: number, foot: number, s: number): string {
  const ink = PEOPLE_INKS[who]!;
  const coat = inked(`M${n(x - 11 * s)} ${n(foot - 52 * s)}C${n(x - 13 * s)} ${n(foot - 30 * s)} ${n(x - 14 * s)} ${n(foot - 10 * s)} ${n(x - 15 * s)} ${n(foot - 4 * s)}L${n(x + 15 * s)} ${n(foot - 4 * s)}C${n(x + 14 * s)} ${n(foot - 10 * s)} ${n(x + 13 * s)} ${n(foot - 30 * s)} ${n(x + 11 * s)} ${n(foot - 52 * s)}Z`, ink.coat, 2);
  const head = inked(ellipse(x, foot - 60 * s, 7 * s, 8 * s), PALETTE.cream, 1.6);
  const hair = inked(`M${n(x - 8 * s)} ${n(foot - 60 * s)}C${n(x - 9 * s)} ${n(foot - 72 * s)} ${n(x + 9 * s)} ${n(foot - 72 * s)} ${n(x + 8 * s)} ${n(foot - 60 * s)}C${n(x + 4 * s)} ${n(foot - 66 * s)} ${n(x - 4 * s)} ${n(foot - 66 * s)} ${n(x - 8 * s)} ${n(foot - 60 * s)}Z`, ink.hair, 1.6);
  return `<g data-who="${who}">${coat + head + hair}</g>`;
}

/**
 * A painted figure stood in a story picture drawn in code: its picture named by its file, its feet at (`x`, `foot`), at `s`
 * drawing units a unit of the style's stage (the manifest's heights), turned toward screen-left when `left`. Null where
 * the figure is not painted: the drawing in code stands for it.
 */
function painted(id: string, pose: string, x: number, foot: number, s: number, left = false): string | null {
  const href = PAINTED[`char.${id}.${pose}`];
  const c = MANIFEST?.characters?.[id];
  const perUnit = MANIFEST?.stage?.spritePxPerUnit;
  if (href === undefined || c?.canvas === undefined || c.anchor === undefined || perUnit === undefined) return null;
  const k = s / perUnit;
  const [cw, ch] = c.canvas;
  const base = (c as { readonly baseline?: number }).baseline ?? ch;
  const facesRight = (c as { readonly facing?: string }).facing !== "left";
  const flip = left === facesRight;
  const img = `<image href="${href}" x="${n(-c.anchor * k)}" y="${n(-base * k)}" width="${n(cw * k)}" height="${n(ch * k)}" preserveAspectRatio="none"/>`;
  return `<g data-who-painted="${id}" transform="translate(${n(x)} ${n(foot)})${flip ? " scale(-1 1)" : ""}">${img}</g>`;
}

/** Where somebody painted stands in a picture `w` wide so that all of them is in it, as near `x` as that leaves (framing.ts). */
function whole(id: string, pose: string, x: number, w: number, s: number, left: boolean): number {
  const c = MANIFEST?.characters?.[id];
  const perUnit = MANIFEST?.stage?.spritePxPerUnit;
  if (c?.anchor === undefined || perUnit === undefined) return x;
  return standIn(`${id}.${pose}`, x, w, s / perUnit, c.anchor, left === ((c as { readonly facing?: string }).facing !== "left"));
}

/** How many drawing units a unit of the style's stage is in a story picture `h` tall: he stands at `share` of it. */
function storyScale(h: number, share: number): number {
  const hero = MANIFEST?.characters?.[HERO_ART]?.height;
  return hero === undefined || hero <= 0 ? 0 : (h * share) / hero;
}

type Scene = (typeof story.scenes)[number];

/** What a picture's key ends in once its scene's fight is over. */
const AFTER = /\.after$/;

/**
 * The bible's scene a story picture's key draws: `scene/<key>` (a row's scene, content/map.ts), or an act's seam or the
 * ending by a panel's name (`panel/act2_close` is a2-close, `panel/act3_open` a3-open, `panel/day_one` a3-end), as the
 * acts may name them. Undefined: no scene (the intro's pictures, a key of no story). `scene/<key>.after` is the same
 * scene once its fight is over, and `scene/a3-end-<what it shows>` one moment of the ending, as `scene/a2-close-book` is of Act 2's close.
 */
export function sceneOf(key: string): Scene | undefined {
  const seam = /^panel\/act(\d)_(open|close)$/.exec(key);
  const id = seam !== null ? `a${seam[1]}-${seam[2]}` : key === "panel/day_one" || key === "panel/ending" ? "a3-end" : /^(scene|panel)\//.test(key) ? key.replace(/^(scene|panel)\//, "").replace(AFTER, "").replace(/^(a2-close|a3-end)-.*$/, "$1") : null;
  return id === null ? undefined : story.scenes.find((x) => x.key === id);
}

/**
 * Whether a voice of a scene is heard there and not seen, so the picture puts the Site's loudspeaker on its wall: the
 * Director over the speakers, but at her lift and in her cell she is there (a2-boss, a2-close); the Doorman over her open
 * microphone (a2-call); SCP-3125 when its line comes from the speakers. `whens` are the voice's lines' stage words.
 */
function heard(who: string, scene: string, whens: readonly string[]): boolean {
  if (who === "boss-2") return scene !== "a2-boss" && scene !== "a2-close";
  if (who === "villain") return scene === "a2-call";
  if (who === "boss-3") return whens.some((w) => /speaker/.test(w));
  return false;
}

/**
 * Who is in a story picture: the people the bible's scene of that key gives lines to before its fight (the lines the
 * run plays on its row, content/map.ts), its voice over the wall, and him. The scene's first line is one of them: O-5
 * said hers in `a2-mid` over speakers the picture did not have. Once the fight is over (`.after`), the people of the lines
 * said then. Regression (2026-12-22): the guard he had just caged at the control room's door stood there still, with the
 * thing hiding behind him.
 */
function presentIn(key: string): { readonly people: readonly string[]; readonly voice: boolean } {
  const scene = sceneOf(key);
  const lines = [...(scene?.opening === undefined ? [] : [scene.opening]), ...(scene?.lines ?? [])];
  const after = lines.findIndex((l) => /^after the fight/i.test(l.when ?? ""));
  const now = after < 0 ? lines : AFTER.test(key) ? lines.slice(after) : lines.slice(0, after);
  const by = new Set(now.map((l) => l.by as string));
  const whens = (who: string): string[] => now.filter((l) => l.by === who).map((l) => l.when ?? "");
  const id = scene?.key ?? "";
  return { people: IN_SCENES.map((c) => c.who).filter((p) => by.has(p) && !heard(p, id, whens(p))), voice: [...by].some((p) => heard(p, id, whens(p))) };
}

/** The day SCP-3125 first sits on his lens: Act 2's first (the coordinator, 2026-12-23: "from Act 2 on"). */
const LENS_FROM = { act: 2, day: 1 } as const;
/** An act's days and the page that closes it, and the days it sits there: until the gate, the last act's boss. */
const DAYS = 13;
const LENS_DAYS = DAYS - LENS_FROM.day + 12;

/** How far SCP-3125 has come on his lens by a day of an act: 0 on its first day, a little more every day, 1 at the gate; null before. */
export function lensGrown(act: number, day: number): number | null {
  const days = (act - LENS_FROM.act) * DAYS + day - LENS_FROM.day;
  return days < 0 ? null : Math.min(1, days / LENS_DAYS);
}

/**
 * Where SCP-3125 is in a story picture (packet "The last boss and the ending", "It keeps its place"): on his lens from
 * Act 2 on in every shot, standing in the yard at the gate (a3-boss), small under a cage in the ending (a3-end); in Act 1,
 * in no shot.
 */
export function smudgeIn(scene: Scene | undefined): "lens" | "standing" | "caged" | null {
  if (scene === undefined) return null;
  if (scene.key === "a3-boss") return "standing";
  if (scene.key === "a3-end") return "caged";
  return lensGrown(scene.act, scene.day) === null ? null : "lens";
}

/** How tall it is drawn by a story picture's height. */
const lensShare = (grown: number): number => 0.13 + 0.2 * grown;

/**
 * Where it begins across a picture whose upper left corner has his raised hand with the camera, which it lay over. By the
 * picture, never by its scene: the next one of Act 2's close has Ruth's head there (2026-12-23).
 */
const LENS_LEFT: Readonly<Record<string, number | undefined>> = { "scene/a2-close": 0.205 };

/** SCP-3125 on his lens in a story picture's upper left corner, larger every day; nothing on a day it is not there. */
function onHisLens(scene: Scene | undefined, view: View, left = 0.03): string {
  if (scene === undefined || smudgeIn(scene) !== "lens") return "";
  const grown = lensGrown(scene.act, scene.day)!, tall = view.h * lensShare(grown);
  return smudgeAt("smudge-lens", view.x + view.w * left + tall / 2, view.y + view.h * 0.04 + tall, tall, grown);
}

/** SCP-3125 on his lens over a fight's picture, as far as it has `grown` (`lensGrown`), drawn to `size`. */
export function lensSmudgeSvg(size: Size, grown: number, id = "lens-smudge"): string {
  const d = smudge(id, grown);
  return svg(size, d.body, d.box, "xMidYMid meet");
}

/**
 * The style's plate a story picture of a later act stands on (packet section 6), or null for the Deep Cells' hall drawn
 * in code: Act 2's Offices, Act 3's Yard; his block between fights (`*-home`) is in the Deep Cells in every act.
 */
export function groundOf(scene: Scene | undefined): string | null {
  if (scene === undefined || scene.act === 1 || /-home$/.test(scene.key)) return null;
  const plate = scene.act === 2 ? "bg.offices.filing" : "bg.yard.gate";
  return PLATES[plate] === undefined ? null : plate;
}

/** A plate laid over a picture of `size` from its foot: the floor stays at the foot at every shape. Its dark ground shows until the plate is here. */
const plateOver =
  (plate: string): Drawn =>
  (size) =>
    svg(size, `${flat(box(0, 0, size.w, size.h), PALETTE.wallDark)}<image data-plate="${plate}" href="${PLATES[plate]}" x="0" y="0" width="${n(size.w)}" height="${n(size.h)}" preserveAspectRatio="xMidYMax slice"/>`, `0 0 ${n(size.w)} ${n(size.h)}`, "none");

/** A drawing's SVG body alone, to lay inside another. */
const inner = (s: string): string => s.replace(/^<svg[^>]*>|<\/svg>$/g, "");

/** SCP-3125's smudge (`smudge`), its box's foot at (`x`, `foot`) and `tall` high. */
function smudgeAt(id: string, x: number, foot: number, tall: number, grown = 1): string {
  const d = smudge(id, grown);
  const k = tall / 200;
  return `<g data-smudge="${id}" transform="translate(${n(x - 100 * k)} ${n(foot - tall)}) scale(${n(k)})">${d.body}</g>`;
}

/**
 * The things crowding round the shut locker on the end of the night shift's row (story a1-mid: "things are crowding
 * round it"): a moth either side of it and the drain's hands past it, painted, each turned to the locker, stood a little
 * back. Where the lockers stand is `roomProps`' (the row ends at 0.855 of the width). Regression (the looker-screen and
 * the first-timer, T7 r7, 2026-12-12): the picture held the lockers and him alone.
 */
type CrowdThing = { readonly id: string; readonly x: number; readonly left: boolean };
export const CROWD: readonly CrowdThing[] = [
  { id: "beast_moth", x: 0.74, left: false },
  { id: "beast_moth", x: 0.79, left: false },
  { id: "beast_hands", x: 0.93, left: true },
];

/**
 * Who has moved into Cell Nine (story a1-late: "Whatever counted in here has gone, and rats and grey hands have moved
 * in"): the rats on its floor and the drain's hands past them, both turned toward Ruth and him at its door. The rats are
 * not painted, so their drawing in code stands for them. Regression (ask A1-nine-crowd, G2 2026-12-17): the scene's
 * words named rats and hands and its picture drew the tally marks, Ruth and him alone.
 */
export const NINE_CROWD: readonly CrowdThing[] = [
  { id: "beast_rats", x: 0.8, left: true },
  { id: "beast_hands", x: 0.93, left: true },
];

/** The second of her guards at the control room's door (story a2-late: "Two of her guards"), beside the one who speaks. */
const LATE_GUARD: readonly CrowdThing[] = [{ id: "beast_guard", x: 0.47, left: true }];

/** The things a scene's room holds beside its people, until its fight is over: the lockers' crowd, Cell Nine's, the second guard. */
const CROWDS: Readonly<Record<string, readonly CrowdThing[]>> = { "a1-mid": CROWD, "a1-late": NINE_CROWD, "a2-late": LATE_GUARD };

/**
 * A room's crowd, each a little back (`s * 0.8`): painted where the style kept the thing, else its drawing in code at
 * the size the style stands it beside him (`figureScale`).
 */
function crowd(scene: string, place: string, w: number, h: number, s: number): string {
  const hero = MANIFEST?.characters?.[HERO_ART]?.height ?? 0;
  return (CROWDS[scene] ?? [])
    .map((c) => {
      const tall = figureScale(`enemy/${c.id}`) * hero * s * 0.8;
      return `<g data-crowd="${c.id}">${shadowUnder(place, w * c.x, h * 0.88, tall * 0.55)}${painted(c.id, "idle", w * c.x, h * 0.88, s * 0.8, c.left) ?? drawnFigure(`enemy/${c.id}`, w * c.x, h * 0.88, tall, c.left)}</g>`;
    })
    .join("");
}

/**
 * How a scene stands him and the people in its room, in the picture's width: his pose, his place, which way he looks, the
 * others' places in the order they speak, and how much nearer the camera they are than he. Regression (a first-time
 * player, 2026-12-22, shots 0055, 0092 and 0155): three scenes of Act 1 stood him in one pose at one place in one
 * corridor, and Gus, who speaks through his locker's door, out in it.
 */
type Staging = { readonly pose: "host" | "idle" | "camidle" | "camhit" | "camattack"; readonly x: number; readonly left?: true; readonly others?: readonly number[]; readonly nearer?: number };
const STAGED: Readonly<Record<string, Staging>> = {
  // Ruth has come back in at the left, by the place on the wall his camera was on; he holds it.
  "a1-shut-out": { pose: "host", x: 0.63, left: true, others: [0.28], nearer: 1.15 },
  "a1-mid": { pose: "host", x: 0.22 },
  // "Gus! My biggest fan!", waving at the shut locker.
  "a1-locker": { pose: "camidle", x: 0.2, others: [0.47], nearer: 1.1 },
  "a1-late": { pose: "host", x: 0.22, others: [0.5] },
  // Whispering, his camera hugged to him.
  "a1-ninety": { pose: "camhit", x: 0.32, others: [0.64], nearer: 1.15 },
  // "I do mind! You're out of your cell!"
  "a1-boss": { pose: "camattack", x: 0.32 },
  "a2-call": { pose: "camidle", x: 0.27 },
  "a2-home": { pose: "host", x: 0.24, others: [0.6, 0.84], nearer: 1.25 },
  // "Nobody puts Ruth in a cell but me."
  "a2-mid": { pose: "camattack", x: 0.28, others: [0.68] },
  // The office security stand before the thing they shield ("Get behind us!").
  "a2-late": { pose: "host", x: 0.22, others: [0.62, 0.84] },
  "a2-close": { pose: "host", x: 0.22, others: [0.49, 0.8] },
  "a3-home": { pose: "host", x: 0.24, others: [0.7], nearer: 1.25 },
  "a3-room": { pose: "camidle", x: 0.27 },
  // The Doorman's hand, held out to him, clear of whoever stands between them.
  "a3-open": { pose: "host", x: 0.27, others: [0.78] },
  "a3-boss": { pose: "host", x: 0.27, others: [0.53, 0.84] },
  "a3-end": { pose: "host", x: 0.27, others: [0.64, 0.87] },
};

/**
 * How much of the room beside a painting narrower than its frame lies on its left, where that is not half. The lesson's last
 * words and their SKIP stand at the head of its picture's middle, and on a phone lay over the lens he holds up there (2026-12-23).
 */
const ROOM_LEFT: Readonly<Record<string, number | undefined>> = { [ART.together]: 0.75 };

/** The part of a page's painting a frame shows (framing.ts). */
const viewOf = (key: string, size: Size): View => {
  const view = layIn(PLATE, size, PAGE_KEPT[key] ?? {}), beside = view.w - PLATE.w, left = ROOM_LEFT[key];
  return beside > 0 && left !== undefined ? { ...view, x: -beside * left } : view;
};

/** A page in the paintings' measure (`PLATE`), laid in its frame so that what it names stays in it, SCP-3125 on his lens over it. */
const framed = (key: string, page: string): Drawn => (size) => {
  const view = viewOf(key, size);
  return svg(size, carriedOn(page, PLATE, view, size) + onHisLens(sceneOf(key), view, LENS_LEFT[key]), `${fine(view.x)} ${fine(view.y)} ${fine(view.w)} ${fine(view.h)}`, "none");
};

/**
 * A story picture not painted yet (`panel/<id>`, `scene/<id>`): the Deep Cells' hall, or a later act's plate (Act 2's
 * Offices, Act 3's Yard; `groundOf`), with the Beast's figure at the side, the people who speak in the scene beside him,
 * a voice from the shelters on the wall's loudspeaker, a room's crowd, and SCP-3125 where the packet puts it
 * (`smudgeIn`).
 * Regression (the lookers, T7 r1 p1, 2026-12-11): every scene drew his figure alone, so Ruth's lines read as
 * his figure's.
 */
function panel(key: string, wholes: Wholes): Drawn {
  const page = wholeOf(key, wholes, PLATE);
  if (page !== null) return framed(key, page);
  if (key === ART.endCard) return endCard;
  if (key === ART.reading) return reading;
  if (key === ART.together) return together;
  const redrawn = REDRAWN[key];
  const painting = redrawn === undefined ? undefined : FINALS[redrawn.painting];
  if (redrawn !== undefined && painting !== undefined) return framed(key, redrawn.on(painting, PLATE, himIn, othersIn));
  const scene = sceneOf(key);
  const id = scene?.key ?? "";
  const plate = groundOf(scene);
  const place = `panel-${hashId(key)}`;
  const room: RoomSet | null = plate === null ? setOf(id) : null;
  const here = presentIn(key);
  // Gus is in his locker, and the room draws him there.
  const people = here.people.filter((p) => !(p === "guard" && id === GUS_INSIDE));
  const it = smudgeIn(scene);
  const staged: Staging | undefined = STAGED[id];
  const him = beast();
  return (size) => {
    const { w, h } = size;
    const hero = MANIFEST?.characters?.[HERO_ART]?.height ?? 0;
    let out = room === null ? `${lightOf(place)}${inner(plateOver(plate!)(size))}` : drawSet(room, place, size, { inside: id === GUS_INSIDE, gone: id === "a1-shut-out" });
    // At the gate it stands in the yard, behind everything that crosses it, as tall as the gatehouse.
    if (it === "standing") out += smudgeAt("smudge-gate", w * 0.64, h * 0.92, h * 0.86);
    // Him near the camera, as the painted opening frames him; smaller where three or more others, or it, share the room.
    const share = people.length > 2 || it === "standing" || it === "caged" ? 0.6 : 0.74;
    const s = storyScale(h, share);
    const foot = h * NEAR_FOOT;
    // The people who speak, painted where the style kept them (Ruth with the book), turned to him. Regression
    // (the lookers, T7 r2, 2026-12-11): Ruth was a blue trapezoid, though she is painted.
    // Beaten, the thing's cage stands between him and the people (a3-end), so they stand a little further off.
    const step = people.length > 2 || it === "caged" ? 0.16 : 0.18;
    const first = it === "caged" ? 0.68 : people.length > 2 ? 0.52 : 0.62;
    const left = staged?.left !== true;
    const near = staged?.nearer ?? 1;
    const fh = h * share;
    const beside = people.length > 0 || it === "standing" || it === "caged";
    const fx = whole(HERO_ART, staged?.pose ?? "host", w * (staged?.x ?? (beside ? 0.27 : 0.3 + (hashId(key) % 40) / 100)), w, s, staged?.left === true);
    const whoOf = (p: (typeof people)[number]): string => IN_SCENES.find((c) => c.who === p)!.id;
    // The last of them moves in where a narrow picture would cut him, and those between him and the Beast with him.
    const meant = people.map((_, i) => w * (staged?.others?.[i] ?? first + i * step));
    const last = meant.length - 1;
    const moved = last < 0 ? 0 : whole(whoOf(people[last]!), "idle", meant[last]!, w, s * near, left) - meant[last]!;
    const stands = meant.map((x, i) => x + (i === last ? moved : (moved * (x - fx)) / (meant[last]! - fx)));
    // The first of them last, so whoever stands nearer him stands before the others.
    [...people.entries()].reverse().forEach(([i, p]) => {
      const who = whoOf(p);
      const x = stands[i]!;
      const tall = figureScale(`enemy/${who}`) * hero * s * near;
      const pic = painted(who, "idle", x, foot, s * near, left);
      const stood = pic ?? (lookOf(`enemy/${who}`).family === "heap" ? null : drawnFigure(`enemy/${who}`, x, foot, tall, left));
      const under = shadowUnder(place, x, foot, h * (p === "keeper" || p === "villain" ? 0.09 : 0.2) * near);
      out += stood === null ? (PEOPLE_INKS[p] === undefined ? "" : under + person(p, x, h * 0.94, h / 150)) : `${under}<g data-who="${p}">${stood}</g>`;
      // The Director in her cell at the close of Act 2 ("You can't hold me"): the shut cell over her.
      if (p === "boss-2" && id === "a2-close") {
        const ch = tall * 1.06;
        out += `<g data-lock="" transform="translate(${n(x - ch * 0.3)} ${n(foot - ch)})">${inner(cell({ w: ch * 0.6, h: ch }))}</g>`;
      }
    });
    if (here.voice) {
      const horn = room === null ? HORN_ON_PLATE(size) : hornIn(room, size);
      out += loudspeaker(horn.x, horn.y, horn.s);
    }
    if (!AFTER.test(key)) out += crowd(id, place, w, h, s);
    // Beaten, small enough for a cage: the cage keeps its line, what lies under it has none.
    if (it === "caged") {
      const cw = h * 0.3;
      out += smudgeAt("smudge-caged", w * 0.5, h * 0.9, h * 0.22);
      out += `<g data-lock="" transform="translate(${n(w * 0.5 - cw / 2)} ${n(h * 0.9 - cw * 1.04)})">${inner(cell({ w: cw, h: cw * 1.04 }))}</g>`;
    }
    // Him as the packet stands him in scenes (section 7: "holding his camera on himself with a thumbs-up"), painted, or in
    // the pose his scene's words ask for (`STAGED`).
    const host = painted(HERO_ART, staged?.pose ?? "host", fx, foot, s, staged?.left === true);
    out += `${shadowUnder(place, fx, foot, fh * 0.4)}<g data-who="player">${host ?? `<g transform="translate(${n(fx - (fh * 124) / 400)} ${n(foot - fh)}) scale(${n(fh / 200)})">${him.body}</g>`}</g>`;
    out += room === null ? edgesOver(place, size) : frontOf(room, place, size);
    out += onHisLens(scene, { x: 0, y: 0, w, h });
    return svg(size, out, `0 0 ${n(w)} ${n(h)}`, "none");
  };
}

/** The scene Gus speaks in from inside his locker (sets.ts `lockers`). */
const GUS_INSIDE = "a1-locker";

/** Where the horn hangs on the Offices' plate, laid over the picture from its foot (`plateOver`): on the side of the pillar right of the door, under the ceiling. */
const HORN_ON_PLATE = ({ w, h }: Size): { readonly x: number; readonly y: number; readonly s: number } => {
  const k = Math.max(w / PLATE.w, h / PLATE.h);
  return { x: w / 2 + 0.241 * PLATE.w * k, y: Math.max(h * 0.11, h - 0.86 * PLATE.h * k), s: h * 0.15 };
};

/** The plate's tally board on his cell wall (bg.block.home), in the plate's measure: 70 to 616 across, 106 to 561 down. */
export const TALLY_BOARD = { x: 72, y: 108, w: 542, h: 451 } as const;

/** The end card's one mark: its height in the plate's measure, and the share of the shown plate kept clear above it. */
export const END_MARK = { tall: 96, clear: 0.12 } as const;

/**
 * The plate's top row the end card shows at `size` (the card is drawn `xMinYMax slice`: the plate's foot and left edge
 * stay, and a window wider than the plate cuts its top), in the plate's measure.
 */
export const endCardTop = (size: Size): number => Math.max(0, PLATE.h - (PLATE.w * size.h) / size.w);

/**
 * The end card's one mark, top and foot, in the plate's measure: at the board's top left where the first mark stood, and
 * lower where the window cuts the plate's top, so it is drawn whole on the board at every shape. Regression (the G2
 * verifier, 2026-12-17): at 1440 by 900 the mark stood at 130 to 226 and the card showed the plate from 212 down, so only
 * its foot showed, and the card no longer read as "the same cell with one mark on the wall".
 */
export function endMarkAt(size: Size): { readonly top: number; readonly foot: number } {
  const shown = endCardTop(size);
  const lowest = TALLY_BOARD.y + TALLY_BOARD.h - END_MARK.tall - 12;
  const top = Math.min(lowest, Math.max(130, shown + END_MARK.clear * (PLATE.h - shown)));
  return { top, foot: top + END_MARK.tall };
}

/**
 * The video's end card until it is painted (screens.json "Death and victory": "the video's end card, which offers the
 * next one: the same cell with one mark on the wall"): his block's plate, his cell wall's ninety-nine marks washed off
 * to the board's own green and one mark of his chalk where the first stood, the camera on its bracket, and him waving
 * at whoever watches. In the plate's own measure, held to its left edge, so the wall stays whole at every shape.
 */
const endCard: Drawn = (size) => {
  const { w, h } = PLATE;
  const home = PLATES["bg.block.home"];
  let out = home === undefined ? inner(hall("end-card")(PLATE)) : `<image data-plate="bg.block.home" href="${home}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none"/>`;
  // The board's marks inside it: its own green over them.
  if (home !== undefined) out += flat(box(TALLY_BOARD.x, TALLY_BOARD.y, TALLY_BOARD.w, TALLY_BOARD.h), PALETTE.wallDark);
  // One mark, bolder than the ninety-nine were: the whole wall is for it now.
  const mark = endMarkAt(size);
  out += `<g data-tally="1">${chalk(`M124 ${n(mark.top)}L114 ${n(mark.foot)}`, 10)}</g>`;
  const him = painted(HERO_ART, "idle", w * 0.52, h * 0.92, storyScale(h, 0.56));
  out += `<g data-who="player">${him ?? ""}</g>`;
  return svg(size, out, `0 0 ${w} ${h}`, "xMinYMax slice");
};

/** Where the shut cell of the lesson's last picture stands in it, its feet with his; in a painting of it, where the painting's frame has it. */
export const togetherCell = (size: Size, wholes: Wholes = WHOLES): Rect => {
  const cellIn = ({ w, h }: Size): Rect => {
    const ch = h * 0.56, cw = Math.min(ch * 1.3, w * 0.42);
    return { x: w * 0.71 - cw / 2, y: h * NEAR_FOOT - ch, w: cw, h: ch };
  };
  if (wholes[ART.together] === undefined) return cellIn(size);
  const view = viewOf(ART.together, size), k = size.w / view.w, at = cellIn(PLATE);
  return { x: (at.x - view.x) * k, y: (at.y - view.y) * k, w: at.w * k, h: at.h * k };
};

/** The lesson's end (`ART.together`): the hall, two Little Bears in one shut cell, and him with his camera on himself and his thumb up. */
const together: Drawn = (size) => {
  const { w, h } = size;
  const place = "panel-together", foot = h * NEAR_FOOT, s = storyScale(h, 0.74);
  const at = togetherCell(size);
  const bear = `enemy/${actOneThingId("bear")}`;
  const bears = [0.35, 0.66].map((x) => drawnFigure(bear, at.x + at.w * x, foot - at.h * 0.05, at.h * 0.72, true)).join("");
  const fx = whole(HERO_ART, "host", w * 0.28, w, s, false);
  const him = painted(HERO_ART, "host", fx, foot, s) ?? drawnFigure("hero", fx, foot, h * 0.74, false);
  const out = drawSet("hall", place, size) + shadowUnder(place, at.x + at.w / 2, foot, at.w * 0.5) + bears + `<g data-lock="" transform="translate(${n(at.x)} ${n(at.y)})">${inner(cell({ w: at.w, h: at.h }))}</g>` + shadowUnder(place, fx, foot, h * 0.3) + `<g data-who="player">${him}</g>` + edgesOver(place, size);
  return svg(size, out, `0 0 ${n(w)} ${n(h)}`, "none");
};

/**
 * An open book held up the wrong way (story 6.4: "While she is held in Act 2 he reads it himself, with the book upside
 * down"): Ruth's cream binder open on its rings, its page's lines and its picture of a thing turned over, its foot
 * at (`x`, `y`), `bw` wide.
 */
function upsideDownBook(x: number, y: number, bw: number): string {
  const bh = bw * 0.6;
  const x0 = x - bw / 2;
  const y0 = y - bh;
  const lw = Math.max(1.4, bw * 0.02);
  const pages = inked(`M${n(x0)} ${n(y0 + bh * 0.08)}C${n(x0 + bw * 0.2)} ${n(y0)} ${n(x - bw * 0.06)} ${n(y0)} ${n(x)} ${n(y0 + bh * 0.08)}C${n(x + bw * 0.06)} ${n(y0)} ${n(x0 + bw * 0.8)} ${n(y0)} ${n(x0 + bw)} ${n(y0 + bh * 0.08)}L${n(x0 + bw)} ${n(y)}C${n(x0 + bw * 0.8)} ${n(y - bh * 0.08)} ${n(x + bw * 0.06)} ${n(y - bh * 0.08)} ${n(x)} ${n(y)}C${n(x - bw * 0.06)} ${n(y - bh * 0.08)} ${n(x0 + bw * 0.2)} ${n(y - bh * 0.08)} ${n(x0)} ${n(y)}Z`, PALETTE.cream, lw);
  const spine = stroke(`M${n(x)} ${n(y0 + bh * 0.08)}V${n(y)}`, PALETTE.ink, lw) + [0.3, 0.7].map((f) => inked(ellipse(x, y0 + bh * f, bw * 0.025, bw * 0.025), PALETTE.steel, lw * 0.6)).join("");
  let text = "";
  for (let i = 0; i < 4; i++) text += `M${n(x0 + bw * 0.08)} ${n(y0 + bh * (0.66 - i * 0.14))}h${n(bw * 0.32)}`;
  const lines = stroke(text, PALETTE.steelDark, lw * 0.8);
  // The page's picture of a thing, upside down: its head and its two eyes at the page's foot.
  const cx = x + bw * 0.25;
  const cy = y0 + bh * 0.5;
  const thing = `<g transform="rotate(180 ${n(cx)} ${n(cy)})">${inked(`M${n(cx - bw * 0.12)} ${n(cy + bh * 0.28)}C${n(cx - bw * 0.14)} ${n(cy - bh * 0.1)} ${n(cx - bw * 0.06)} ${n(cy - bh * 0.3)} ${n(cx)} ${n(cy - bh * 0.3)}C${n(cx + bw * 0.06)} ${n(cy - bh * 0.3)} ${n(cx + bw * 0.14)} ${n(cy - bh * 0.1)} ${n(cx + bw * 0.12)} ${n(cy + bh * 0.28)}Z`, PALETTE.steel, lw * 0.8)}${flat(ellipse(cx - bw * 0.04, cy - bh * 0.14, bw * 0.018, bw * 0.018), PALETTE.ink)}${flat(ellipse(cx + bw * 0.04, cy - bh * 0.14, bw * 0.018, bw * 0.018), PALETTE.ink)}</g>`;
  return `<g data-book="upside-down">${pages + spine + lines + thing}</g>`;
}

/**
 * His own reading at a Rest room while Ruth is held (screens.json "Rest site"; story 6.4), until it is painted: the
 * Offices' plate (she is held in Act 2 alone), and him presenting the book on his open palm, upside down. The palm of his
 * painted idle stands 451 across and 491 up from his feet in its canvas (`char.player.idle`, measured 2026-12-17); the
 * book's foot rests a little below its middle.
 */
const reading: Drawn = (size) => {
  const { w, h } = size;
  const plate = PLATES["bg.offices.filing"];
  let out = plate === undefined ? inner(hall("reading")(size)) : inner(plateOver("bg.offices.filing")(size));
  const s = storyScale(h, 0.56);
  const fx = w * 0.36;
  const him = painted(HERO_ART, "idle", fx, h * 0.92, s);
  const k = s / (MANIFEST?.stage?.spritePxPerUnit ?? 1);
  out += `<g data-who="player">${him ?? ""}</g>`;
  out += upsideDownBook(fx + 451 * k, h * 0.92 - 456 * k, 340 * k);
  return svg(size, out, `0 0 ${n(w)} ${n(h)}`, "none");
};

/** A card's picture not painted yet: his chalk on the Site's green paint, a tally of one to five (kit.py `card`). */
function cardStandIn(key: string): Drawn {
  const marks = 1 + (hashId(key) % 5);
  return (size) => {
    const { w, h } = size;
    const t = tallyBody(marks, { w: w * 0.5, h: h * 0.6 }, Math.max(2, h * 0.05));
    return svg(size, flat(box(0, 0, w, h), PALETTE.wall) + `<g transform="translate(${n(w * 0.25)} ${n(h * 0.2)})">${t}</g>`, `0 0 ${n(w)} ${n(h)}`, "none");
  };
}

/**
 * Each trophy not painted yet, as the object it is named for (packet section 7: a cup, keys, a cap), by its id behind
 * `beast_`, in a box of 100. Each has a picture of its own: two that look alike in the bar read as one control (the
 * looker-screen, T7 r3). A3 r1 and r2 (asks A3-client-reds item 1, A3-trophy-*, A3-dare-trophies, 2026-12-18): the pool's
 * 43 new trophies are drawn here as the first 15 are, until the 3D redo (LN193); no picture is painted for them.
 */
const TROPHY_DRAWN: Readonly<Record<string, string>> = {
  padlock: stroke("M34 48V34a16 16 0 0 1 32 0v14", PALETTE.ink, 9) + stroke("M34 48V34a16 16 0 0 1 32 0v14", PALETTE.steel, 5) + inked("M24 46h52v38H24Z", PALETTE.steelDark) + flat(ellipse(50, 62, 4, 4), PALETTE.ink),
  // The Stick of Chalk: a stick of his chalk, its worn end and the stroke it leaves.
  chalk: inked("M24 66L70 20L82 32L36 78Z", PALETTE.pink) + stroke("M70 20L82 32", PALETTE.chalkLight, 3) + chalk("M14 88C30 86 40 80 48 70", 4),
  biscuit: inked(ellipse(50, 74, 34, 10), PALETTE.door) + inked("M16 46v28a34 10 0 0 0 68 0V46Z", PALETTE.door) + inked(ellipse(50, 46, 34, 10), PALETTE.doorDark),
  // A bullhorn, not a play control: its flared horn, the grip under it and the sound out of its mouth (the looker-screen,
  // T7 r2, 2026-12-11: a ringed triangle in the bar read as a video's back button).
  bullhorn: inked("M14 42h12l38-18v52L26 58H14Z", PALETTE.steel) + inked(ellipse(64, 50, 6, 26), PALETTE.steelDark, 2.4) + stroke("M28 58l4 22h10l-2-20", PALETTE.ink, 3) + stroke("M78 36q8 14 0 28M86 28q14 22 0 44", PALETTE.ink, 3),
  // Indoor Voice: a sound meter, quiet at its left and loud in his pink at its right, its needle low. Regression (the
  // looker-screen, T7 r3, 2026-12-12): drawn as the Bullhorn's horn, the two trophies side by side in the bar read as a
  // video player's rewind control, and only their tooltips told them apart.
  indoor: inked("M12 22h76v58H12Z", PALETTE.cream) + stroke("M24 66a26 26 0 0 1 52 0", PALETTE.ink, 3) + stroke("M66 47a26 26 0 0 1 10 19", PALETTE.pink, 6) + stroke("M28 52l5 4M38 43l3 5M50 40v6M62 43l-3 5", PALETTE.ink, 2.4) + stroke("M50 70L34 54", PALETTE.ink, 3.4) + flat(ellipse(50, 70, 4, 4), PALETTE.ink),
  // Two foam plugs, squashed and rounded.
  earplugs: inked("M20 40C20 28 40 26 44 38L46 66C46 78 22 78 22 66Z", PALETTE.lemon) + inked("M56 34C56 22 76 20 80 32L82 60C82 72 58 72 58 60Z", PALETTE.lemon) + stroke("M24 50h20M60 44h20", PALETTE.ink, 2),
  // One key on its ring, his pink tag on it.
  spare_key: inked(ellipse(30, 50, 16, 16), PALETTE.steel) + flat(ellipse(30, 50, 7, 7), PALETTE.paper) + inked("M44 46h40v8h-6v10h-8v-10h-6v8h-8v-8H44Z", PALETTE.steel) + inked("M12 64l10 4-4 12-10-4Z", PALETTE.pink, 2),
  // The padded cage: a cage of bars with a quilted cushion in it.
  padded: inked(box(14, 30, 72, 52), PALETTE.creamLight) + stroke("M14 47h72M14 64h72M38 30v52M62 30v52", PALETTE.steelDark, 2) + stroke("M20 22v66M40 22v66M60 22v66M80 22v66", PALETTE.ink, 5) + stroke("M20 22v66M40 22v66M60 22v66M80 22v66", PALETTE.steel, 3) + inked(box(14, 16, 72, 8), PALETTE.steel) + inked(box(14, 84, 72, 8), PALETTE.steelDark),
  // A party popper: its cone and the streamers out of it.
  popper: inked("M14 86L36 44L56 64Z", PALETTE.door) + stroke("M46 50C52 34 64 30 70 16M52 56C66 50 74 56 88 46M44 46C40 32 46 22 40 10", PALETTE.pink, 3) + flat(ellipse(76, 28, 3, 3), PALETTE.lemon) + flat(ellipse(62, 40, 3, 3), PALETTE.tile),
  // A ring light on its stand.
  ring_light: inked(ellipse(50, 40, 30, 30), PALETTE.paper) + flat(ellipse(50, 40, 18, 18), PALETTE.night) + stroke("M50 70v20M38 92h24", PALETTE.ink, 4),
  // A confetti cannon: a tube aimed up, the confetti out of it.
  confetti: inked("M24 88L36 52L54 58L42 94Z", PALETTE.steel) + inked(ellipse(45, 55, 9, 4), PALETTE.steelDark, 2) + [[52, 34, PALETTE.pink], [64, 22, PALETTE.lemon], [40, 26, PALETTE.tile], [72, 40, PALETTE.lilac], [58, 12, PALETTE.pink], [80, 24, PALETTE.tile]].map(([x, y, ink]) => flat(box(x as number, y as number, 6, 6), ink as string)).join(""),
  // Crowd Pleaser: a foam hand with its finger up.
  pleaser: inked("M30 92V54C30 46 36 42 42 44V18C42 10 54 10 54 18V44H70C76 44 78 50 76 56L70 92Z", PALETTE.lemon) + stroke("M54 56h16M52 68h18", PALETTE.ink, 2),
  // A folded stunt mat.
  stunt_mat: inked("M10 66L50 52L90 66L50 80Z", PALETTE.door) + inked("M10 66V78L50 92V80Z", PALETTE.doorDark) + inked("M90 66V78L50 92V80Z", PALETTE.doorDark) + stroke("M30 59L70 73M30 73L70 59", PALETTE.doorLight, 2),
  // Double or Nothing: a coin with his two on it.
  double: inked(ellipse(50, 52, 34, 34), PALETTE.steel) + inked(ellipse(50, 52, 26, 26), PALETTE.creamLight, 2) + stroke("M38 40c0-8 16-8 16 0 0 8-16 14-16 24h16M60 46l12 14M72 46L60 60", PALETTE.ink, 4),
  // Mixed Bag: a sack tied at the neck.
  mixed_bag: inked("M30 30C20 50 14 70 22 86C40 94 60 94 78 86C86 70 80 50 70 30Z", PALETTE.cream) + inked("M32 22h36l-4 10H36Z", PALETTE.cream) + stroke("M34 32h32", PALETTE.pink, 4),
  // ---- the pool's (A3) -------------------------------------------------------------------------------------------------
  // Old Boombox: its case, its handle and two speakers.
  boombox: stroke("M28 30V20h44v10", PALETTE.ink, 4) + inked(box(10, 30, 80, 48), PALETTE.steelDark) + inked(ellipse(30, 56, 13, 13), PALETTE.steel) + inked(ellipse(70, 56, 13, 13), PALETTE.steel) + flat(ellipse(30, 56, 5, 5), PALETTE.ink) + flat(ellipse(70, 56, 5, 5), PALETTE.ink) + inked(box(42, 36, 16, 8), PALETTE.tile, 2),
  // Creepy Doll: a round head with button eyes and a stitched mouth, a frock under it.
  creepy_doll: inked("M32 92L38 58H62L68 92Z", PALETTE.lilac) + inked(ellipse(50, 38, 20, 20), PALETTE.creamLight) + flat(ellipse(42, 36, 4, 4), PALETTE.ink) + flat(ellipse(58, 36, 4, 4), PALETTE.ink) + stroke("M40 48h20M44 45v6M50 45v6M56 45v6", PALETTE.ink, 2) + stroke("M32 22q8-8 18-4q10-4 18 4", PALETTE.doorDark, 4),
  // Incident Report (2026-12-23): the Site's folder, a sheet clipped to it, the red stamp across.
  bedtime: inked("M12 22H40L46 30H88V86H12Z", PALETTE.cream) + inked("M22 16H78V72H22Z", PALETTE.paper) + stroke("M30 28h28M30 36h38M30 44h34", PALETTE.steelDark, 2.4) + inked("M12 40H88V86H12Z", PALETTE.creamLight) + `<g transform="rotate(-9 50 63)">${stroke("M27 53h46v20H27Z", PALETTE.greaseRed, 3.4)}${stroke("M34 60h32M34 66.5h22", PALETTE.greaseRed, 3)}</g>` + stroke("M66 10v22a5 5 0 0 0 10 0V14a8 8 0 0 0-16 0v20", PALETTE.ink, 5) + stroke("M66 10v22a5 5 0 0 0 10 0V14a8 8 0 0 0-16 0v20", PALETTE.steel, 2.2),
  // Glow Stick: a bent tube in the tile's glow, its two caps.
  glow_stick: stroke("M22 84C22 40 78 60 78 16", PALETTE.ink, 16) + stroke("M22 84C22 40 78 60 78 16", PALETTE.tile, 10) + stroke("M24 70C28 50 60 56 70 30", PALETTE.tileLight, 3) + inked(box(14, 82, 16, 10), PALETTE.steel, 2) + inked(box(70, 8, 16, 10), PALETTE.steel, 2),
  // Clicker: a hand tally counter, its window of figures and its button.
  clicker: inked(ellipse(50, 58, 30, 30), PALETTE.steel) + inked(box(36, 48, 28, 14), PALETTE.creamLight, 2) + stroke("M42 52v6M49 52v6M56 52v6", PALETTE.ink, 2) + inked(box(44, 18, 12, 12), PALETTE.steelDark, 2) + stroke("M78 70q10 6 4 18", PALETTE.ink, 3),
  // Toolbox: a box with its lid's handle and a hammer's head out of it.
  toolbox: inked(box(12, 44, 76, 40), PALETTE.door) + inked(box(12, 44, 76, 10), PALETTE.doorDark) + stroke("M36 44V32h28v12", PALETTE.ink, 4) + flat(box(44, 62, 12, 6), PALETTE.steel) + inked("M70 18l10 10-8 8-10-10Z", PALETTE.steel, 2),
  // Hard Hat: the hazard yellow dome, its brim and its ridge.
  hard_hat: inked("M18 66C18 38 82 38 82 66Z", PALETTE.hazard) + inked("M10 66h80v10H10Z", PALETTE.hazard) + stroke("M50 40v26M38 44l4 22M62 44l-4 22", PALETTE.ink, 2.4),
  // Poker Chip: a chip of the dare's table, notched round its edge, his pink in the ring.
  poker_chip: inked(ellipse(50, 50, 36, 36), PALETTE.pink) + stroke("M50 14v12M50 74v12M14 50h12M74 50h12M25 25l8 8M67 67l8 8M75 25l-8 8M33 67l-8 8", PALETTE.paper, 5) + inked(ellipse(50, 50, 20, 20), PALETTE.paper, 2) + flat(ellipse(50, 50, 6, 6), PALETTE.pink),
  // Gift Bag: a paper bag, its rope handles and the tissue out of its top.
  gift_bag: stroke("M36 36C36 18 48 18 48 36M52 36C52 18 64 18 64 36", PALETTE.ink, 3) + inked("M22 36h56l-4 54H26Z", PALETTE.lilac) + inked("M34 36l8-14 8 10 8-12 8 16Z", PALETTE.paper, 2),
  // Donation Box: a box with a slot in its lid and a coin going in.
  donation_box: inked(box(18, 44, 64, 46), PALETTE.sage) + inked("M18 44l10-10h64l-10 10Z", PALETTE.wallDark) + flat(box(42, 38, 20, 3), PALETTE.ink) + inked(ellipse(52, 22, 10, 10), PALETTE.lemon, 2) + stroke("M40 62h20M40 72h20", PALETTE.ink, 2),
  // Snack Bag: a crinkled bag of crisps, sealed at both ends.
  snack_bag: inked("M24 14h52l-4 8 4 8-4 50 4 8H24l4-8-4-50 4-8Z", PALETTE.hazard) + stroke("M24 22h52M24 80h52", PALETTE.ink, 2) + inked(ellipse(50, 52, 14, 10), PALETTE.creamLight, 2),
  // Clipboard: a board, its steel clip and the lines of a form.
  clipboard: inked(box(20, 16, 60, 78), PALETTE.door) + inked(box(28, 26, 44, 60), PALETTE.paper, 2) + inked(box(38, 10, 24, 12), PALETTE.steel) + stroke("M34 40h32M34 50h32M34 60h24M34 70h28", PALETTE.steelDark, 2.4),
  // Night-Vision Camera: a camera's body and its wide lens glowing green.
  night_vision: inked(box(12, 34, 56, 40), PALETTE.steelDark) + inked("M68 40l20-8v44l-20-8Z", PALETTE.steel) + inked(ellipse(40, 54, 14, 14), PALETTE.ink) + flat(ellipse(40, 54, 9, 9), PALETTE.green) + flat(ellipse(37, 51, 3, 3), PALETTE.wall) + inked(box(20, 24, 16, 10), PALETTE.steel, 2),
  // Whistle: a whistle's barrel, its mouthpiece and the ring for its cord.
  whistle: inked("M30 40h44v12H54a22 22 0 1 1-24-12Z", PALETTE.steel) + flat(ellipse(32, 62, 7, 7), PALETTE.ink) + inked(box(70, 40, 18, 12), PALETTE.steelDark, 2) + stroke("M22 34a8 8 0 1 1 10-6", PALETTE.ink, 3),
  // Laugh Track: a cassette tape, its two reels and its label.
  laugh_track: inked(box(10, 26, 80, 50), PALETTE.steelDark) + inked(box(18, 32, 64, 22), PALETTE.creamLight, 2) + inked(ellipse(34, 60, 7, 7), PALETTE.paper, 2) + inked(ellipse(66, 60, 7, 7), PALETTE.paper, 2) + stroke("M28 40h44", PALETTE.pink, 3),
  // Catch and Release: a butterfly net on its pole.
  catch_release: stroke("M14 90L48 54", PALETTE.ink, 6) + stroke("M14 90L48 54", PALETTE.door, 3) + inked(ellipse(64, 36, 24, 20), PALETTE.creamLight) + stroke("M48 28l30 20M52 46l26-24M64 16v40", PALETTE.steel, 2),
  // Foam Finger: a big foam hand pointing across, a number one on its cuff.
  foam_finger: inked("M10 50h30V38h46c6 0 6 10 0 10H58v10h12c5 0 5 8 0 8H58v8H40V72H10Z", PALETTE.tile) + stroke("M22 56v10", PALETTE.ink, 3),
  // Velvet Rope: two brass posts and the rope sagging between them.
  velvet_rope: inked(box(14, 30, 10, 60), PALETTE.lemon) + inked(box(76, 30, 10, 60), PALETTE.lemon) + inked(ellipse(19, 26, 8, 6), PALETTE.lemon) + inked(ellipse(81, 26, 8, 6), PALETTE.lemon) + stroke("M24 38C40 66 60 66 76 38", PALETTE.ink, 9) + stroke("M24 38C40 66 60 66 76 38", PALETTE.dusk, 5),
  // Name Tags: a tag with its coloured band and a written name.
  name_tags: inked(box(12, 26, 76, 52), PALETTE.paper) + inked(box(12, 26, 76, 16), PALETTE.door) + stroke("M24 60c6-10 10 6 16-4s10 6 16-2 8 4 14 0", PALETTE.ink, 3),
  // Folding Chairs: a folding chair seen from its side, its legs crossed.
  folding_chairs: stroke("M30 14v44M30 58l36 32M66 58L30 90", PALETTE.ink, 7) + stroke("M30 14v44M30 58l36 32M66 58L30 90", PALETTE.steel, 4) + inked(box(28, 52, 44, 8), PALETTE.door),
  // Gaffer Tape: a roll of tape on its side, its hole, and a strip pulled off along the floor, its end torn.
  gaffer: inked("M40 66h42l4 4-4 4 4 4-4 4H40Z", PALETTE.steelDark, 2) + inked(ellipse(40, 48, 30, 30), PALETTE.steelDark) + inked(ellipse(40, 48, 13, 13), PALETTE.paper),
  // The Tally Wall: a stretch of the block's wall, his chalk tally on it.
  tally_wall: inked(box(8, 14, 84, 72), PALETTE.wall) + stroke("M8 38h84M8 62h84M30 14v24M66 14v24M48 38v24M20 62v24M76 62v24", PALETTE.wallDark, 2) + chalk("M22 44v14M30 44v14M38 44v14M46 44v14M18 54L50 46", 3),
  // Prop Box: a crate open at its top, a mask and a cane out of it.
  prop_box: inked(box(14, 50, 72, 40), PALETTE.cream) + stroke("M14 70h72M38 50v40M62 50v40", PALETTE.ink, 2) + inked("M28 50C26 30 50 28 50 42C50 28 74 30 72 50Z", PALETTE.lilac) + flat(ellipse(40, 42, 4, 3), PALETTE.ink) + flat(ellipse(60, 42, 4, 3), PALETTE.ink) + stroke("M80 50V14q0-6 6-6", PALETTE.ink, 3),
  // Sticky Note: a square note in the highlighter's yellow, its corner curled.
  sticky_note: inked("M16 16h68v52L68 84H16Z", PALETTE.highlight) + inked("M84 68L68 84V68Z", PALETTE.hazard, 2) + stroke("M26 34h44M26 46h36M26 58h28", PALETTE.grease, 2.4),
  // Teleprompter: a screen on its stand with lines of words, the glass leaning over it.
  teleprompter: inked(box(14, 18, 72, 46), PALETTE.night) + stroke("M24 30h52M24 40h44M24 50h48", PALETTE.paper, 3) + stroke("M50 64v20M34 90h32", PALETTE.ink, 4) + stroke("M14 18L30 4h56L86 18", PALETTE.tileLight, 2),
  // Studio Audience: two rows of heads in their seats.
  studio_audience: [20, 40, 60, 80].map((x) => inked(ellipse(x, 34, 8, 8), PALETTE.creamLight, 2)).join("") + inked(box(8, 44, 84, 12), PALETTE.door, 2) + [30, 50, 70].map((x) => inked(ellipse(x, 66, 9, 9), PALETTE.cream, 2)).join("") + inked(box(8, 76, 84, 14), PALETTE.doorDark, 2),
  // Echo Chamber: a sound and its echoes, ring after ring off one wall.
  echo_chamber: inked(box(8, 12, 12, 76), PALETTE.steel) + stroke("M30 38a14 14 0 0 1 0 24M42 28a28 28 0 0 1 0 44M54 18a42 42 0 0 1 0 64M66 10a56 56 0 0 1 0 80", PALETTE.ink, 3),
  // Night Light: a small dome plugged into the wall, its glow round it.
  night_light: flat(ellipse(50, 48, 40, 40), PALETTE.creamLight) + inked(box(36, 70, 28, 14), PALETTE.steel) + inked("M28 70C28 34 72 34 72 70Z", PALETTE.lemon) + stroke("M44 84v8M56 84v8", PALETTE.ink, 3),
  // Blackout Curtains: a window of night with its heavy curtains drawn almost to.
  blackout: inked(box(16, 16, 68, 74), PALETTE.night) + flat(ellipse(58, 34, 6, 6), PALETTE.paper) + inked("M10 10h40c-6 30-6 54 0 84H10Z", PALETTE.dusk) + inked("M90 10H58c4 30 4 54 0 84h32Z", PALETTE.dusk) + stroke("M8 10h84", PALETTE.ink, 4),
  // Collector's Shelf: a shelf of three things each on its own stand.
  collector_shelf: inked(box(8, 64, 84, 8), PALETTE.door) + stroke("M16 72v18M84 72v18", PALETTE.ink, 4) + inked("M18 64l8-22 8 22Z", PALETTE.lilac) + inked(ellipse(50, 54, 9, 10), PALETTE.tile) + inked(box(66, 40, 16, 24), PALETTE.lemon),
  // The Prize Wheel: a wheel of coloured slices and its pointer at the top.
  prize_wheel: inked(ellipse(50, 54, 38, 38), PALETTE.paper) + flat("M50 54L50 16A38 38 0 0 1 83 35Z", PALETTE.pink) + flat("M50 54L83 73A38 38 0 0 1 50 92Z", PALETTE.tile) + flat("M50 54L17 73A38 38 0 0 1 17 35Z", PALETTE.lemon) + stroke("M50 16v76M17 35l66 38M83 35L17 73", PALETTE.ink, 2) + inked("M44 4h12l-6 14Z", PALETTE.steelDark, 2),
  // Turnstile: its post and three arms.
  turnstile: inked(box(40, 40, 20, 52), PALETTE.steel) + stroke("M50 46L18 34M50 46l32-12M50 46v-34", PALETTE.ink, 7) + stroke("M50 46L18 34M50 46l32-12M50 46v-34", PALETTE.steel, 4) + inked(ellipse(50, 46, 7, 7), PALETTE.steelDark, 2),
  // Reading Glasses: a pair of round lenses on their bridge and arms.
  reading_glasses: inked(ellipse(30, 54, 16, 14), PALETTE.creamLight) + inked(ellipse(70, 54, 16, 14), PALETTE.creamLight) + stroke("M46 52q4-6 8 0M14 50L6 36M86 50l8-14", PALETTE.ink, 3),
  // Second Camera: a camcorder on its three legs, the second at his shoulder.
  second_camera: inked(box(18, 22, 50, 30), PALETTE.creamLight) + inked("M68 28l18-8v34l-18-8Z", PALETTE.steel) + inked(ellipse(30, 30, 5, 5), PALETTE.pink, 2) + stroke("M42 52L26 92M42 52v40M42 52l16 40", PALETTE.ink, 3),
  // The Seeker's Lamp: a torch and the cone of its beam.
  seekers_lamp: flat("M54 40L96 16V84L54 60Z", PALETTE.highlight) + inked("M8 42h32l14-8v32l-14-8H8Z", PALETTE.steelDark) + inked(box(44, 36, 10, 28), PALETTE.steel, 2),
  // Clown Car: a little car, too many heads in it.
  clown_car: [30, 42, 54, 66].map((x, i) => inked(ellipse(x, 38 - (i % 2) * 6, 7, 7), PALETTE.creamLight, 2)).join("") + inked("M10 70V52h20l8-10h28l10 10h14v18Z", PALETTE.lilac) + inked(ellipse(28, 72, 9, 9), PALETTE.ink) + inked(ellipse(72, 72, 9, 9), PALETTE.ink),
  // Running Commentary: a desk microphone on its stand.
  commentary: inked("M38 14h24v34a12 12 0 0 1-24 0Z", PALETTE.steel) + stroke("M38 26h24M38 36h24", PALETTE.steelDark, 2) + stroke("M30 42a20 20 0 0 0 40 0M50 62v18", PALETTE.ink, 3) + inked(box(30, 80, 40, 8), PALETTE.steelDark),
  // Late Checkout: a hotel door hanger.
  late_checkout: inked("M30 8h40v84H30Z", PALETTE.cream) + flat(ellipse(50, 22, 8, 8), PALETTE.paper) + stroke(ellipse(50, 22, 8, 8), PALETTE.ink, 2) + stroke("M38 46h24M38 56h24M38 66h16", PALETTE.door, 3) + stroke("M58 22h12", PALETTE.ink, 2),
  // Prize Budget: a piggy bank, its slot and a coin.
  prize_budget: inked(ellipse(48, 58, 32, 24), PALETTE.lilac) + inked(ellipse(82, 58, 8, 8), PALETTE.lilacDark, 2) + stroke("M30 80v10M62 80v10M34 36l-6-10 12 4", PALETTE.ink, 4) + flat(box(40, 34, 16, 3), PALETTE.ink) + inked(ellipse(48, 18, 8, 8), PALETTE.lemon, 2) + flat(ellipse(64, 50, 3, 3), PALETTE.ink),
  // Found Footage: a video tape, its window and its two spools.
  found_footage: inked(box(8, 28, 84, 46), PALETTE.ink) + inked(box(28, 36, 44, 18), PALETTE.grey, 2) + inked(ellipse(38, 45, 6, 6), PALETTE.paper, 2) + inked(ellipse(62, 45, 6, 6), PALETTE.paper, 2) + inked(box(16, 60, 68, 8), PALETTE.creamLight, 2),
  // Clearance Sale: a price tag on its string, its old price struck through.
  clearance: inked("M30 20h44l16 16v44H30L14 50Z", PALETTE.highlight) + inked(ellipse(28, 50, 5, 5), PALETTE.paper, 2) + stroke("M46 42h28M46 58h28", PALETTE.ink, 3) + stroke("M44 64L76 36", PALETTE.grease, 3) + stroke("M23 50C14 40 8 30 10 18", PALETTE.ink, 2),
  // Feedback Loop: a speaker and the loop its sound comes back round on.
  feedback_loop: inked(box(10, 30, 30, 40), PALETTE.steelDark) + inked(ellipse(25, 50, 10, 10), PALETTE.steel) + stroke("M46 50C46 18 92 18 92 50C92 82 46 82 46 64", PALETTE.ink, 4) + inked("M40 58l6 12 8-10Z", PALETTE.ink, 2),
  // Everything Must Go: a sale board on its stake, every line of it shouting.
  must_go: inked(box(10, 14, 80, 48), PALETTE.hazard) + stroke("M50 62v32", PALETTE.ink, 6) + stroke("M20 30h40M20 44h52", PALETTE.ink, 4) + inked(box(70, 22, 10, 16), PALETTE.paper, 2),
};

/** The cup a trophy with no drawing of its own takes. */
const CUP = inked("M30 16h40v18a20 20 0 0 1-40 0Z", PALETTE.steel) + stroke("M30 22H20a10 10 0 0 0 10 16M70 22h10a10 10 0 0 1-10 16", PALETTE.ink, 3) + inked("M46 54h8v14h-8Z", PALETTE.steel) + inked("M32 68h36v12H32Z", PALETTE.steelDark) + inked("M50 64L40 80L50 76L60 80Z", PALETTE.pink, 2);

/** A trophy not painted yet, as the object it is named for (`TROPHY_DRAWN`), else a cup. */
function trophy(key: string): Drawn {
  const body = TROPHY_DRAWN[key.slice("relic/".length).replace(/^beast_/, "")] ?? CUP;
  return (size) => svg(size, body, "0 0 100 100", "xMidYMid meet");
}

/** Anything else: a framed box with a diagonal, so a missing picture is plain to see. */
const missing: Drawn = (size) => svg(size, inked(box(1, 1, size.w - 2, size.h - 2), PALETTE.creamLight, 2) + stroke(`M0 0L${n(size.w)} ${n(size.h)}`, PALETTE.ink, 1));

// ---- what the fight lays over its figures -----------------------------------------------------------------------------

/** His chalk tally of `n` in fives, laid in as many rows as fit `size` with the largest marks. */
function tallyBody(count: number, size: Size, w: number): string {
  if (count <= 0) return "";
  const groups = Math.ceil(count / 5);
  let best = { rows: 1, s: 0 };
  for (let rows = 1; rows <= groups; rows++) {
    const cols = Math.ceil(groups / rows);
    const s = Math.min(size.w / (cols * 1.15), size.h / (rows * 1.2));
    if (s > best.s) best = { rows, s };
  }
  const cols = Math.ceil(groups / best.rows);
  const s = best.s;
  const lw = Math.max(1, Math.min(w, s * 0.14));
  let out = "";
  for (let i = 0; i < count; i++) {
    const g = Math.floor(i / 5);
    const k = i % 5;
    const gx = (g % cols) * s * 1.15 + s * 0.1;
    const gy = Math.floor(g / cols) * s * 1.2 + s * 0.1;
    if (k < 4) out += chalk(`M${n(gx + s * (0.12 + k * 0.22))} ${n(gy)}l${n(-s * 0.06)} ${n(s)}`, lw);
    else out += chalk(`M${n(gx - s * 0.04)} ${n(gy + s * 0.72)}L${n(gx + s * 0.86)} ${n(gy + s * 0.2)}`, lw);
  }
  return out;
}

const tally = (count: number): Drawn => (size) => svg(size, tallyBody(count, size, Math.max(2, Math.min(size.w, size.h) * 0.08)), `0 0 ${n(size.w)} ${n(size.h)}`, "xMidYMid meet");

/**
 * Whether a figure's caged pose is painted: its `defeat`, the thing sat in its own cage (packet section 9). A stand-in, and
 * a picture whose defeat is not painted yet, lean their idle for it, which stands in the room like a fighter.
 */
export const cagePainted = (key: string): boolean => figureUrl(key, "defeat") !== null;

/**
 * A shut cell as the story's pictures draw it, in their ink line (a fight's is in steel, skin/cage.ts): drawn over a caught figure whose caged pose is not painted (packet section 9: a flat steel base, a flat
 * steel top, four thick upright bars, one ink line round every part, his pink paper tag on a string; never mesh across a
 * figure). Regression (the lookers, T7 r1 p1, 2026-12-11): the Office Chair shut in stood in the room like a fighter,
 * with no cage and no tag, since its stand-in has no caged pose.
 */
const cell: Drawn = (size) => {
  const { w, h } = size;
  // A cell of three is wide, its bars no thicker than a cell of one's: they stood before what is in it (2026-12-22).
  const lw = Math.max(1.5, Math.min(w, h) * 0.014);
  const rail = Math.max(5, h * 0.07);
  const bar = Math.max(5, Math.min(w * 0.075, h * 0.085));
  const top = inked(box(lw, lw, w - 2 * lw, rail), PALETTE.steel, lw);
  const base = inked(box(lw, h - rail - lw, w - 2 * lw, rail), PALETTE.steelDark, lw);
  const bars = [0.1, 0.37, 0.63, 0.9].map((f) => inked(box(w * f - bar / 2, rail + lw, bar, h - 2 * rail - 2 * lw), PALETTE.steel, lw)).join("");
  const sx = w * 0.9;
  const string = stroke(`M${n(sx)} ${n(rail + lw)}L${n(sx + w * 0.02)} ${n(rail + h * 0.12)}`, PALETTE.ink, Math.max(1, lw * 0.7));
  const tag = inked(poly([[sx - w * 0.05, rail + h * 0.12], [sx + w * 0.09, rail + h * 0.12], [sx + w * 0.09, rail + h * 0.22], [sx - w * 0.05, rail + h * 0.22]]), PALETTE.pink, lw);
  return svg(size, bars + top + base + string + tag, `0 0 ${n(w)} ${n(h)}`, "none");
};

/**
 * The Doorman's own key in the lock of the cell he was shut in, from inside, in his white glove, over the cell (`cell`):
 * `into` the lock, 0 to 1, and `turned` in it.
 */
const hisKey = (size: Size, o: { readonly into: number; readonly turned: number }): string => {
  const { w, h } = size;
  if (o.into <= 0) return "";
  const u = Math.min(w, h * 0.8), lw = Math.max(1.5, u * 0.014);
  const [x, y] = [w * 0.9 - 0.24 * u * (1 - o.into), h * 0.56];
  const at = (dx: number, dy: number): readonly [number, number] => [x + dx * u, y + dy * u];
  const lock = steel.lock(w * 0.9 - 0.075 * u, y - 0.085 * u, 0.15 * u, 0.17 * u);
  const round = (dx: number, dy: number, r: number): string => { const [a, b] = at(dx, dy); return `M${n(a - r * u)} ${n(b)}a${n(r * u)} ${n(r * u)} 0 1 0 ${n(2 * r * u)} 0a${n(r * u)} ${n(r * u)} 0 1 0 ${n(-2 * r * u)} 0Z`; };
  // It turns over in the lock: its teeth, down, come up.
  const side = Math.cos(Math.PI * o.turned);
  const teeth = [-0.075, -0.03].map((dx) => inked(poly([at(dx, 0), at(dx + 0.03, 0), at(dx + 0.03, 0.075 * side), at(dx, 0.075 * side)]), PALETTE.lemon, lw)).join("");
  const shaft = inked(box(at(-0.26, -0.016)[0], at(0, -0.016)[1], 0.27 * u, 0.032 * u), PALETTE.lemon, lw);
  const bow = inked(`${round(-0.33, 0, 0.085)}${round(-0.33, 0, 0.042)}`, PALETTE.lemon, lw).replace("<path ", '<path fill-rule="evenodd" ');
  const glove = [[-0.47, 0.02, 0.085], [-0.4, -0.035, 0.034], [-0.385, 0.012, 0.034], [-0.4, 0.056, 0.032]].map(([dx, dy, r]) => inked(round(dx!, dy! * (0.6 + 0.4 * side), r!), PALETTE.paper, lw)).join("");
  return svg(size, lock + teeth + shaft + bow + glove, `0 0 ${n(w)} ${n(h)}`, "none");
};

/** Bits of his livery as it gives way: cloth in its two reds, and its gold buttons. */
const LIVERY = ["#BF173B", "#8C1234", "#BF173B", "#FFCB45"] as const;

/**
 * The Doorman's cell with its whole front swung out on its hinge at the left (`open`, 0 to 1): its two posts, base and top
 * stay, and nothing is before him. `apart` ms into his change: it bows out round him, lets go at `GIVES_WAY`, every part
 * its own way, and his livery flies off him in bits.
 */
const ownCell = (size: Size, o: { readonly open: number; readonly apart?: number }): string => {
  const { w, h } = size;
  const lw = Math.max(1.5, Math.min(w, h) * 0.014);
  const rail = Math.max(5, h * 0.07), bar = Math.max(5, Math.min(w * 0.075, h * 0.085));
  const ms = o.apart ?? 0;
  const bow = Math.min(1, ms / GIVES_WAY) ** 2, flown = Math.max(0, ms - GIVES_WAY) / 1000;
  const fades = (from: number, to: number, at: number): number => 1 - Math.min(1, Math.max(0, (at - from) / (to - from)));
  /** One part, flying `x` and `y` of the cell's own size a second and turning `deg`, once it has let go. */
  const part = (d: string, x: number, y: number, deg: number, about: readonly [number, number], falls = 3.4): string =>
    flown === 0 ? d : `<g opacity="${n(fades(0.42, 0.72, flown))}" transform="translate(${n(x * flown * w)} ${n((y * flown + falls * flown * flown) * h)}) rotate(${n(deg * flown)} ${n(about[0])} ${n(about[1])})">${d}</g>`;
  const post = (f: number, out: number): string => {
    return steel.bar(w * f, rail / 2, h - rail / 2, bar, 0.18 * w * out * bow);
  };
  const up = 0.12 * h * bow, held = rail * 0.17;
  const top = steel.top(1, w - 1, rail / 2 + 1, rail, up) + [0.1, 0.9].map((f) => steel.rivet(w * f, rail / 2 + 1 - up * 4 * f * (1 - f), held)).join("");
  const foot = (from: number, to: number): string => steel.foot(from, to, h - rail / 2 - 1, rail);
  const base = flown === 0 ? foot(1, w - 1) + [0.1, 0.9].map((f) => steel.rivet(w * f, h - rail / 2 - 1, held)).join("") : part(foot(1, w / 2), -0.9, 0, -30, [lw, h], 0) + part(foot(w / 2, w - 1), 0.9, 0, 30, [w, h], 0);
  // The front, seen from before it: past edge on, its far end nearer and so taller.
  const angle = o.open * 2.1, cos = Math.cos(angle), sin = Math.sin(angle), mid = h / 2, long = 0.8 * w;
  const at = (u: number, y: number): readonly [number, number] => [w * 0.1 + cos * long * u, mid + (y - mid) * (1 + 0.2 * sin * u)];
  const [y0, y1] = [rail + lw, h - rail - lw];
  // Its bars are round, and so as wide from every side.
  const upright = (u: number): string => steel.bar(at(u, y0)[0], at(u, y0)[1], at(u, y1)[1], bar * (1 + 0.2 * sin * u));
  const across = (y: number): string => steel.across(at(0, y), at(1, y), rail * 0.6);
  const [lx, ly] = at(1, mid);
  const front = across(y0 + rail * 0.3) + across(y1 - rail * 0.3) + [0.3375, 0.6625, 1].map(upright).join("") + steel.lock(lx - bar * 0.75, ly, bar * 1.5, 0.14 * h);
  const tag = steel.tag(w * 0.9, rail, w, h);
  const cell = (flown === 0 ? steel.shadow(w / 2, h - rail * 0.4, w * 0.5, rail * 0.8) : "") + part(post(0.1, -1), -1.5, -1.3, -330, [w * 0.1, mid]) + part(post(0.9, 1), 1.7, -1.4, 380, [w * 0.9, mid]) + base + part(top + tag, 0.35, -2.5, 170, [w / 2, rail]) + part(front, -2, -0.9, -240, at(0.5, mid));
  // It goes off him all over at once, and comes down.
  const s = ms / 1000, u = Math.min(w, h);
  const cloth = o.apart === undefined || s >= 1 ? "" : Array.from({ length: 34 }, (_, i) => {
    const way = i * 2.4, far = 0.6 + ((i * 7) % 10) / 9;
    const x = w / 2 + (0.16 * Math.cos(way * 3) + 1.15 * far * Math.cos(way) * s) * u, y = h * 0.5 + (0.26 * Math.sin(way * 3) + (1.05 * far * Math.sin(way) - 0.7) * s + 1.9 * s * s) * u;
    const ink = LIVERY[i % LIVERY.length]!, button = ink === LIVERY[3], r = u * (button ? 0.026 : 0.05 + 0.012 * (i % 5));
    const d = button ? ellipse(0, 0, r, r * Math.max(0.25, Math.abs(Math.cos(way + 9 * s)))) : poly([[-r, -0.7 * r], [0.1 * r, -r], [r, -0.5 * r], [0.7 * r, 0.2 * r], [r, 0.9 * r], [-0.2 * r, 0.6 * r], [-0.8 * r, r]]);
    return `<g opacity="${n(fades(0.6, 1, s))}" transform="translate(${n(x)} ${n(y)}) rotate(${n(way * 57 + 500 * s * (i % 2 === 0 ? 1 : -1))})">${inked(d, ink, lw * 0.7)}</g>`;
  }).join("");
  return svg(size, `<g data-cage="own">${cell}${cloth}</g>`, `0 0 ${n(w)} ${n(h)}`, "none", true);
};

/** The star that goes off behind what a full cage pays (pay.tsx `CountPay`): his pink, in the one ink line. */
const star: Drawn = (size) => {
  const r = Math.min(size.w, size.h) / 2;
  const points = Array.from({ length: 24 }, (_, i): readonly [number, number] => { const far = i % 2 === 0 ? 0.97 : 0.62, a = (i * Math.PI) / 12; return [r + r * far * Math.cos(a), r + r * far * Math.sin(a)]; });
  return svg(size, inked(poly(points), PALETTE.pink, 3));
};

/**
 * His camera set down in the room, pointed at him (packet section 2, "His camera": the Site's cream bullet camera on the
 * stub of its bracket; story 5.4, "set down while he fights"): the fight reads as his video at a glance (LN18, LN26). A
 * cream body, round at its edges, with one highlight, its lens of night blue toward screen-right, where he stands from the
 * floor at his left, the bracket's stub and foot plate of the cage's steel. No light and no dot on it (section 2: nothing red); the red light is the picture's own, at its corner (finder.tsx, 2026-12-23).
 */
const camera: Drawn = (size) => {
  const slab = (x: number, y: number, w: number, h: number, r: number, ink: string): string => flat(`M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${2 * r - w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2 * r - h}a${r} ${r} 0 0 1 ${r} ${-r}Z`, ink);
  const stands = steel.shadow(72, 83, 34, 4.5) + steel.bar(72, 54, 78, 15) + steel.foot(45, 99, 79, 10);
  const hood = slab(7, 17, 34, 35, 10, "#7f7562") + slab(8, 17.5, 33, 31, 10, "#c9bb97") + slab(11, 18.5, 28, 14, 7, PALETTE.cream);
  const lens = flat(ellipse(16.5, 34.5, 10, 13), "#0c1430") + flat(ellipse(16, 34.5, 7.6, 10.4), PALETTE.night) + flat(ellipse(15.6, 38, 5.2, 5.6), PALETTE.nightLight) + flat(ellipse(18, 29, 2.4, 3.4), "#ffffff");
  const body = slab(28, 9, 87, 50, 14, "#7f7562") + slab(29, 9.5, 85, 45.5, 13.5, "#cdbf9a") + slab(30.5, 10, 82, 35, 13, PALETTE.cream) + slab(35, 12.5, 73, 15, 7.5, PALETTE.creamLight) + slab(50, 15, 48, 4, 2, "#ffffff");
  return svg(size, `<g transform="translate(120 0) scale(-1 1)">${stands + hood + body + lens}</g>`, "0 0 120 88", "xMidYMax meet");
};

/** The Cardboard Box's front, its two side flaps folded out, drawn over the cards that stand in it (fight.tsx `CardBox`). */
const cardBox: Drawn = (size) => {
  const flaps = inked("M8 12L0 2L13 2L20 12Z", PALETTE.creamLight, 2.4) + inked("M52 12L60 2L47 2L40 12Z", PALETTE.creamLight, 2.4);
  return svg(size, flaps + inked(box(8, 12, 44, 26), PALETTE.cream, 2.4) + flat(box(27, 13.2, 6, 5), PALETTE.creamLight), "-1 0 62 40", "xMidYMax meet");
};

// ---- the tables -------------------------------------------------------------------------------------------------------

// ---- what the later acts name with no picture of their own, on the nearest the game has (G2; LN193, LN200) -----------

const plainName = (s: string): string => s.trim().toLowerCase().replace(/^the\s+/, "");

/**
 * The figure each of the story's people with no picture stands in as, by their role in the bible's cast, found by the
 * later acts' bosses' ids (acts.ts `BOSSES_LATER`) or by their enemy's name:
 * - O-5, the Director (art/tables.ts `beast_boss_2`), drawn in code (`director`) and built in 3D in skin/o5.ts;
 * - SCP-3125 as a smudge in the flat illustrations and a hand of five in the 3D cast.
 */
export const ROLE_ART: Readonly<Record<string, string>> = { "boss-2": DIRECTOR, "boss-3": SMUDGE, villain: PORTER };

/**
 * The figure a case's Scene that acts stands as, by its name. None acts now: A4 r3 (2026-12-21, LN696), the Doorman, in
 * the Porter's place, is fought at the front gate, and stands as the Porter's figure did (`ROLE_ART.villain`).
 */
export const SCENE_ART: Readonly<Record<string, string>> = {};

/** The later acts' bosses by their ids (acts.ts `BOSSES_LATER`); an enemy of another id is found by its name. */
const ROLE_OF_ENEMY: Readonly<Record<string, string>> = { [BOSSES_LATER.enemies.director]: "boss-2", [BOSSES_LATER.enemies.scp3125]: "boss-3", [BOSSES_LATER.enemies.doorman]: "villain" };

/**
 * The figure a thing with no picture of its own stands in as: its role's (`ROLE_ART`), found by its id or its name in the
 * bible's cast. Null for any other: it is drawn by its own key, a silhouette until the style paints it.
 */
function stoodIn(enemy: string): string | null {
  const def = (pack.content.enemies as Readonly<Record<string, { readonly name: string } | undefined>>)[enemy];
  const name = def === undefined ? null : plainName(def.name);
  const role = ROLE_OF_ENEMY[enemy] ?? (name === null ? undefined : story.cast.find((c) => plainName(c.name) === name)?.id);
  return role === undefined ? null : (ROLE_ART[role] ?? null);
}

/** Each later act's ground (packet section 6): the style's plates of the Offices and the Yard. */
export const ACT_PLATE: Readonly<Record<number, string>> = { 2: "bg/offices/filing", 3: "bg/yard/gate" };

/** A later act's case's ground by its act, where the style has the act's plate; null for Act 1's (the cells). */
function actPlateOf(caseId: string): string | null {
  const c = (pack.content.cases as Readonly<Record<string, { readonly act: number } | undefined>>)[caseId];
  const plate = c === undefined ? undefined : ACT_PLATE[c.act];
  return plate === undefined || FINALS[plate.replaceAll("/", ".")] === undefined ? null : plate;
}

/** A stand-in the later acts draw, and the picture or drawing it stands on (the report's list, for G3 and the 3D redo). */
export type StandIn = { readonly key: string; readonly on: string };

/**
 * Every stand-in the acts draw, read off the pack: the later acts' plans; the pictures of their row scenes and of every
 * act's seams and ending (`MapRules.scenes`, `ActDef.closing`, `opening`, `ending`); the end card and his own reading;
 * the figures of the things with no picture of their own, and the grounds of the later acts' cases.
 */
export function standIns(): readonly StandIn[] {
  const g = pack;
  type Slots = readonly (readonly { readonly panel: string }[])[] | undefined;
  const panels = (slots: Slots): string[] => (slots ?? []).flatMap((slot) => slot.map((c) => c.panel));
  const rows = (g.content.map?.scenes ?? []).filter((r) => r.act >= 2).flatMap((r) => panels(r.panels));
  const seams = g.content.acts.flatMap((a) => [...panels(a.closing), ...panels(a.opening), ...panels(a.ending)]);
  const pictures = [...new Set([...rows, ...seams])];
  // A thing is painted when its art id has a final (A4 r3: the Grey Man has an art id and no picture yet, LN710).
  const painted = new Set<string>(Object.values(THING_ART).filter((id) => FINALS[`char.${id}.idle`] !== undefined));
  const enemies = Object.keys(g.content.enemies).filter((e) => !painted.has(e));
  const cases = Object.values(g.content.cases)
    .filter((c) => c.act >= 2)
    .map((c) => c.id as string);
  return [
    ...[2, 3].map((a) => ({ key: ART.plan(a), on: `the plan drawn in code, sheet ${a} of 3` })),
    ...pictures.filter((key) => WHOLES[key] === undefined).map((key) => ({ key, on: REDRAWN[key]?.painting ?? groundOf(sceneOf(key)) ?? "the Deep Cells' hall drawn in code" })),
    ...[{ key: ART.endCard, on: "bg.block.home" }, { key: ART.reading, on: "bg.offices.filing" }].filter((x) => WHOLES[x.key] === undefined),
    ...enemies.map((e) => ({ key: `enemy/${e}`, on: look.figureArt(e) })),
    ...cases.map((c) => ({ key: `backdrop of ${c}`, on: look.backdrop(c) })),
  ];
}

/** The flat plate a fight stands before where the 3D cannot be: its room's, or its act's hall for a room that has none (the Old Wing, the later acts' rooms). */
const plateOf = (key: string): string => (FINALS[key.replaceAll("/", ".")] !== undefined || roomNamed(key) === null ? key : (actPlateOf(Object.keys(ROOMS).find((c) => roomOf(c) === key) ?? "") ?? ART.hall));
const drawnBackdrop = (key: string): Drawn => (key === ART.title ? titleSoft : key === CONTAINMENT ? drawnRoom : hall(key.replace(/\W/g, "-")));

/** What a card's picture stands on until it is drawn (skin/stills.ts), a scare's hot and any other's cool, as its own ground will be. */
export const pictureGround = (card: string): Drawn => ({ w, h }) => {
  const scare = (pack.content.cards as Readonly<Record<string, { readonly type: string } | undefined>>)[kindId(card as KindKey)]?.type === "attack";
  return svg({ w, h }, flat(box(0, 0, w, h), scare ? PALETTE.lemon : PALETTE.pool) + (scare ? flat(ellipse(0.8 * w, 0.5 * h, 0.4 * h, 0.4 * h), PALETTE.creamLight) : flat(box(0, 0.76 * h, w, 0.24 * h), PALETTE.tile)));
};

/** The art table with these pages painted whole: the game's own has every one there is a file of. */
export const artWith = (wholes: Wholes): ArtTable => ({
  picture: (key) => (key === ART.title ? titleHall : REDRAWN[key] !== undefined || wholes[key] !== undefined ? null : (FINALS[plateOf(key).replaceAll("/", ".")] ?? drawnPicture(key))),
  figure: figureUrl,
  hero: HERO_ART,
  standIn: (key) => {
    if (key === "hero" || key.startsWith("enemy/") || fallenRoleOf(key) !== null) return silhouette(key);
    if (key.startsWith("bg/")) return drawnBackdrop(key);
    const act = /^map\/act(\d+)$/.exec(key);
    if (act !== null) return plan(Number(act[1]));
    if (key === ART.face) return face;
    if (key.startsWith("panel/") || key.startsWith("scene/")) return panel(key, wholes);
    if (key.startsWith("card/")) return cardStandIn(key);
    if (key.startsWith("relic/")) return trophy(key);
    const pictured = cardPictured(key);
    return pictured === null ? missing : pictureGround(pictured);
  },
});
export const art = artWith(WHOLES);

export const stage: StageTable = {
  renderer: Theatre,
  poses: posesOf,
  // The Beast is lit by a blow, and a thing answers one with its own body (skin/foe-bodies.ts); a caught thing sits in its cage, and the Beast sulks, for the rest of the fight.
  looks: (key) => ({ hit: key.startsWith("enemy/") ? "own" : "flash", defeat: "stays" }),
  // A place's plate where the style kept one, else its hall drawn for the stage's size.
  backdrop: (key) => (FINALS[plateOf(key).replaceAll("/", ".")] !== undefined ? { picture: plateOf(key) } : { drawn: drawnBackdrop(key) }),
  // The floodlight's pale cyan rings on the concrete under whoever acts.
  pool: "rings",
  // The fight's picture stays standing under what a won fight pays (room-behind.tsx), and as a lost run ends (rewind.tsx).
  pages: ["fight", "reward", "service", "ending"],
};

/**
 * The rooms of the Deep Cells that are not the hall, by the piece whose fight stands in it (content/fights.ts), each the
 * style's plate `bg.cells.<room>` (compose/grounds.py `ROOMS`): the laundry's dryers, the boiler room, the showers, the
 * padded cell, the isolation room's blank walls, the room with no door, the deep store's crates, the prize cupboard, the
 * gym's wall bars, the night shift's lockers and Cell Nine's tally. The rest stand in the hall: on the block, down the
 * block, in its cells' doorways. Regression (the three lookers, T7 r5 to r7; LN165): every fight stood in the one
 * corridor, the laundry and Cell Nine too.
 */
export const ROOMS: Readonly<Record<string, string>> = {
  beast_laundry: "laundry",
  beast_barricade: "boiler",
  beast_showers: "showers",
  beast_padded: "padded",
  beast_eyes: "isolation",
  beast_more: "isolation",
  beast_fire_door: "fire_door",
  beast_crates: "crates",
  beast_prizes: "cupboard",
  // 2026-12-22: Lost Property is where the cup came from.
  beast_lost: "cupboard",
  beast_gym: "gym",
  beast_lockers: "lockers",
  beast_cell_nine: "nine",
  // 2026-12-23, asked for so: most fights of a floor stood in the hall, whichever a run opened with too. One of these opens it.
  beast_catcher: "stair",
  beast_drains: "drains",
  beast_wheels: "swing_doors",
  beast_moths: "light_well",
  beast_drain: "own_cell",
  beast_pair: "next_door",
  beast_guards: "corner",
  beast_chairs: "lengthwise",
  beast_coat_rack: "cloakroom",
  beast_room_096: "cube",
  beast_room_1048: "bench",
  beast_third_chair: "ramp",
  beast_a2_quiet_room: "quiet",
  beast_a2_late: "control",
  beast_a2_surgery: "ward",
  beast_a3_radio: "radio",
  beast_a3_machine_room: "levers",
  beast_a3_reptile: "tank",
  beast_a2_filing: "filing",
  beast_a2_canteen: "canteen",
  beast_a2_lift: "goods_lift",
  beast_a2_post: "post_room",
  beast_a2_clockworks: "clockworks",
  beast_a2_rot: "rot",
  beast_feeding: "kitchen",
  beast_lift: "service_lift",
  beast_tenant: "paper_cell",
  beast_wish: "gold_cell",
  beast_mirror: "mirror",
  beast_a3_dogs: "lamp_post",
  beast_a3_fence: "long_legs",
  beast_a3_more: "last_van",
  beast_a3_pole: "flagpole",
  beast_a3_watchtower: "watchtower",
  beast_a3_gatehouse: "gatehouse",
  beast_a2_boss: "brass_lift",
  beast_a3_mask: "curtain",
  beast_a2_nets: "shadow_board",
  beast_a2_rats: "rat_hole",
  beast_a2_copies: "copier",
  beast_a2_overtime: "night_shift",
  beast_a2_mid: "spare_room",
  beast_a2_department: "no_department",
  beast_a3_kept: "scanner",
  beast_boss: "last_wall",
  // 2026-12-23: the wing at the end of the block, for the thing that has been in it ten thousand years.
  beast_years: "old_wing",
  // 2026-12-23, asked for so: the Offices' fights that are told in a place of their own.
  beast_a2_meeting: "meeting",
  beast_a2_lab: "lab",
  beast_a2_lab_last: "lab_last",
  beast_a2_typing: "typing",
  beast_a2_desk: "typing",
  beast_a2_burned: "burned",
  // The Yard's.
  beast_a3_floodlights: "floodlights",
  beast_a3_kennels: "kennels",
  beast_a3_bowls: "kennels",
  beast_a3_storm_drains: "storm_drains",
  beast_a3_dock: "dock",
  // 2026-12-23: the corridor before its chamber, half mopped.
  beast_room_173: "chamber",
};

/**
 * A fight's own room by its place's key, or null for the hall. The stage builds it by that key (skin/rooms/), with a flat
 * plate of it or without.
 */
export function roomOf(caseId: string): string | null {
  const room = ROOMS[caseId];
  return room === undefined ? null : `bg/cells/${room}`;
}

/**
 * Each figure's poses painted off the ground (a jump, a ride in the air), by the art key the stage asks: none in the
 * gloss, whose every pose stands on its feet (the template's slot, kept for the pages that read it).
 */
export const LIFTS: Readonly<Record<string, Readonly<Record<string, number>>>> = {};

/**
 * Act 3's things the style painted before the pool named them, by the key behind `beast_`: each draws the style's figure
 * under the style's id, its kept pictures on the 2D stage and its own figure in the 3D cast (ask A4-act3-cast).
 */
export const STYLE_ART: Readonly<Record<string, string>> = { a3_kennel_dog: "kennel_dog", a3_fence_walker: "fence_walker", a3_runner: "runner" };

/** The Doorman and the style's three Act 3 figures take their heights from the art tables, including the Doorman's door. */
const STYLE_HEIGHT: Readonly<Record<string, number>> = { [PORTER]: 1.09, "enemy/kennel_dog": 0.85, "enemy/fence_walker": 1.05, "enemy/runner": 0.74 };

export const look: Look = {
  figureArt: (enemy) => {
    const key = enemy.startsWith("beast_") ? enemy.slice("beast_".length) : enemy;
    const own = (THING_ART as Readonly<Record<string, string>>)[key] ?? STYLE_ART[key];
    return own !== undefined ? `enemy/${own}` : (stoodIn(enemy) ?? `enemy/${enemy}`);
  },
  // Act 1's fights stand in the Deep Cells' hall, or in the room the story names, where the style has a plate of it;
  // the later acts' on their act's plate until he steps through the open door.
  backdrop: (caseId, stage) =>
    Object.values(BOSSES_LATER.cases.gates).some((c) => c === caseId) && (stage === "part" || stage === "script" || stage === "done")
      ? CONTAINMENT
      : roomOf(caseId) ?? actPlateOf(caseId) ?? ART.hall,
  corridor: (act) => {
    const plate = ACT_PLATE[act];
    return plate === undefined || FINALS[plate.replaceAll("/", ".")] === undefined ? ART.hall : plate;
  },
  cage: (size, bent = { bow: 0, gate: 1 }, bars) => steel.openCage(size, bent, CAGE_BODY, bars),
  hisKey,
  ownCell,
  gate: steel.gate,
  star,
  cell: steel.cell,
  bareCell: steel.bareCell,
  cagePainted: (figure) => cagePainted(figure),
  tally,
  camera,
  cardBox,
};
