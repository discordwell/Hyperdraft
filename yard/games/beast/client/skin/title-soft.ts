import type { Drawn } from "../../../../packages/shell/src/game.ts";
import { TITLE_SMALL } from "./title-small.ts";

/** How far past the picture its edge goes on, in its own points, so that the blur takes in nothing dark from outside. */
const PAST = 3;

/**
 * The title's picture out of focus: what stands there until the picture is here. Regression (filmed 2026-12-23): what
 * stood there for the first half second, and longer on a slow line, was the last boss's room with his legs behind the wall.
 */
export const titleSoft: Drawn = ({ w, h }) => {
  const high = TITLE_SMALL.length, wide = TITLE_SMALL[0]!.length / 3;
  const inks = new Map<string, string>();
  TITLE_SMALL.forEach((row, y) => {
    const [top, tall] = y === 0 ? [-PAST, PAST + 1] : [y, y === high - 1 ? PAST + 1 : 1];
    for (let x = 0; x < wide; x++) {
      const ink = row.slice(x * 3, x * 3 + 3);
      const [left, across] = x === 0 ? [-PAST, PAST + 1] : [x, x === wide - 1 ? PAST + 1 : 1];
      inks.set(ink, `${inks.get(ink) ?? ""}M${left} ${top}h${across}v${tall}h${-across}z`);
    }
  });
  const points = [...inks].map(([ink, d]) => `<path fill="#${ink}" d="${d}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(w)}" height="${Math.round(h)}" viewBox="0 0 ${wide} ${high}" preserveAspectRatio="xMidYMid slice"><filter id="soft" filterUnits="userSpaceOnUse" x="${-PAST}" y="${-PAST}" width="${wide + 2 * PAST}" height="${high + 2 * PAST}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation=".7"/></filter><path fill="#123" d="M${-PAST} ${-PAST}h${wide + 2 * PAST}v${high + 2 * PAST}h${-wide - 2 * PAST}z"/><g filter="url(#soft)" shape-rendering="crispEdges">${points}</g></svg>`;
};
