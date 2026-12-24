// What the sand of a page is made of in its sheet, and the flat dark stone one presses in it: the settings (bed.tsx), the
// story (scenes.tsx) and RULES (rules.ts).

import { crest, grains, sand } from "../skin/sand.ts";

export const url = (svg: string): string => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/** The sand itself, and its swelling top over the box that has it, `high` px of it. */
export const SAND = `background: ${url(grains)}, linear-gradient(${sand.top}, ${sand.foot});`;
export const crestOver = (high: number): string => `content: ""; position: absolute; left: 0; right: 0; bottom: calc(100% - 2px); height: ${high}px; background: ${url(crest)} center / 100% 100% no-repeat; pointer-events: none;`;

/** Its edge, its light from above, and its colours at rest and under the pointer. */
export const STONE = `color: var(--paper); border: 2.6px solid var(--ink); border-radius: 30px 36px 32px 38px / 28px 24px 30px 26px; background: radial-gradient(120% 90% at 40% 0%, #7a8a90 0%, #55666d 45%, #43535b 100%); box-shadow: inset 0 3px 0 rgba(255,255,255,.3), 0 5px 0 -1px ${sand.dug};`;
export const STONE_LIT = "background: radial-gradient(120% 90% at 40% 0%, #8fa1a7 0%, #647981 45%, #4f626b 100%);";
