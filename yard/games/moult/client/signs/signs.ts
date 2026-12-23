// The signs of the bestiary, by the name glyphs.tsx has for each: a small painted thing, and where it stands in words, under
// 18 px, the flat ink of the glyph it was. tools/signs.mjs lays them side by side.

import type { GlyphSet } from "../../../../packages/shell/src/game.ts";
import { MANNER } from "../book/manner.ts";
import { BEASTS } from "./beasts.ts";
import { PAINTS } from "./brush.ts";
import { OWN } from "./own.ts";

export const SIGNS: Readonly<Record<string, string>> = { ...OWN, ...BEASTS, eyes: BEASTS["wEyes"]! };

/** The names glyphs.tsx has for one drawn as another is. */
const ALSO = new Map<string, string>();
/** The glyphs in the manner of the page. One drawn as another is painted as that one is, unless it has a sign of its own. */
export function inManner(glyphs: GlyphSet): GlyphSet {
  if (MANNER.id !== "book") return glyphs;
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

const BAR = [["settings", "key"], ["rules", "unknown"]] as const;
const at = (sizes: readonly number[], tail = ""): string => sizes.map((n) => `svg[data-glyph][width="${n}"]${tail}`).join(", ");
const upto = (from: number, to: number): readonly number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const url = (id: string): string => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${SIGNS[id]}</svg>`)}") 50% / contain no-repeat`;
/** What a sign's size does to it: ink alone where it stands in words, and the contour as heavy as a figure's, not as large as the sign. */
export const SIGN_CSS = MANNER.id !== "book" ? "" : `
${at(upto(8, 17), ' [data-sign="paint"]')} { display: none; }
${at(upto(8, 17), ' [data-sign="ink"]')} { display: inline; }
${at(upto(28, 39))} { --e: 7; }
${at(upto(40, 59))} { --e: 6; }
${at(upto(60, 96))} { --e: 4.5; }
/* What the shell draws by itself: a foe's Shell (ui/plate/PlateParts.tsx), the way back, the two buttons at the end of the bar. */
svg:has(> path[d^="M12 1L22 5V12"]) { background: ${url("worn")}; }
span:has(> svg > path[d^="M12 1L22 5V12"]) { --on-chip: ${PAINTS.bone}; }
[data-control="undo"] svg { background: ${url("undo")}; width: 24px; height: 20px; }
svg > path[d^="M12 1L22 5V12"], [data-control="undo"] svg > path { display: none; }
${BAR.map(([control]) => `[data-region="run-bar"] [data-control="${control}"]`).join(", ")} { font-size: 0 !important; }
${BAR.map(([control, id]) => `[data-region="run-bar"] [data-control="${control}"]::before { content: ""; display: inline-block; vertical-align: middle; width: 24px; height: 24px; background: ${url(id)}; }`).join("\n")}
`;
