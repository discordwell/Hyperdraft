// The story's pictures painted whole (the coordinator, 2026-12-23): a page with a painting of its own shows that, and one
// without is put together as before (art.tsx `panel`), so a painting is shown the day its file lands and nobody changes a
// line for it. The file is `art-runs/yard-beast/final/gloss/whole.<key>.webp`, the page's key with its slash a dot
// (`whole.scene.a3-end-gate.webp`), 1672 by 941; the painters' order names each (`art-runs/yard-beast/asks`). It is laid
// in its frame as every page is, by what must stay in it (framing.ts `PAGE_KEPT`).

import type { Size } from "../../../packages/shell/src/game.ts";
import { classWords, firstMark, warningWords } from "./skin/day_one.ts";
import { scp2006ShutIn } from "./skin/shut_in_2006.ts";
import { scp1471ShutIn } from "./skin/shut_in_1471.ts";
import { scp3199ShutIn } from "./skin/shut_in_3199.ts";
import { scp939ShutIn } from "./skin/shut_in_939.ts";

/** The paintings there are, each file's address by its page's key. */
export type Wholes = Readonly<Record<string, string | undefined>>;

const NAMED = "whole.";

/** The paintings among the art run's finals, those by their names there. */
export const wholesIn = (finals: Readonly<Record<string, string>>): Wholes =>
  Object.fromEntries(Object.entries(finals).flatMap(([name, url]) => (name.startsWith(NAMED) ? [[name.slice(NAMED.length).replaceAll(".", "/"), url]] : [])));

/** His cell on day one, which is no page of its own: the last page has it in the middle of his block (back_in.tsx). */
export const DAY_ONE = "panel/day_one";
/** A page with no painting of its own that is another's with something drawn on it: day one is the morning with one stroke on the wall. */
export const DRAWN_ON: Readonly<Record<string, { readonly page: string; readonly drawn: () => string } | undefined>> = {
  [DAY_ONE]: { page: "scene/a3-end-morning", drawn: firstMark },
  "scene/a1-close-939": { page: "scene/a1-close", drawn: scp939ShutIn },
  "scene/a1-close-2006": { page: "scene/a1-close", drawn: scp2006ShutIn },
  "scene/a2-close-1471": { page: "scene/a2-close", drawn: scp1471ShutIn },
  // Its second half is the first half's page wherever its own painting is not there.
  "scene/a2-close-1471-lens": { page: "scene/a2-close-1471", drawn: () => "" },
  "scene/a2-close-3199": { page: "scene/a2-close", drawn: scp3199ShutIn },
};

/** What the game writes over a painting: a painter leaves those places empty. */
const WRITTEN: Readonly<Record<string, (() => string) | undefined>> = {
  "scene/a3-end-room-open": () => warningWords("open"),
  "scene/a3-end-room-shut": () => warningWords("shut"),
  "scene/a3-end-kept": () => warningWords("shut"),
  "scene/a3-end-page": classWords,
};

/**
 * Each painting's own colour, all of its file drawn down to one point (`convert <file> -resize 1x1! txt:-`): the ground of its
 * page until it is there, as the title has one. One with none here comes over the page's black. Regression (filmed,
 * 2026-12-24): an act's boss stood in its cell on black, a moment before the room they are drawn over.
 */
const GROUND: Readonly<Record<string, string | undefined>> = {
  "panel/day_one": "#758588", "panel/end_card": "#766c87", "panel/intro_1": "#71868f", "panel/intro_2": "#476e76", "panel/intro_3": "#375666",
  "panel/loss": "#79999b", "panel/reading": "#93acb2", "panel/together": "#607186",
  "scene/a1-close": "#688994", "scene/a2-close": "#5e838a", "scene/a3-open": "#5b5e88", "scene/a3-home": "#5e8492",
  "scene/a3-end": "#5a678e", "scene/a3-end-after-you": "#45696f", "scene/a3-end-gate": "#595e8f", "scene/a3-end-inside": "#435e74",
  "scene/a3-end-kept": "#5e7696", "scene/a3-end-morning": "#748588", "scene/a3-end-page": "#9acdc7", "scene/a3-end-room-open": "#667b9d",
  "scene/a3-end-room-shut": "#627c98", "scene/a3-end-waiting": "#151f2d",
};

/**
 * What the game draws on a page's painting, seen only once that painting is there, so that it comes with it (the
 * coordinator, 2026-12-24: "the boss's strips … come in with their painting. Until it is there the strip holds the place
 * with its ground alone").
 */
export const withPainting = (drawn: string): string => (drawn === "" ? "" : `<g mask="url(#painting-there)">${drawn}</g>`);

/** A page's painting, with what the game writes on it, in the paintings' measure; null for one with none. */
export function wholeOf(key: string, wholes: Wholes, { w, h }: Size): string | null {
  const url = wholes[key], ground = GROUND[key];
  // The mask is the painting itself, three times as wide and high: a frame shows some of its page past the painting's edge.
  const there = `<mask id="painting-there" maskUnits="userSpaceOnUse" x="${-w}" y="${-h}" width="${3 * w}" height="${3 * h}" style="mask-type:alpha"><use href="#painting" transform="translate(${-w} ${-h}) scale(3)"/></mask>`;
  if (url !== undefined) return `${ground === undefined ? "" : `<rect width="${w}" height="${h}" fill="${ground}"/>`}<image data-whole="${key}" href="${url}" id="painting" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/>${there}${WRITTEN[key]?.() ?? ""}`;
  const on = DRAWN_ON[key], under = on === undefined ? null : wholeOf(on.page, wholes, { w, h });
  return under === null ? null : under + withPainting(on!.drawn());
}
