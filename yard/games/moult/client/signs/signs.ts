// The signs of the bestiary, by the name glyphs.tsx has for each: a small painted thing, and where it stands in words, under
// 18 px, the flat ink of the glyph it was. tools/signs.mjs lays them side by side.

import type { GlyphSet } from "../../../../packages/shell/src/game.ts";
import { BEASTS } from "./beasts.ts";
import { PAINTS } from "./brush.ts";
import { OWN } from "./own.ts";

export const SIGNS: Readonly<Record<string, string>> = { ...OWN, ...BEASTS, eyes: BEASTS["wEyes"]! };

/** The names glyphs.tsx has for one drawn as another is. */
const ALSO = new Map<string, string>();
/** The glyphs in the manner of the book. One drawn as another is painted as that one is, unless it has a sign of its own. */
export function inManner(glyphs: GlyphSet): GlyphSet {
  const as = new Map(Object.entries(glyphs).flatMap(([id, g]) => (SIGNS[id] === undefined ? [] : [[g.svg, SIGNS[id]] as const])));
  return Object.fromEntries(Object.entries(glyphs).map(([id, g]) => {
    const painted = SIGNS[id] ?? as.get(g.svg);
    if (painted === undefined) return [id, g];
    ALSO.set(id, painted);
    return [id, { ...g, svg: `<g data-sign="paint">${painted}</g><g data-sign="ink" display="none">${g.svg}</g>` }];
  }));
}
/** The painted one alone, for a picture made of it. */
export const paintOf = (id: string): string => ALSO.get(id) ?? SIGNS[id] ?? SIGNS["act"]!;

/** A sign that lies on a dark ground, or on a figure, has a thin edge of the vellum it is cut from. */
export const CUT_OUT = ["1.2px 0", "-1.2px 0", "0 1.2px", "0 -1.2px"].map((by) => `drop-shadow(${by} 0 ${PAINTS.bone})`).join(" ");

const at = (sizes: readonly number[], tail = ""): string => sizes.map((n) => `svg[data-glyph][width="${n}"]${tail}`).join(", ");
const upto = (from: number, to: number): readonly number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const url = (id: string): string => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${SIGNS[id]}</svg>`)}") 50% / contain no-repeat`;
/** What a sign's size does to it: ink alone where it stands in words, and the contour as heavy as a figure's, not as large as the sign. */
export const SIGN_CSS = `
${at(upto(8, 17), ' [data-sign="paint"]')} { display: none; }
${at(upto(8, 17), ' [data-sign="ink"]')} { display: inline; }
${at(upto(28, 39))} { --e: 7; }
${at(upto(40, 59))} { --e: 6; }
${at(upto(60, 96))} { --e: 4.5; }
/* What the shell draws by itself: a foe's Shell (ui/plate/PlateParts.tsx) and the way back. */
svg:has(> path[d^="M12 1L22 5V12"]) { background: ${url("worn")}; }
span:has(> svg > path[d^="M12 1L22 5V12"]) { --on-chip: ${PAINTS.bone}; }
[data-control="undo"] svg:not([data-way-arrow]) { background: ${url("undo")}; width: 24px; height: 20px; }
svg > path[d^="M12 1L22 5V12"], [data-control="undo"] svg:not([data-way-arrow]) > path { display: none; }
/* The small arrow that opens the way back stands inside the panel's fillet. */
[data-control="undo"] > svg[data-way-arrow] { right: 6px !important; bottom: 6px !important; }
[data-region="band"] > .row > [data-control="undo"] { padding: 2px 16px 3px 8px !important; }
`;
