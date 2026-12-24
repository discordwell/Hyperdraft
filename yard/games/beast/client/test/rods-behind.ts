// The open cage's bars past the sixth, which the stage draws behind whoever is in it (skin/cage-back.ts): a page's markup has the
// first six alone, so a test that counts them counts these besides.

import type { Rods } from "../shape.tsx";
import type { Strip } from "../skin/cage-back.ts";
import { behind } from "../skin/cage-back.ts";

export const SIZE = { w: 300, h: 200 } as const;
/** What is drawn at the back and the side of a cage of `SIZE`, right of him on a desk's stage. */
export const back = (bars: Rods): readonly Strip[] => behind(SIZE, { bow: 0, gate: 1 }, 0.8, bars, { x: 420, y: 380, stage: { w: 1700, h: 580 } });
/** A bar behind, of whatever ink, and none of the rails it stands in. */
export const stands = ({ line }: Strip): boolean => Math.abs(line.at(-1)![1] - line[0]![1]) > 40;

/** How many stand there pale, how many are dashes a held card would put up, and how many places are left empty. */
export function behindOf(bars: Rods): { readonly pale: number; readonly held: number; readonly empty: number } {
  const all = back(bars), up = back({ ...bars, wall: 0, more: 0 });
  return {
    pale: all.filter((x) => x.ink === "pale").length,
    // As many as there are places they stand at.
    held: new Set(all.filter((x) => x.ink === "held").map((x) => `${x.dark} ${Math.round(x.line[0]![0] / 2)}`)).size,
    // An empty place is the two ends its bar would sit in: short, and there for the wall alone.
    empty: (all.filter((x) => x.ink === "steel" && !stands(x) && x.width < 7).length - up.filter((x) => x.ink === "steel" && !stands(x) && x.width < 7).length) / 2,
  };
}
