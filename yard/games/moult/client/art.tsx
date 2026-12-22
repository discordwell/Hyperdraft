// The template's art table (packages/shell/src/game.ts `ArtTable`): a game with no pictures yet draws a stand-in for
// every key, made in code, the same for a key every time: a figure for the hero and each enemy, a ground and a wall for
// a fight's backdrop, a motif for a card. Its inks are the skin's (skin.tsx `DRAW`). A game names its finals in `FINALS`
// and its hero's id in `HERO_ART`; `picture` and `figure` draw them by the shell's rule (packages/shell/src/art/names.ts
// `callOf`), which the wiring check asks the table by. A key with no final keeps its stand-in.

import type { ArtTable, Drawn, StageTable, Theatre } from "../../../packages/shell/src/game.ts";
import { hashId, pick } from "../../../packages/shell/src/art/seed.ts";
import { DRAW } from "./skin.tsx";

const svg = (w: number, h: number, body: string, box = `0 0 ${w} ${h}`): string => `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w)}" height="${Math.round(h)}" viewBox="${box}" preserveAspectRatio="xMidYMax meet">${body}</svg>`;

/** A standing figure in a 100 by 200 box, its feet at the bottom middle: head, shoulders, body and legs, by the key's hash. */
function figure(key: string, ink: string): Drawn {
  const h = hashId(key);
  const head = pick(h, 1, 13, 19);
  const wide = pick(h, 2, 26, 40);
  const lean = pick(h, 3, -6, 6);
  const body = `<g stroke="${DRAW.ink}" stroke-width="3" stroke-linejoin="round">
<path d="M${50 - wide / 2 + lean} 70 L${50 + wide / 2 + lean} 70 L${50 + wide / 2.6} 140 L${50 - wide / 2.6} 140 Z" fill="${ink}"/>
<path d="M${50 - wide / 3} 140 L${44} 198 L${36} 198 Z M${50 + wide / 3} 140 L${56} 198 L${64} 198 Z" fill="${ink}"/>
<circle cx="${50 + lean}" cy="${70 - head - 4}" r="${head}" fill="${ink}"/>
</g>`;
  return (size) => svg(size.w, size.h, body, "0 0 100 200");
}

/** A fight's backdrop: the ground, the back wall a step darker, a line where they meet. */
const backdrop: Drawn = (size) => {
  const { w, h } = size;
  const floor = Math.round(h * 0.78);
  return svg(w, h, `<rect width="${w}" height="${h}" fill="${DRAW.wall}"/><rect y="${floor}" width="${w}" height="${h - floor}" fill="${DRAW.ground}"/><path d="M0 ${floor}H${w}" stroke="${DRAW.line}" stroke-width="2"/>`);
};

/** A card's motif: rings and a bar, placed by the key's hash. */
function motif(key: string): Drawn {
  const h = hashId(key);
  return (size) => {
    const { w, h: ht } = size;
    const r = Math.min(w, ht) * pick(h, 1, 0.18, 0.32);
    const cx = w * pick(h, 2, 0.3, 0.7);
    return svg(w, ht, `<rect width="${w}" height="${ht}" fill="${DRAW.ground}"/><circle cx="${cx}" cy="${ht / 2}" r="${r}" fill="none" stroke="${DRAW.light}" stroke-width="3"/><circle cx="${cx}" cy="${ht / 2}" r="${r * 0.45}" fill="${DRAW.paper}"/>`);
  };
}

/**
 * A screen's picture (`panel/<id>`: a cutscene, an intro's screen; `scene/<id>`: a scene the run plays on its map): the
 * backdrop with a figure in it, by the key's hash.
 */
function panel(key: string): Drawn {
  const who = figure(key, DRAW.hero);
  return (size) => {
    const { w, h } = size;
    const fh = h * 0.5;
    const fx = w * pick(hashId(key), 4, 0.3, 0.7);
    const inner = who({ w: fh / 2, h: fh }).replace(/^<svg[^>]*>|<\/svg>$/g, "");
    return svg(w, h, `${backdrop(size).replace(/^<svg[^>]*>|<\/svg>$/g, "")}<g transform="translate(${fx - fh / 4} ${h * 0.78 - fh}) scale(${fh / 200})">${inner}</g>`);
  };
}

/** A relic's picture (`relic/<id>`): a medallion with a star in it, turned by the key's hash. */
function medal(key: string): Drawn {
  const turn = pick(hashId(key), 1, 0, 72);
  return (size) => svg(size.w, size.h, `<circle cx="50" cy="50" r="44" fill="${DRAW.ground}" stroke="${DRAW.light}" stroke-width="4"/><path d="M50 18l9 19 21 3-15 14 4 21-19-10-19 10 4-21-15-14 21-3Z" fill="${DRAW.paper}" transform="rotate(${turn} 50 50)"/>`, "0 0 100 100");
}

/** The sheet an act's map is drawn on (`map/act<n>`): bare, so nothing on it reads as a road. */
const sheet: Drawn = (size) => svg(size.w, size.h, `<rect width="${size.w}" height="${size.h}" fill="${DRAW.ground}"/>`);

/** Anything else: a framed box with a diagonal, so a missing picture is plain to see. */
const box: Drawn = (size) => svg(size.w, size.h, `<rect x="1" y="1" width="${size.w - 2}" height="${size.h - 2}" fill="${DRAW.ground}" stroke="${DRAW.line}" stroke-width="2"/><path d="M0 0L${size.w} ${size.h}" stroke="${DRAW.line}"/>`);

/**
 * The finals this client draws, by their name in the art run (`char.<id>.<pose>`, `card.<id>`, `bg.<place>.<name>`), each
 * the URL of that file as the build serves it: `"char.eel.idle": new URL("<the art run>/final/<style>/char.eel.idle.png",
 * import.meta.url).href`. The wiring seat names every final (G4.wire.md).
 */
const FINALS: Readonly<Record<string, string>> = {};

/** The art run's id of the hero's figure: its finals are `char.<HERO_ART>.<pose>`. */
const HERO_ART: string | null = null;

/**
 * Each figure's poses painted off the ground (a jump, a ride in the air), by the art key the stage asks (`hero`,
 * `enemy/<id>`): `liftsOf(<the finals' manifest>.characters.<id>)` (packages/shell/src/game.ts), so the stage raises
 * the pose and keeps its shadow on the floor. Empty while no pose is painted in the air.
 */
export const LIFTS: Readonly<Record<string, Readonly<Record<string, number>>>> = {};

export const art: ArtTable = {
  picture: (key) => FINALS[key.replaceAll("/", ".")] ?? null,
  figure: (key, pose) => {
    const id = key === "hero" ? HERO_ART : key.startsWith("enemy/") ? key.slice("enemy/".length) : null;
    return id === null ? null : (FINALS[`char.${id}.${pose}`] ?? null);
  },
  ...(HERO_ART === null ? {} : { hero: HERO_ART }),
  standIn: (key) => (key === "hero" ? figure(key, DRAW.hero) : key.startsWith("enemy/") ? figure(key, DRAW.enemy) : key.startsWith("bg/") ? backdrop : key.startsWith("map/") ? sheet : key.startsWith("card/") ? motif(key) : key.startsWith("panel/") || key.startsWith("scene/") ? panel(key) : key.startsWith("relic/") ? medal(key) : box),
};

/**
 * What the stage draws: every figure's poses (its idle first), how it takes a hit and falls, the backdrop, the light. A
 * game whose defeat is no death (a foe caged or held) gives its foes the defeat look `stays` and names each, once down,
 * as kind `down` in its scene (packages/shell/src/game.ts DefeatLook, StageFigure): it stays in its defeat pose.
 */
/**
 * A stage of the game's own (game.ts `Theatre`: a 3D stage, `client/skin/theatre.tsx`, built in the round or merged from
 * the branch that built it outside: T7), or null for the 2D stage. The 2D stage stays: the shell draws it where WebGL2
 * is missing, on a page opened with `?nowebgl` and where the game's stage throws, and the screen checks read it. A
 * game's stage reads the scene and the beats (beats.tsx), never the game's state; `pnpm gfx:input` holds that
 * (packages/shell/gfx/input/stage-contract.spec.ts).
 */
const RENDERER: Theatre | null = null;

export const stage: StageTable = {
  ...(RENDERER === null ? {} : { renderer: RENDERER }),
  poses: () => ["idle", "play", "attack"],
  looks: () => ({ hit: "flash", defeat: "fade" }),
  backdrop: () => ({ drawn: backdrop }),
  pool: "rings",
};

/** Whether a figure is drawn by its stand-in: the game has neither its picture nor a stage of its own. */
export const isStandIn = (key: string): boolean => RENDERER === null && art.figure(key, "idle") === null;
