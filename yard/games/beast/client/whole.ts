// The story's pictures, each painted whole (the coordinator, 2026-12-23): a page's painting is
// `art-runs/yard-beast/final/gloss/whole.<key>.webp`, the page's key with its slash a dot (`whole.scene.a3-end-page.webp`),
// 1672 by 941, and the build finds it by that name. The words in a picture (the paper on a door, his page in the book) are
// painted with it. It is laid in its frame by what must stay in it (framing.ts `PAGE_KEPT`). How each was ordered:
// `art-runs/yard-beast/asks`.

import type { Size } from "../../../packages/shell/src/game.ts";

/** The paintings there are, each file's address by its page's key. */
export type Wholes = Readonly<Record<string, string | undefined>>;

const NAMED = "whole.";

/** The paintings among the art run's finals, those by their names there. */
export const wholesIn = (finals: Readonly<Record<string, string>>): Wholes =>
  Object.fromEntries(Object.entries(finals).flatMap(([name, url]) => (name.startsWith(NAMED) ? [[name.slice(NAMED.length).replaceAll(".", "/"), url]] : [])));

/** His cell on day one, which is no page of its own: the last page has it in the middle of his block (back_in.tsx). */
export const DAY_ONE = "panel/day_one";

/**
 * Each painting's own colour, all of its file drawn down to one point (`convert <file> -resize 1x1! txt:-`): the ground of its
 * page until it is there, as the title has one. One with none here comes over the page's black. Regression (filmed,
 * 2026-12-24): what the game draws on a page stood on black, a moment before the room it is drawn over.
 */
const GROUND: Readonly<Record<string, string | undefined>> = {
  "panel/intro_1": "#575548", "panel/together": "#595343",
  "scene/a1-close": "#4f4f48", "scene/a1-close-939": "#4d4d46", "scene/a1-close-2006": "#4f4f47", "panel/loss": "#545044",
  "panel/reading": "#63584a", "scene/a2-close": "#4f4d41", "scene/a2-close-1471": "#4d4c40", "scene/a2-close-1471-lens": "#59564a",
  "scene/a2-close-3199": "#4e4c40", "scene/a2-close-book": "#46453f", "scene/a3-open": "#3d413f",
  "scene/a3-end-morning-99": "#4f4f45", "scene/a3-end-last": "#49473f", "scene/a3-end": "#3c3a34", "scene/a3-end-loose": "#3a3933",
  "scene/a3-end-kept": "#454038", "scene/a3-end-inside": "#545247",
  "scene/a3-end-page": "#665f4f", "scene/a3-end-morning": "#4f4f45", "panel/day_one": "#575448",
  "panel/end_card": "#6b5947",
  "scene/a1-open": "#504d44", "scene/a1-plan": "#535349", "scene/a1-camera": "#4c4c42", "scene/a3-roof": "#353934",
  "scene/a3-hatch": "#54584c", "scene/a3-all-of-it": "#736f64", "scene/a3-end-grass": "#5b5648", "scene/a3-end-w": "#46463c",
  "scene/a3-front-door": "#3a3a34", "scene/a3-not-this-one": "#4f5247", "scene/a3-cell-3125": "#515145", "scene/a3-the-log": "#504f44", "scene/a3-whole": "#61584f",
};

/**
 * What the game draws on a page's painting, seen only once that painting is there, so that it comes with it (the
 * coordinator, 2026-12-24: "the boss's strips … come in with their painting. Until it is there the strip holds the place
 * with its ground alone").
 */
export const withPainting = (drawn: string): string => (drawn === "" ? "" : `<g mask="url(#painting-there)">${drawn}</g>`);

/** A page's painting, in the paintings' measure; null for one with none. */
export function wholeOf(key: string, wholes: Wholes, { w, h }: Size): string | null {
  const url = wholes[key], ground = GROUND[key];
  if (url === undefined) return null;
  // The mask is the painting itself, three times as wide and high: a frame shows some of its page past the painting's edge.
  const there = `<mask id="painting-there" maskUnits="userSpaceOnUse" x="${-w}" y="${-h}" width="${3 * w}" height="${3 * h}" style="mask-type:alpha"><use href="#painting" transform="translate(${-w} ${-h}) scale(3)"/></mask>`;
  return `${ground === undefined ? "" : `<rect width="${w}" height="${h}" fill="${ground}"/>`}<image data-whole="${key}" href="${url}" id="painting" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>${there}`;
}
