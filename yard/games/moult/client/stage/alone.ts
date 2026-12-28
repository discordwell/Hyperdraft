// Where a foe's pictures are filed, and which of them shows it by itself, at rest: for the stage, the wiki and the wiki's site.

import type { Pic } from "./pictures.ts";
import { PICTURES } from "./pictures.ts";

/** Loy in the shell of a boss has that boss's own. */
export const dirOf = (foe: string): string => {
  // What she left him he wears as he wore her old one.
  const id = foe === "loy_cast" && PICTURES["foe/loy-her/rest"] !== undefined ? "loy-her" : foe.replaceAll("_", "-"), boss = id.replace(/^loy-/, "");
  return `foe/${PICTURES[`foe/${id}/rest`] === undefined && PICTURES[`foe/${boss}/rest`] !== undefined ? boss : id}`;
};

type Box = readonly [left: number, top: number, right: number, bottom: number];
/** The lords inside the King's suit have no picture but their part of it, each on a sheet as large as the suit's: which, and where on it, px. */
const IN_SUIT: Readonly<Record<string, { readonly part: string; readonly on: Box }>> = {
  lord_head: { part: "head", on: [0, 26, 737, 500] },
  lord_claw: { part: "claw", on: [640, 0, 1133, 520] },
  lord_legs: { part: "legs", on: [194, 574, 734, 1288] },
};
/** The picture of a foe by itself; `on`: only so much of its sheet is it. */
export function aloneOf(foe: string): { readonly pic: Pic; readonly on?: Box } | null {
  const lord = IN_SUIT[foe], pic = PICTURES[lord === undefined ? `${dirOf(foe)}/rest` : `foe/king-at-nineteen/part-${lord.part}`];
  return pic === undefined ? null : lord === undefined ? { pic } : { pic, on: lord.on };
}
