// The story's painted pages as the pack holds them (core `EndingSlot`, `RowScene`): a scene's lines two at a press, all of them
// over its one painting, which the client's film goes on through (client/film/pages.tsx). Pure.

import type { ActNo, Condition, EndingSays, EndingSlot, Line, RowScene } from "../../../packages/core/src/index.ts";
import type { Scene } from "../../../packages/lint/src/story/types.ts";

/** A list in twos, the last alone where they are odd. */
export const twoByTwo = <T>(xs: readonly T[]): (readonly T[])[] => Array.from({ length: Math.ceil(xs.length / 2) }, (_, i) => xs.slice(2 * i, 2 * i + 2));

/** One press's lines, in the core's shape. */
export function saysOf(lines: readonly Line[]): EndingSays {
  const [a, b, ...more] = lines;
  if (more.length > 0) throw new Error(`content/pages.ts: ${lines.length} lines at one press`);
  return a === undefined ? [] : b === undefined ? [a] : [a, b];
}

/** The painting a scene has, by its key in the bible. */
export const paintingOf = (key: string): string => `scene/${key}`;

/** A scene as its pages: its lines two at a press, over its own painting or another; without a word, the painting alone. */
export const pagesOf = (s: Pick<Scene, "key">, lines: readonly Line[], when: readonly Condition[] = [], painting = paintingOf(s.key)): EndingSlot[] =>
  (lines.length === 0 ? [[]] : twoByTwo(lines)).map((two) => [{ when, panel: painting, says: saysOf(two) }]);

/** The row a scene plays before, counted as the core counts: that row's day in the bible, less one. */
export const rowBefore = (s: Pick<Scene, "day">): number => Math.ceil(s.day) - 1;

/** A scene played as he comes to a row (map.ts `PLAN.scenes`). */
export const rowScene = (act: ActNo, s: Scene, lines: readonly Line[]): RowScene => ({ id: s.key, act, row: rowBefore(s), panels: pagesOf(s, lines) });
