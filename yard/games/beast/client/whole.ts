// The story's pictures, each painted whole (the coordinator, 2026-12-23): a page's painting is
// `art-runs/yard-beast/final/gloss/whole.<key>.webp`, the page's key with its slash a dot (`whole.scene.a3-end-gate.webp`),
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
  "panel/intro_1": "#655956", "panel/intro_2": "#40454b", "panel/intro_3": "#585855", "panel/together": "#615856",
  "scene/a1-close": "#525257", "scene/a1-close-939": "#515156", "scene/a1-close-2006": "#525257", "panel/loss": "#5b575e",
  "panel/reading": "#635b5e", "scene/a2-close": "#4f4c51", "scene/a2-close-1471": "#4f4d51", "scene/a2-close-1471-lens": "#575758",
  "scene/a2-close-3199": "#4f4c4f", "scene/a2-close-book": "#453a45", "scene/a3-open": "#52525a", "scene/a3-home": "#4b4952",
  "scene/a3-end": "#4d4248", "scene/a3-end-loose": "#4c4048", "scene/a3-end-room-open": "#534e5b", "scene/a3-end-room-shut": "#53565b",
  "scene/a3-end-kept": "#554e4e", "scene/a3-end-gate": "#565151", "scene/a3-end-after-you": "#5d4d49", "scene/a3-end-inside": "#665a5a",
  "scene/a3-end-waiting": "#443e41", "scene/a3-end-page": "#866e61", "scene/a3-end-morning": "#675a57", "panel/day_one": "#625351",
  "panel/end_card": "#6c5a4d",
  "scene/a1-open": "#5c4d4b", "scene/a1-plan": "#605d63", "scene/a1-camera": "#5a5153", "scene/a3-roof": "#394255",
  "scene/a3-all-of-it": "#3a353e", "scene/a3-end-w": "#514a59",
  "scene/a3-front-door": "#505056", "scene/a3-not-this-one": "#575a5a", "scene/a3-cell-3125": "#4c485c", "scene/a3-the-log": "#554f55",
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
