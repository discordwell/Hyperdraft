// How the way back looks: the shell draws the list (packages/shell/src/ui/WayBack.tsx), its words are in `way-words.ts`.

import type { GlyphSet } from "../../../packages/shell/src/game.ts";
import { url } from "../look/art.ts";
import type { StopKind } from "../rules/types.ts";
import { FLEET, PAINTED } from "./berths.ts";
import { SIGN_PATHS, fleet } from "./node.tsx";
import { signOf } from "./way-words.ts";
import { STOPS } from "./words.ts";

/** The signs of the lines: the stops as the chart has them. */
export const STOP_GLYPHS: GlyphSet = Object.fromEntries((Object.keys(STOPS) as StopKind[]).map((kind) => {
  const paint = PAINTED[kind], k = paint === undefined ? 0 : Math.min(24 / paint[0], 17 / paint[1]);
  return [signOf(kind), { title: STOPS[kind].name, svg: kind === "fight" ? `<g transform="translate(12 12) scale(${24 / FLEET[0]})">${fleet(3)}</g>` : paint === undefined ? `<g transform="scale(.5)">${SIGN_PATHS[kind] ?? ""}</g>` : `<image href="${url(signOf(kind))}" x="${12 - (paint[0] * k) / 2}" y="${12 - (paint[1] * k) / 2}" width="${paint[0] * k}" height="${paint[1] * k}"/>` }];
}));

/** How wide the list is and how high a line, in the page's px; the bar over the page stays free. */
export const WAY_SIZE = { desk: { wide: 350, tall: 40, top: 60 }, phone: { wide: 300, tall: 44, top: 42 } } as const;

/** Like the settings: the black she lies in comes over that side of the page without an edge, letters of bone, and where one stands is filled (asked for so, 2026-12-24). A stop is its picture and its name; what is in a stop stands quieter under it. */
const L = '[data-region="way-back"]', M = `${L} > [role="menu"]`, W = `${L} [data-way]`;
export const WAY_CSS = `
.hf-undo > [data-way-arrow] { position: absolute; right: -14px; top: 0; bottom: 0; width: 28px; display: grid; place-items: center; font-style: normal; opacity: .62; } .hf-undo > [data-way-arrow]:hover { opacity: 1; }
${M} { background: #0d0310 !important; border-radius: 0 !important; box-shadow: 26px 0 30px #0d0310, -24px 0 20px #0d0310, 0 -10px 22px #0d0310, 0 10px 22px #0d0310 !important; color: #f6e9dd; scrollbar-width: thin; scrollbar-color: #5b3a54 transparent; }
${W} { font: 700 18px/1.2 var(--font-display) !important; color: #fbefe3 !important; gap: 14px !important; border: none !important; border-radius: 8px !important; text-shadow: none; }
${W}:not(:has(svg)) { font: 400 17.5px/1.2 var(--font-display) !important; color: #ecd8cf !important; }
${W}:hover { outline: none !important; background: #35182f !important; opacity: 1 !important; } ${W}[data-way-where="here"] { background: #6f1d3b !important; box-shadow: none !important; color: #fbefe3 !important; } ${W}:focus-visible { outline: 2px solid #f0a096 !important; outline-offset: -2px; }
${W} > span[aria-hidden] { width: 46px !important; height: 30px !important; place-content: center; } ${W} svg { width: 46px; height: 46px; --sign: #f2907f; --signShade: #c25a52; } ${W} svg[data-glyph="stop-gate"] { --sign: #dfd3dd; --signShade: #a497ad; } ${W} svg:is([data-glyph="stop-gate"], [data-glyph="stop-boss"]) { width: 26px; height: 26px; }
/* On Hard no line has a picture. */ ${M}:not(:has(svg)) :is([data-way] > span[aria-hidden]) { display: none !important; }
${M} > p { padding: 8px 8px 6px 68px !important; font: 400 15.8px/1.3 var(--font-body) !important; color: #cdb3b4; opacity: 1 !important; } ${M}:not(:has(svg)) > p { padding-left: 8px !important; }
@media (max-height: 500px) { ${W}, ${W}:not(:has(svg)) { font-size: 15px !important; } ${M} > p { font-size: 14px !important; } }
`;
