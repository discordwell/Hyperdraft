// The template's art table (packages/shell/src/game.ts `ArtTable`): a game with no pictures yet draws a stand-in for
// every key, made in code, the same for a key every time: a figure for the hero and each enemy, a ground and a wall for
// a fight's backdrop, a motif for a card. Its inks are the skin's (skin.tsx `DRAW`). Its painted
// pictures are in painted.ts, which art/pictures.py writes; a key with none keeps its stand-in.

import type { ArtTable, Drawn, StageTable } from "../../../packages/shell/src/game.ts";
import { hashId, pick } from "../../../packages/shell/src/art/seed.ts";
import { type Picture, PICTURES } from "./painted.ts";
import { DRAW } from "./skin.tsx";
import { HIS, pictured, pictureOf } from "./stand.ts";
import { Theatre } from "./theatre.tsx";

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

/** The art run's id of the hero's figure (painted.ts). */
const HERO_ART = "santa";

/** Which painted pose stands for a pose the stage asks of a foe; of him, stand.ts `HIS`. */
const THEIRS: Readonly<Record<string, string>> = { idle: "rest", attack: "blow", hit: "hit", recover: "hit", gone: "hit" };

/** Whose picture a key asks for, and in which state (`enemy/globe+broken`, stand.ts `looksOf`). */
const whoOf = (key: string): string | null => (key === "hero" ? HERO_ART : key.startsWith("enemy/") ? pictureOf(key.slice("enemy/".length).split("+")[0]!) : null);
const stateOf = (key: string): string | undefined => key.split("+")[1];
/** The states whose blow and hit are the painted ones: a mast strikes with its lamp lit, a shutter half down as one that is up. */
const MOVES = /^(lit|half)$/;
/** The picture of a pose, where there is one; at rest whoever is in a state is drawn in it. */
const posed = (key: string, pose: string): Picture | undefined => {
  const p = (key === "hero" ? HIS : THEIRS)[pose] ?? pose;
  return p === "rest" ? pictured(`${whoOf(key)}.${stateOf(key) ?? p}`) : MOVES.test(stateOf(key) ?? "lit") ? PICTURES[`${whoOf(key)}.${p}`] : undefined;
};

/** The room is drawn behind the stage (room.tsx), so the stage has no ground of its own. */
const bare: Drawn = (size) => svg(size.w, size.h, "");

/** Nothing to be seen: a part of a thing that is drawn whole beside it (stand.ts `WHOLES`). */
const UNSEEN = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="60" height="120"/>')}`;

export const art: ArtTable = {
  // A card that is only there for now (content/given.ts) is the same card, and a guest pass is one whoever has it.
  picture: (key) => PICTURES[key.replaceAll("/", ".").replace(/_fornow$/, "").replace(/^relic\.guest_.*$/, "relic.guest")]?.url ?? null,
  figure: (key, pose) => key.includes("~") ? UNSEEN : (whoOf(key) === null ? null : (posed(key, pose)?.url ?? null)),
  hero: HERO_ART,
  footAt: (key, pose) => (whoOf(key) === null ? null : (posed(key, pose)?.foot ?? null)),
  standIn: (key) => (key.startsWith("cover") ? bare : key === "hero" ? figure(key, DRAW.hero) : key.startsWith("enemy/") ? figure(key, DRAW.enemy) : key.startsWith("bg/") ? backdrop : key.startsWith("map/") ? sheet : key.startsWith("card/") ? motif(key) : key.startsWith("panel/") || key.startsWith("scene/") ? panel(key) : key.startsWith("relic/") ? medal(key) : box),
};

/**
 * What the stage draws: every figure's poses (its idle first), how it takes a hit and falls, the backdrop, the light. A
 * game whose defeat is no death (a foe caged or held) gives its foes the defeat look `stays` and names each, once down,
 * as kind `down` in its scene (packages/shell/src/game.ts DefeatLook, StageFigure): it stays in its defeat pose.
 */
export const stage: StageTable = {
  // Asked for when it is needed: theatre.tsx leads back here (by the sounds and the table), and may be the first of the ring to load.
  get renderer() { return Theatre; },
  drawsFlat: true,
  idleEvery: 125,
  poses: (key) => ["idle", ...Object.keys(key === "hero" ? HIS : THEIRS).filter((p) => p !== "idle" && (p !== "gone" || key === "enemy/heisenbug") && posed(key, p) !== undefined)],
  // From pose to pose is a cut, as from one drawing to the next: nothing is ever half one and half another.
  // Krampus sits at the edge of the last roof: he goes over it, and in the next picture hangs from the gutter (won.tsx).
  looks: (key) => ({ hit: "flash", rigid: true, ...(key.startsWith("enemy/krampus") ? { defeat: "slides" as const, passes: "off" as const } : { defeat: "ink" as const }), ...(key.includes("~") ? { floor: false as const, enters: "stands" as const } : {}) }),
  backdrop: () => ({ drawn: bare }),
  pool: null,
};

/** Whether a figure is drawn by its stand-in: the game has no picture of it yet. */
export const isStandIn = (key: string): boolean => art.figure(key, "idle") === null;
