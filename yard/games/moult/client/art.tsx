// The template's art table (packages/shell/src/game.ts `ArtTable`): a game with no pictures yet draws a stand-in for
// every key, made in code, the same for a key every time: a figure for the hero and each enemy, a ground and a wall for
// a fight's backdrop, a card's own glyph. Its inks are the skin's (skin.tsx `DRAW`). A game names its finals in `FINALS`
// and its hero's id in `HERO_ART`; `picture` and `figure` draw them by the shell's rule (packages/shell/src/art/names.ts
// `callOf`), which the wiring check asks the table by. A key with no final keeps its stand-in.

import type { ArtTable, Drawn, StageTable } from "../../../packages/shell/src/game.ts";
import { hashId, pick } from "../../../packages/shell/src/art/seed.ts";
import { relicId, relicText } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { cardFace } from "./pack.tsx";
import { DRAW } from "./skin.tsx";
import { PLATES } from "./pages/pictures.ts";
import { PICTURES } from "./stage/pictures.ts";
import { Stage } from "./book/Leaf.tsx";
import type { Paint } from "./signs/brush.ts";
import { emblemOf, jarOf, tagOf } from "./signs/things.ts";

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

/** A card until it is painted (`card/<id>`): what it does, as its sign. */
const emblem = (key: string): Drawn => emblemOf(cardFace(key.slice(5))?.glyph ?? "act");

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

/** What a relic is about, by the first of these its words have; its glyph stands on the tag. */
const ABOUT: readonly (readonly [says: RegExp, glyph: string])[] = [
  [/\blimbs?\b/, "limb"], [/\bgold\b|shop/i, "gold"], [/\bcasts?\b/, "cast"], [/Cracked/, "exposed"], [/Leaking/, "bleeding"], [/\benergy\b/, "energy"], [/\bdraw\b/i, "draw"], [/\bheal|\bhealth\b/i, "health"], [/Might/, "grit"], [/upgrade/i, "upgrade"], [/\bmoult/i, "moult"], [/Soft/, "soft"], [/Shell/, "guard"], [/damage|\bhits?\b/, "hit"],
];
const aboutOf = (says: string): string => ABOUT.find(([is]) => is.test(says))?.[1] ?? "relic";
/** A relic until it is painted (`relic/<id>`): a tag on its cord with the mark of what it does, turned a little by the key's hash. */
function tag(key: string): Drawn {
  const relic = game.content.relics[relicId(key.slice(6))];
  return tagOf(aboutOf(relic === undefined ? "" : relicText({ game, combat: null }, relic)), pick(hashId(key), 1, -9, 9));
}

/** What is in each jar, by its colour, and what it is for. */
const IN_JAR: Readonly<Record<string, readonly [Paint, string]>> = {
  slime: ["green", "slip"], chalk: ["bone", "guard"], vinegar: ["umber", "exposed"], ammonia: ["slate", "draw"], broth: ["ochre", "health"], guts: ["blue", "moult"], glue: ["umber", "cast"],
  blister: ["red", "grit"], spirit: ["slate", "energy"], clove: ["umber", "limb"], lime: ["bone", "hit"], meat: ["red", "still"], honey: ["ochre", "hit"], pepper: ["red", "act"],
};
/** A jar until it is painted (`jar/<id>`): what is in it, and what it is for on its label. */
const jar = (key: string): Drawn => { const [paint, mark] = IN_JAR[key.slice(4)] ?? ["blue", "potion"]; return jarOf(mark, paint); };

/** The sheet an act's map is drawn on (`map/act<n>`): bare, so nothing on it reads as a road. */
const sheet: Drawn = (size) => svg(size.w, size.h, `<rect width="${size.w}" height="${size.h}" fill="${DRAW.ground}"/>`);

/** Anything else: a framed box with a diagonal, so a missing picture is plain to see. */
const box: Drawn = (size) => svg(size.w, size.h, `<rect x="1" y="1" width="${size.w - 2}" height="${size.h - 2}" fill="${DRAW.ground}" stroke="${DRAW.line}" stroke-width="2"/><path d="M0 0L${size.w} ${size.h}" stroke="${DRAW.line}"/>`);

export const art: ArtTable = {
  picture: (key) => PLATES[key] ?? (key.startsWith("enemy/") ? (PICTURES[`foe/${key.slice(6).replaceAll("_", "-")}/rest`]?.url ?? null) : null),
  figure: (key) => PICTURES[key === "hero" ? "hero/idle" : `foe/${key.replace(/^enemy\//, "").replaceAll("_", "-")}/rest`]?.url ?? null,
  standIn: (key) => (key === "hero" ? figure(key, DRAW.hero) : key.startsWith("enemy/") ? figure(key, DRAW.enemy) : key.startsWith("bg/") ? backdrop : key.startsWith("map/") ? sheet : key.startsWith("card/") ? emblem(key) : key.startsWith("panel/") || key.startsWith("scene/") ? panel(key) : key.startsWith("relic/") ? tag(key) : key.startsWith("jar/") ? jar(key) : box),
};

/** What the stage draws. Its figures, how they are hit and how they fall are the theatre's own (stage/Theatre.tsx). */
export const stage: StageTable = {
  renderer: Stage,
  drawsFlat: true,
  poses: () => ["idle"],
  looks: () => ({ hit: "own", defeat: "stays" }),
  backdrop: () => ({ drawn: backdrop }),
  pool: null,
};

/** Whether a figure is drawn by its stand-in: the game has neither its picture nor a stage of its own. */
export const isStandIn = (key: string): boolean => art.figure(key, "idle") === null;
