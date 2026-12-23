// A card's name in the little room a snapshot of a full hand has: whole, as large as it fits, and no word broken (asked for
// so, 2026-12-23): a long one has its letters closer, then smaller. Never cut, never ended by dots. Pure.

/** How wide the display face's capitals are at the most, in thousandths of its size: Arial's, the widest of its fonts (skin.tsx `fonts`). */
const CAPS: Readonly<Record<string, number>> = { A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722, I: 278, J: 500, K: 667, L: 556, M: 833, N: 722, O: 778, P: 667, Q: 778, R: 722, S: 667, T: 611, U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611, " ": 278, "!": 278, ",": 278, ".": 278, "'": 191, "-": 333, "+": 584 };
/** The letters closer than the face sets them, in ems, for a word that is a little too wide. */
const CLOSE = -0.06;
/** How wide `text` stands in the display face at `px`, its letters `track` ems apart. */
export const capsW = (text: string, px: number, track = 0): number => [...text.toUpperCase()].reduce((w, c) => w + (CAPS[c] ?? 778) / 1000 + track, 0) * px;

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
 * How a name is set in `room` px and at most `most` lines of a size: at the largest of `sizes` that holds it. Down to
 * `good` px it keeps its letters' own room before they come closer. Null where not even the smallest holds it.
 */
export function setName(title: string, room: number, most: (px: number) => number, sizes: readonly number[], good: number): NameSet | null {
  const [large, small] = [sizes.filter((px) => px >= good), sizes.filter((px) => px < good)];
  for (const [px, track] of [...large.map((px) => [px, 0] as const), ...large.map((px) => [px, CLOSE] as const), ...small.flatMap((px) => [[px, 0] as const, [px, CLOSE] as const])]) {
    const lines = linesOf(title, px, track, room);
    if (lines !== null && lines.length <= most(px)) return { lines, px, track };
  }
  return null;
}

/** The same where it has to stand whatever its room: its words one under the other at the smallest size. */
export const nameIn = (title: string, room: number, most: (px: number) => number, sizes: readonly number[], good: number): NameSet => setName(title, room, most, sizes, good) ?? { lines: title.split(/\s+/), px: sizes.at(-1)!, track: CLOSE };
