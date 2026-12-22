// How large things may be so that all of them stand in a place, and in what letters a card's words fit on it. Reckoned
// before anything is drawn, so a page knows whether its cards can speak for themselves.

/** The largest a thing of `n` may be so that all stand in `w` by `h`: its width, for things `tall` times as high as wide. */
export function fit(n: number, w: number, h: number, tall: number, most: number, gap = 12): number {
  let best = 0;
  for (let cols = 1; cols <= Math.max(1, n); cols++) {
    const rows = Math.ceil(n / cols);
    best = Math.max(best, Math.min((w - gap * (cols - 1)) / cols, (h - gap * (rows - 1)) / rows / tall));
  }
  return Math.floor(Math.min(most, best));
}

/** What is written on a card. */
export type Written = { readonly name: string; readonly way: string | null; readonly text: string };

/** A card lower than this for its width lies on its side: the picture left, the words beside it. */
export const lies = (w: number, h: number): boolean => h < w * 0.84;
/** How much of a card that lies its picture takes. */
export const aside = (w: number): number => (w < 240 ? 0.34 : 0.4);

/** The mean width of a letter for its height, a little more than was measured. */
const LETTER = 0.5;
/** The lines a sentence takes when `most` letters stand in one; none if a word is longer than that. */
function lines(says: string, most: number): number {
  let [n, at] = [1, 0];
  for (const word of says.split(/ |(?<=-)/)) {
    if (word.length > most) return Infinity;
    if (at > 0 && at + 1 + word.length > most) { n++; at = 0; }
    at += (at > 0 ? 1 : 0) + word.length;
  }
  return n;
}
/** The largest letters in which all of this stands on a card of `w` by `h`; 0 when they would be smaller than `least`. */
export function letters({ name, way, text }: Written, w: number, h: number, least = 11): number {
  const [across, down] = lies(w, h) ? [w * (0.95 - aside(w)), h * 0.86] : [w * 0.8, h * 0.64];
  for (let size = 16; size >= least; size -= 0.5) {
    const most = across / (size * LETTER);
    const high = lines(name, most / 1.3) * 1.36 + (way === null ? 0 : lines(way, most / 1.05) * 1.1) + lines(text, most) * 1.24 + 0.9;
    if (high * size <= down) return size;
  }
  return 0;
}

export type Laid = { readonly cols: number; readonly w: number; readonly h: number; /** The letters most of the words stand in; 0: they do not fit. */ readonly size: number };
/**
 * A table for all of these cards in `w` by `h`: the one with the largest letters, and of those the one with the largest
 * cards. The few with the most to say are left out of the reckoning, or one of them would make all the others small.
 */
export function laid(cards: readonly Written[], w: number, h: number, gap: number, most = 290): Laid {
  let best: Laid = { cols: 1, w: 0, h: 0, size: 0 };
  for (let cols = 1; cols <= cards.length; cols++) {
    const rows = Math.ceil(cards.length / cols);
    const high = (h - gap * (rows - 1)) / rows;
    const cw = Math.floor(Math.min(most, (w - gap * (cols - 1)) / cols, high * 2));
    const ch = Math.floor(Math.min(high, cw * 1.42));
    // Beyond 14.5 a larger card is better than larger letters.
    const size = Math.min(14.5, cards.map((c) => letters(c, cw, ch)).sort((a, b) => a - b)[Math.floor(cards.length * 0.13)] ?? 0);
    if (size > best.size || (size === best.size && cw * ch > best.w * best.h)) best = { cols, w: cw, h: ch, size };
  }
  return best;
}
/** The letters of one card of a table: smaller where it has more to say; 0 when even that does not do. */
export const lettersAt = ({ w, h, size }: Laid, card: Written): number => (size === 0 ? 0 : Math.min(size, letters(card, w, h, 9.5)));

/** A table that begins where its words can be read: at the first of `tops` where they are large enough, else where they are largest. */
export function below(cards: readonly Written[], w: number, h: number, gap: number, tops: readonly [number, ...number[]], most?: number): Laid & { readonly top: number } {
  let best: (Laid & { readonly top: number }) | null = null;
  for (const top of tops) {
    const it = { ...laid(cards, w, h - top, gap, most), top };
    if (best === null || it.size > best.size) best = it;
    if (it.size >= 12) break;
  }
  return best as Laid & { readonly top: number };
}
