// A card's name in the little room a snapshot of a full hand has: whole and as large as it fits, and a long word that does
// not fit parted where one says it apart (SUR-PRISE!). Never cut, never ended by dots. Pure.

/** The long words of the cards' names, parted. */
const PARTED = new Map(
  `ac-ross bar-gain bar-rier be-hind big-gest card-board chal-lenge cir-cuit com-pany con-ta-gious cov-ers dom-ino
  dou-ble en-core every-body fea-ture flick-er give-away hun-dred lou-der mea-sure mega-phone mon-ster musi-cal
  night-mare no-body ob-ser-vation over-night peeka-boo pre-miere pres-sure pre-vi-ously re-action ring-ing sam-ples
  scaf-fold-ing shoul-der speak-er sub-scribe super-fan sur-prise ter-rors thumb-nail un-box-ing ware-house win-ner
  your-self`.split(/\s+/).map((w) => [w.replaceAll("-", ""), w.split("-").map((p) => p.length)] as const),
);
/** The pieces a word may be parted in, each but the last with the hyphen it then ends with; one with a hyphen of its own parts there. */
function piecesOf(word: string): readonly string[] {
  if (word.includes("-")) return word.split(/(?<=-)/);
  const cut = PARTED.get((/^[A-Za-z]+/.exec(word)?.[0] ?? "").toLowerCase()) ?? [];
  let from = 0;
  return cut.map((n, i) => (i === cut.length - 1 ? word.slice(from) : word.slice(from, (from += n))));
}

/** How wide the display face's capitals are at the most, in thousandths of its size: Arial's, the widest of its fonts (skin.tsx `fonts`). */
const CAPS: Readonly<Record<string, number>> = { A: 667, B: 667, C: 722, D: 722, E: 667, F: 611, G: 778, H: 722, I: 278, J: 500, K: 667, L: 556, M: 833, N: 722, O: 778, P: 667, Q: 778, R: 722, S: 667, T: 611, U: 722, V: 667, W: 944, X: 667, Y: 667, Z: 611, " ": 278, "!": 278, ",": 278, ".": 278, "'": 191, "-": 333, "+": 584 };
/** How wide `text` stands in the display face at `px`, its letters not spaced out. */
export const capsW = (text: string, px: number): number => ([...text.toUpperCase()].reduce((w, c) => w + (CAPS[c] ?? 778), 0) * px) / 1000;

/** `title` in lines no wider than `room` at `px`; null where a word is wider, parted too if `parts`. */
function linesOf(title: string, px: number, room: number, parts: boolean): readonly string[] | null {
  const lines: string[] = [];
  const fits = (x: string): boolean => capsW(x, px) <= room;
  for (const word of title.split(/\s+/)) {
    const last = lines.at(-1);
    if (last !== undefined && fits(`${last} ${word}`)) lines[lines.length - 1] = `${last} ${word}`;
    else if (fits(word)) lines.push(word);
    else {
      const pieces = parts ? piecesOf(word) : [];
      if (pieces.length === 0) return null;
      let line = "";
      for (const [i, piece] of pieces.entries()) {
        const parted = (x: string): string => (i === pieces.length - 1 || x.endsWith("-") ? x : `${x}-`);
        if (line !== "" && !fits(parted(line + piece))) {
          lines.push(line.endsWith("-") ? line : `${line}-`);
          line = "";
        }
        line += piece;
        if (!fits(parted(line))) return null;
      }
      lines.push(line);
    }
  }
  return lines;
}

export type NameSet = { readonly lines: readonly string[]; readonly px: number };

/**
 * How a name is set in `room` px and at most `most` lines of a size: at the largest of `sizes` that holds it. Down to `good` px its
 * words stay whole before a larger size parts one. Null where not even the smallest holds it.
 */
export function setName(title: string, room: number, most: (px: number) => number, sizes: readonly number[], good: number): NameSet | null {
  const set = (px: number, parts: boolean): NameSet | null => {
    const lines = linesOf(title, px, room, parts);
    return lines === null || lines.length > most(px) ? null : { lines, px };
  };
  const [large, small] = [sizes.filter((px) => px >= good), sizes.filter((px) => px < good)];
  for (const px of large) { const s = set(px, false); if (s !== null) return s; }
  for (const px of large) { const s = set(px, true); if (s !== null) return s; }
  for (const px of small) { const s = set(px, false) ?? set(px, true); if (s !== null) return s; }
  return null;
}

/** The same where it has to stand whatever its room: its words one under the other at the smallest size. */
export const nameIn = (title: string, room: number, most: (px: number) => number, sizes: readonly number[], good: number): NameSet => setName(title, room, most, sizes, good) ?? { lines: linesOf(title, sizes.at(-1)!, room, true) ?? title.split(/\s+/), px: sizes.at(-1)! };
