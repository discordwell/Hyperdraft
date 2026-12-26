// The sky over an act's page: she flies in it, with exactly the containers in her ribs that she had aboard then. One
// painting has her full, one empty; each box is cut out of the first (`boxes.json`, traced by sky.py), from her bow on.

import type { Art } from "../draw.ts";
import SHAPES from "./boxes.json" with { type: "json" };

/** The two paintings a sky is made of, the empty one first, by the act. */
export const skyOf = (act: string): readonly [string, string] => [`sky-${act}-empty`, `sky-${act}`];
export function laden(act: string, n: number, [empty, full]: readonly string[]): Art | null {
  const of = (SHAPES as Readonly<Record<string, { readonly w: number; readonly h: number; readonly boxes: readonly string[] }>>)[act];
  if (of === undefined) return null;
  const { w, h } = of, on = of.boxes.slice(0, n).join("");
  return { w, h, svg: `<image href="${empty}" width="${w}" height="${h}"/>${on === "" ? "" : `<clipPath id="hf-sky-${act}-${n}"><path d="${on}"/></clipPath><g clip-path="url(#hf-sky-${act}-${n})"><image href="${full}" width="${w}" height="${h}"/></g>`}` };
}
