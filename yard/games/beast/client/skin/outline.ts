// A figure of the 3D cast as its own dark outline (outlines.ts): what stands in its place until its picture is there, and for
// good on a page that draws no 3D (2026-12-24: "A figure that comes takes its place at once; until then its own dark outline
// stands there").

import type { Still } from "../../../../packages/shell/src/cinema/use-still.ts";
import { svgUrl } from "../../../../packages/shell/src/art/seed.ts";
import { n } from "../lines.ts";
import type { Outline } from "./outlines.ts";
import { OUTLINES } from "./outlines.ts";
import { PALETTE } from "./palette.ts";

/** How wide the light round it is, in its own points (its height is 320): in a dark room it is seen by that. */
const EDGE = 2.8;
/** How far from a corner its line begins to turn. */
const TURNS = 5;

/** What stands for a figure whose outline is not made yet: one plain rounded shape, the same for every one of them (2026-12-24). */
const PLAIN: Outline = [[-166, -326, 333], [-108, -320, 108, 0], "M-108 0l2-101 6-67 11-54 14-43 18-30 23-19 34-6 34 6 23 19 18 30 14 43 11 54 6 67 2 101"];
const outlineOf = (figure: string): Outline => OUTLINES[figure] ?? PLAIN;

/** Its line with the corners taken off. */
function rounded(path: string): string {
  return path.split("M").slice(1).map((line) => {
    const steps = [...line.matchAll(/-?\d+/g)].map(Number), points: (readonly [number, number])[] = [];
    for (let i = 0, x = 0, y = 0; i < steps.length; i += 2) points.push([(x += steps[i]!), (y += steps[i + 1]!)]);
    /** On the way from one point to the next, near the first. */
    const near = (a: number, b: number): string => {
      const [x, y] = points.at(a % points.length)!, [tx, ty] = points.at(b % points.length)!, k = Math.min(0.5, TURNS / Math.hypot(tx - x, ty - y));
      return `${n(x + (tx - x) * k)} ${n(y + (ty - y) * k)}`;
    };
    return points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${near(i, i - 1)}Q${x} ${y} ${near(i, i + 1)}`).join("") + "Z";
  }).join("");
}

const pathOf = ([, , path]: Outline, more = ""): string => `<path d="${rounded(path)}" fill="${PALETTE.ink}" fill-rule="evenodd"${more}/>`;

/** The figure's outline as a drawing, its box tight round it, for the flat stage. */
export function outlined(figure: string): { readonly box: string; readonly body: string } {
  const it = outlineOf(figure), [l, t, r, b] = it[1];
  return { box: `${l - EDGE} ${t - EDGE} ${r - l + 2 * EDGE} ${b - t + EDGE}`, body: pathOf(it, ` stroke="${PALETTE.steel}" stroke-width="${2 * EDGE}" stroke-linejoin="round" paint-order="stroke"`) };
}

const urls = new Map<string, string>();
/** The address of the same in the square its still fills (packages/shell/src/cinema/still.ts), so nothing moves as that comes. */
function outlineUrl(figure: string): string {
  let url = urls.get(figure);
  if (url === undefined) {
    const it = outlineOf(figure), [x, y, side] = it[0];
    urls.set(figure, (url = svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="${x} ${y} ${side} ${side}">${pathOf(it)}</svg>`)));
  }
  return url;
}

/** What a page shows for a figure: its still, or its outline while there is none. */
export const pictureOr = (still: Still, figure: string): string => (typeof still === "object" ? still.url : outlineUrl(figure));
