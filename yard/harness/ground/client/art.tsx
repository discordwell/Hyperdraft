// Every place a picture will stand, by its key, and the flat shape that stands there until it does. A picture is put in
// FINALS under its file's name, the key with each slash a dot: `"foe.rat": new URL("<file>", import.meta.url).href`.

import type { ArtTable, Drawn, StageTable } from "../../../packages/shell/src/game.ts";
import { artErrors } from "../../../packages/shell/src/art/resolve.ts";
import { CARDS } from "../fight/cards.ts";
import { glyphs } from "./glyphs.tsx";
import { INK } from "./skin.tsx";

const FINALS: Readonly<Record<string, string>> = {};

const fill = (d: string, ink: string): string => `<path d="${d}" fill="${ink}"/>`;
const line = (d: string, ink: string, w = 5): string => `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const dot = (x: number, y: number, r: number, ink: string): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="${ink}"/>`;

/** Each in a box of 100 by 100. */
const SHAPES: Readonly<Record<string, string>> = {
  "person/you": line("M78 18V94", INK.brass, 4) + fill("M70 78h16l5 18H65Z", INK.lamp) + fill("M34 44h28l12 50H22Z", INK.slate) + fill("M38 56h20l6 38H32Z", INK.linen) + dot(48, 28, 15, INK.linen) + fill("M32 26a16 16 0 0 1 32 0l-6-5H38Z", INK.red) + line("M60 52l18 8", INK.linen),
  "foe/rat": line("M80 74q16 0 12-22", INK.plum, 4) + fill("M10 72Q20 48 50 46Q84 46 84 82H22Z", INK.dust) + dot(38, 46, 8, INK.plum) + dot(24, 64, 3, INK.dark) + line("M30 84v8M46 84v8M70 84v8", INK.dust),
  "foe/spider": line("M50 52L14 34L8 60M50 56L18 58L16 86M50 52L86 34L92 60M50 56L82 58L84 86", INK.slate) + dot(50, 58, 20, INK.slate) + dot(50, 36, 11, INK.slate) + dot(46, 35, 2.5, INK.red) + dot(54, 35, 2.5, INK.red),
  "foe/toad": fill("M8 88Q8 44 50 42Q92 44 92 88Z", INK.moss) + dot(30, 42, 10, INK.moss) + dot(70, 42, 10, INK.moss) + dot(30, 41, 4, INK.dark) + dot(70, 41, 4, INK.dark) + line("M24 66Q50 80 76 66", INK.dark, 4),
  "foe/king": line("M84 84q14-10 8-40", INK.plum, 5) + fill("M14 94Q12 40 50 38Q88 40 86 94Z", INK.plum) + dot(28, 42, 10, INK.dust) + dot(72, 42, 10, INK.dust) + fill("M30 32l-4-24 14 12L50 4l10 16 14-12-4 24Z", INK.lamp) + dot(40, 54, 4, INK.red) + dot(60, 54, 4, INK.red) + line("M44 72h12", INK.linen, 6),
  "relic/boots": fill("M34 18h22v40l26 12v14H34Z", INK.red) + line("M36 90h44", INK.dust, 6),
  "relic/apron": fill("M34 16h32v18l16 10-6 46H24l-6-46 16-10Z", INK.linen) + line("M36 60h28", INK.red, 4),
  "relic/lantern": line("M36 24a14 14 0 0 1 28 0", INK.dust) + fill("M30 28h40l6 56H24Z", INK.stone) + dot(50, 58, 14, INK.lamp),
  "relic/ladle": line("M66 10L44 62", INK.dust, 7) + fill("M14 60h46a23 23 0 0 1-46 0Z", INK.slate),
  "relic/ledger": fill("M20 14h56v72H20Z", INK.red) + fill("M30 20h42v60H30Z", INK.linen) + line("M38 34h26M38 48h26M38 62h16", INK.dark, 3),
  "stop/crack": fill("M0 0h100v100H0Z", INK.stone) + fill("M46 4l14 30-10 14 16 22-12 26-20-24 8-22-12-20Z", INK.hole) + dot(48, 58, 3, INK.lamp) + dot(56, 58, 3, INK.lamp),
  "stop/peddler": fill("M0 0h100v100H0Z", INK.earth) + fill("M20 44h60v30H20Z", INK.brass) + dot(34, 80, 10, INK.stone) + dot(68, 80, 10, INK.stone) + fill("M14 44l12-22h48l12 22Z", INK.red),
  "stop/stool": fill("M0 0h100v100H0Z", INK.earth) + fill("M24 46h52v10H24Z", INK.brass) + line("M32 56l-8 34M50 56v34M68 56l8 34", INK.brass, 6),
};

const svg = (w: number, h: number, box: string, body: string, fit = "xMidYMid meet"): string => `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w)}" height="${Math.round(h)}" viewBox="${box}" preserveAspectRatio="${fit}">${body}</svg>`;
const shape = (body: string): Drawn => (size) => svg(size.w, size.h, "0 0 100 100", body);
/** Tells whoever plays it through what is not drawn yet: `yard playable` says each once. */
const lacks = (what: string): void => void (artErrors.includes(what) || artErrors.push(what));
function empty(key: string): Drawn {
  lacks(`no drawing for "${key}" in client/art.tsx`);
  return shape(`<path d="M8 8H92V92H8Z" fill="none" stroke="${INK.dust}" stroke-width="4" stroke-dasharray="10 8"/>`);
}

const GROUNDS: Readonly<Record<string, string>> = { starter: INK.stone, push: INK.slate, step: INK.moss, curse: INK.plum };
const DRAWN_BY: Readonly<Record<string, string>> = { go: "go", strike: "hit", sweep: "hit", push: "push", shoo: "push", pull: "pull", draw: "draw" };
/** A card's: the first thing it does, on the ground of its build. */
function card(id: string): Drawn {
  const c = CARDS[id];
  const verb = c?.does[0]?.v;
  if (verb !== undefined && DRAWN_BY[verb] === undefined) lacks(`no symbol for a card that begins with "${verb}" in client/art.tsx`);
  const glyph = glyphs[DRAWN_BY[verb ?? ""] ?? "unknown"]!.svg;
  return (size) => svg(size.w, size.h, "0 0 48 32", `<rect width="48" height="32" fill="${GROUNDS[c?.build ?? ""] ?? INK.stone}"/><g transform="translate(12 4)" color="${INK.linen}">${glyph}</g>`, "xMidYMid slice");
}

/** Behind a page: the cellar's wall, its arch and its floor. */
const room: Drawn = (size) => svg(size.w, size.h, "0 0 160 90", `<rect width="160" height="90" fill="${INK.earth}"/>${fill("M20 72V40a28 28 0 0 1 56 0v32ZM84 72V40a28 28 0 0 1 56 0v32Z", INK.dark)}${fill("M0 72h160v18H0Z", INK.seam)}`, "xMidYMid slice");

export const art: ArtTable = {
  picture: (key) => FINALS[key.replaceAll("/", ".")] ?? null,
  figure: () => null,
  standIn: (key) => (key in SHAPES ? shape(SHAPES[key]!) : key.startsWith("card/") ? card(key.slice(5)) : /^(?:bg|map|panel)\//.test(key) ? room : empty(key)),
};

/** The board draws its own bodies, so the shell's stage stands empty. */
export const stage: StageTable = { poses: () => ["idle"], looks: () => ({ hit: "none", defeat: "fade" }), backdrop: () => ({ drawn: room }), pool: null };
