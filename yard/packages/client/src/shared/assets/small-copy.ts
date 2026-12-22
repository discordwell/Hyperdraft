// A picture at the size it is mostly drawn. A card's painting is served as large as a card is ever held up and a face as
// large as whoever keeps a shop stands (scripts/picture-sizes.ts), three times the hand's and ten times a speech bubble's;
// the build puts a small copy beside each (scripts/pictures.ts), and what is drawn no larger than the copy asks for that
// alone. On the owner's line a hand of five is a second sooner.

import { ahead } from "./ahead.ts";
import { fileAt, nameOf, SMALL, SMALL_NAME } from "./carried.ts";
import { artBase, artStatus } from "./resolve.ts";

/** Where the small copy of the picture at `url` is, or null for one with none. */
export function smallCopyOf(url: string): string | null {
  const file = artStatus().real[`${nameOf(url)}.${SMALL_NAME}`];
  return file === undefined ? null : fileAt(`${artBase()}${file}`);
}

/**
 * How a picture is shown in a window of `within` CSS pixels (absent: it may be drawn larger than it says): the file, and
 * the small copy to stand under it until it comes, where the page has that already.
 */
export function pictureIn(url: string, within: { readonly w: number; readonly h: number } | undefined): { readonly url: string; readonly under: string | null } {
  const small = smallCopyOf(url);
  if (small === null) return { url, under: null };
  const most = nameOf(url).startsWith("bust.") ? SMALL.bust : SMALL.card;
  const k = typeof devicePixelRatio === "number" ? devicePixelRatio : 1;
  if (within !== undefined && within.w * k <= most.w && within.h * k <= most.h) return { url: small, under: null };
  return { url, under: ahead.has(small) ? small : null };
}
