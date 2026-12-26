// A picture at the size it is mostly drawn. A card's painting is served as large as a card is ever held up and a face as
// large as whoever keeps a shop stands (scripts/picture-sizes.ts), three times the hand's and ten times a speech bubble's;
// the build puts a small copy beside each (scripts/pictures.ts), and what is drawn no larger than the copy asks for that
// alone. On the owner's line a hand of five is a second sooner.

import { ahead } from "./ahead.ts";
import { FACE_NAME, fileAt, nameOf, SMALL, SMALL_NAME, smallOf } from "./carried.ts";
import { isAsked, isReady } from "./ready.ts";
import { artBase, artStatus } from "./resolve.ts";

/** Where the small copy of the picture at `url` is, or null for one with none. */
export const smallCopyOf = (url: string): string | null => copyOf(url, SMALL_NAME);

/**
 * Where the face cut from the figure painted at `url` is: a square with the face's disc in its middle, half as wide; or
 * null for one with none. In a fight the figure is a body, and the whole painting came only for the face on its plate.
 */
export const faceCopyOf = (url: string): string | null => copyOf(url, FACE_NAME);

function copyOf(url: string, name: string): string | null {
  const file = artStatus().real[`${nameOf(url)}.${name}`];
  return file === undefined ? null : fileAt(`${artBase()}${file}`);
}

/**
 * How a picture is shown in a window of `within` CSS pixels (absent: it may be drawn larger than it says): the file, and
 * the small copy to stand under it until it comes, where the page has that or has asked for it: one that comes a moment
 * after the page did is shown as it comes.
 */
export function pictureIn(url: string, within: { readonly w: number; readonly h: number } | undefined): { readonly url: string; readonly under: string | null } {
  const small = smallCopyOf(url);
  if (small === null) return { url, under: null };
  const most = smallOf(nameOf(url)) ?? SMALL.card;
  const k = typeof devicePixelRatio === "number" ? devicePixelRatio : 1;
  if (within !== undefined && within.w * k <= most.w && within.h * k <= most.h) return { url: small, under: null };
  return { url, under: ahead.has(small) || isReady(small) || isAsked(small) ? small : null };
}
