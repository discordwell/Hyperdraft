// Outlines that are drawn, not traced: a circle, a box, a bar with round ends.
import type { Area, P, Part } from "../shot.ts";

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

/**
 * Her driving wheels, coupled by one rod: they stand in a row at `xs` on the height `y`, crimson and of ten spokes out to `r`
 * px, each with its hub; between two of them the rod is taken out of the painting first, and the rod itself goes over all of
 * them last, carried round. `after`: the small wheels, which go round behind the rod.
 */
export const driven = (w: { readonly xs: readonly number[]; readonly y: number; readonly r: number; readonly hub: number; readonly rod: readonly [eye: number, half: number]; readonly speed: number; readonly in?: Area }, small: readonly Part[] = []): readonly Part[] => {
  const [eye, half] = w.rod;
  const gaps = w.xs.slice(1).map((x, i) => [w.xs[i]! + w.r + 2, x - w.xs[i]! - 2 * w.r - 4] as const).filter(([, wide]) => wide > 6);
  return [
    ...gaps.flatMap(([x, wide]): readonly Part[] => [
      { kind: "patch", in: { at: box(x, w.y - half - 1, wide, half + 1), soft: 2 }, from: [0, -half - 4] },
      { kind: "patch", in: { at: box(x, w.y, wide, half + 1), soft: 2 }, from: [0, half + 4] },
    ]),
    ...w.xs.map((x): Part => ({ kind: "wheel", c: [x, w.y], hub: w.hub, r: [0, w.r], spokes: 10, clean: 234, speed: w.speed, ...(w.in === undefined ? {} : { in: w.in }) })),
    ...small,
    { kind: "cut", of: { at: rod(w.xs, w.y, eye, half), soft: 1.5 }, goes: { how: "crank", r: Math.round(w.r * 0.23), speed: w.speed, from: 90 } },
  ];
};
/** A small wheel of eight spokes, not driven. */
export const runs = (x: number, y: number, r: number, hub: number, speed: number): Part => ({ kind: "wheel", c: [x, y], hub, r: [0, r], spokes: 8, clean: 247.5, speed });
