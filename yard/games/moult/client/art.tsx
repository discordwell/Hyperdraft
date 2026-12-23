// The template's art table (packages/shell/src/game.ts `ArtTable`): a game with no pictures yet draws a stand-in for
// every key, made in code, the same for a key every time: a figure for the hero and each enemy, a ground and a wall for
// a fight's backdrop, a card's own glyph. Its inks are the skin's (skin.tsx `DRAW`). A game names its finals in `FINALS`
// and its hero's id in `HERO_ART`; `picture` and `figure` draw them by the shell's rule (packages/shell/src/art/names.ts
// `callOf`), which the wiring check asks the table by. A key with no final keeps its stand-in.

import type { ArtTable, Drawn, StageTable } from "../../../packages/shell/src/game.ts";
import { hashId, pick } from "../../../packages/shell/src/art/seed.ts";
import { relicId, relicText } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { glyphs } from "./glyphs.tsx";
import { INK } from "./inks.ts";
import { cardFace } from "./pack.tsx";
import { DRAW } from "./skin.tsx";
import { PLATES } from "./pages/pictures.ts";
import { PICTURES } from "./stage/pictures.ts";
import { Stage } from "./book/Leaf.tsx";
import { MANNER } from "./book/manner.ts";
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

const ON_CARD = { attack: INK.hornDark, skill: INK.lobster, habit: INK.verdigris, junk: INK.umber } as const;
/** A card until it is painted (`card/<id>`): what it does, as its glyph, on the white its picture will have, over one hard shadow. */
function emblem(key: string): Drawn {
  const face = cardFace(key.slice(5));
  if (MANNER.id === "book") return emblemOf(face?.glyph ?? "act");
  const drawn = glyphs[face?.glyph ?? "act"]?.svg ?? "";
  return (size) => `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(size.w)}" height="${Math.round(size.h)}" viewBox="0 0 200 100" preserveAspectRatio="xMidYMid meet"><g transform="translate(80 29) scale(2.35)" color="${INK.cast}">${drawn}</g><g transform="translate(72 24) scale(2.35)" color="${ON_CARD[(face?.kind ?? "skill") as keyof typeof ON_CARD]}">${drawn}</g></svg>`;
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

/** What a relic is about, by the first of these its words have; its glyph stands on the tag. */
const ABOUT: readonly (readonly [says: RegExp, glyph: string])[] = [
  [/\blimbs?\b/, "limb"], [/\bgold\b|shop/i, "gold"], [/\bcasts?\b/, "cast"], [/Cracked/, "exposed"], [/Leaking/, "bleeding"], [/\benergy\b/, "energy"], [/\bdraw\b/i, "draw"], [/\bheal|\bhealth\b/i, "health"], [/Might/, "grit"], [/upgrade/i, "upgrade"], [/\bmoult/i, "moult"], [/Soft/, "soft"], [/Shell/, "guard"], [/damage|\bhits?\b/, "hit"],
];
const aboutOf = (says: string): string => ABOUT.find(([is]) => is.test(says))?.[1] ?? "relic";
const TAGS = [DRAW.hero, DRAW.enemy, DRAW.green, INK.hornDark] as const;
/** A relic until it is painted (`relic/<id>`): a tag on a knotted cord with the mark of what it does, turned a little by the key's hash. */
function tag(key: string): Drawn {
  const relic = game.content.relics[relicId(key.slice(6))], says = relic === undefined ? "" : relicText({ game, combat: null }, relic);
  const h = hashId(key), turn = pick(h, 1, -9, 9), ink = TAGS[h % TAGS.length]!;
  const about = aboutOf(says), mark = glyphs[about]?.svg ?? "";
  if (MANNER.id === "book") return tagOf(about, turn);
  return (size) => svg(size.w, size.h, `<g transform="rotate(${turn} 50 50)"><path d="M50 18C36 0 68 -2 52 15" fill="none" stroke="${DRAW.ink}" stroke-width="4"/><path d="M30 18H70L80 30V92H20V30Z" fill="${DRAW.cast}" transform="translate(6 5)"/><path d="M30 18H70L80 30V92H20V30Z" fill="${ink}"/><circle cx="50" cy="27" r="4" fill="${DRAW.paper}"/><g transform="translate(26 36) scale(2)" color="${DRAW.paper}">${mark}</g></g>`, "0 0 100 100");
}

/** A jar until it is painted (`jar/<id>`): stoppered, full to a height of its own. */
export function jar(key: string): Drawn {
  const h = hashId(key);
  if (MANNER.id === "book") return jarOf(aboutOf(cardFace(`jar_${key.slice(4)}`)?.text ?? ""), h);
  const top = Math.round(pick(h, 1, 46, 66));
  const ink = [DRAW.hero, DRAW.enemy, DRAW.green, DRAW.light][h % 4]!;
  return (size) => svg(size.w, size.h, `<path d="M36 26H64V36L74 46V84Q74 92 66 92H34Q26 92 26 84V46L36 36Z" fill="${DRAW.cast}" transform="translate(6 5)"/><path d="M36 26H64V36L74 46V84Q74 92 66 92H34Q26 92 26 84V46L36 36Z" fill="${DRAW.paper}" stroke="${DRAW.ink}" stroke-width="4"/><path d="M30 ${top}H70V83Q70 88 65 88H35Q30 88 30 83Z" fill="${ink}"/><rect x="34" y="12" width="32" height="14" fill="${DRAW.enemy}"/>`, "0 0 100 100");
}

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
