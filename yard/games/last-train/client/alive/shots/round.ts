// Outlines that are drawn, not traced: a circle, a box, a bar with round ends.
import type { P } from "../shot.ts";

/** A circle, or what lies in one that is `y` / `x` as high as it is wide. */
export const round = ([cx, cy]: P, x: number, y: number = x): readonly P[] => Array.from({ length: 28 }, (_, i): P => [cx + x * Math.cos((i * Math.PI) / 14), cy + y * Math.sin((i * Math.PI) / 14)]);
export const box = (x: number, y: number, w: number, h: number): readonly P[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
/** A coupling rod from hub to hub: a bar `half` px to each side of `y`, with a round eye of `eye` px at every `x`. */
export const rod = (xs: readonly number[], y: number, eye: number, half: number): readonly P[] => {
  const cut = Math.asin(half / eye);
  const side = (at: readonly number[], turn: 0 | 1): readonly P[] =>
    at.flatMap((x, i) => {
      const [from, to] = [i === 0 ? Math.PI : Math.PI + cut, i === at.length - 1 ? 2 * Math.PI : 2 * Math.PI - cut];
      return Array.from({ length: 9 }, (_, j): P => {
        const a = from + ((to - from) * j) / 8 + turn * Math.PI;
        return [x + eye * Math.cos(a), y + eye * Math.sin(a)];
      });
    });
  return [...side(xs, 0), ...side([...xs].reverse(), 1)];
};
