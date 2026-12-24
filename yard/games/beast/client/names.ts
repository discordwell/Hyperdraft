// A card's name in the little room a snapshot of a full hand has: whole, on one line where it can stand on one, as large as
// it fits, and no word broken (asked for so, 2026-12-23 and 24): a long one has its letters closer, then smaller. Never cut,
// never ended by dots. Pure.

import { TRACK, widthOf } from "./letters.ts";

/** The letters as close as the face's own files set them, for a word that is a little too wide. */
const CLOSE = 0;
/** How wide `text` stands in the display face at `px`, its letters `track` ems apart. */
export const capsW = (text: string, px: number, track: number = TRACK): number => widthOf(text, px, "loud", track);

export type NameSet = { readonly lines: readonly string[]; readonly px: number; readonly track: number };

/** `title` in lines no wider than `room`; null where a word is wider. A word with a hyphen of its own may end a line there. */
function linesOf(title: string, px: number, track: number, room: number): readonly string[] | null {
  const lines: string[] = [];
  let joins = "";
  for (const piece of title.split(/(?<=-)|(\s+)/).filter((x) => x !== undefined && x !== "")) {
    if (/^\s+$/.test(piece)) {
      joins = " ";
      continue;
    }
    const with_ = lines.length === 0 ? piece : `${lines.at(-1)}${joins}${piece}`;
    if (capsW(with_, px, track) <= room) lines.splice(-1, 1, with_);
    else if (capsW(piece, px, track) <= room) lines.push(piece);
    else return null;
    joins = "";
  }
  return lines;
}

/**
 * How a name is set in `room` px: on one line, at the largest of `sizes` that holds it, down to `one`, its letters closer
 * before they are smaller (as asked, 2026-12-24). Where it is too long for that it goes over at most `most` lines of a size:
 * down to `good` px its letters keep their own room before they come closer. Null where not even the smallest holds it.
 */
export function setName(title: string, room: number, most: (px: number) => number, sizes: readonly number[], good: number, one: number): NameSet | null {
  for (const px of sizes) if (px >= one) for (const track of [TRACK, CLOSE]) if (capsW(title, px, track) <= room) return { lines: [title], px, track };
  const [large, small] = [sizes.filter((px) => px >= good), sizes.filter((px) => px < good)];
  for (const [px, track] of [...large.map((px) => [px, TRACK] as const), ...large.map((px) => [px, CLOSE] as const), ...small.flatMap((px) => [[px, TRACK] as const, [px, CLOSE] as const])]) {
    const lines = linesOf(title, px, track, room);
    if (lines !== null && lines.length <= most(px)) return { lines, px, track };
  }
  return null;
}

/** The same where it has to stand whatever its room: its words one under the other at the smallest size. */
export const nameIn = (title: string, room: number, most: (px: number) => number, sizes: readonly number[], good: number, one: number): NameSet => setName(title, room, most, sizes, good, one) ?? { lines: title.split(/\s+/), px: sizes.at(-1)!, track: CLOSE };
/** How wide the longest of `names` stands on one line, in ems, its letters as close as they come. */
export const longestOf = (names: readonly string[]): number => Math.max(0, ...names.map((x) => capsW(x, 1, CLOSE)));
