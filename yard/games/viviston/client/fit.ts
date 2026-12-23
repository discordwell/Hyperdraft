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
export type Written = { /** What stands under its words, on lines of its own. */ readonly foot?: string; readonly name: string; readonly way: string | null; readonly text: string; /** The same words in pieces: those that a way has changed are written stronger. */ readonly spans?: readonly { readonly text: string; readonly changed: boolean }[] };

/** A card lower than this for its width lies on its side: the picture left, the words beside it. */
export const lies = (w: number, h: number): boolean => h < w * 0.84;
/** How much of a card that lies its picture takes. */
export const aside = (w: number): number => (w < 240 ? 0.34 : 0.4);

/** How wide the letters from the space to the tilde are, in hundredths of their height: as the browser measured the game's faces. */
const WIDE = {
  plain: [20, 32, 26, 66, 56, 85, 66, 13, 26, 26, 40, 50, 26, 39, 28, 40, 56, 35, 54, 51, 55, 51, 51, 47, 52, 52, 34, 31, 50, 50, 50, 46, 83, 61, 63, 61, 62, 60, 57, 61, 65, 26, 58, 61, 57, 71, 68, 62, 59, 58, 61, 58, 57, 65, 59, 88, 59, 57, 55, 38, 40, 38, 45, 48, 19, 51, 55, 52, 55, 53, 36, 53, 54, 25, 24, 50, 23, 83, 54, 54, 55, 55, 36, 48, 36, 54, 47, 72, 48, 46, 44, 30, 17, 30, 50],
  strong: [20, 33, 32, 68, 57, 83, 69, 15, 32, 32, 40, 49, 26, 40, 27, 45, 57, 35, 55, 53, 58, 53, 53, 49, 53, 53, 35, 31, 49, 49, 49, 50, 82, 65, 62, 61, 62, 59, 56, 61, 64, 26, 58, 62, 57, 71, 67, 62, 59, 59, 61, 59, 58, 64, 61, 88, 62, 60, 55, 40, 45, 40, 46, 51, 22, 52, 56, 53, 56, 54, 38, 55, 54, 25, 25, 52, 24, 83, 54, 56, 56, 56, 38, 49, 37, 54, 50, 76, 52, 49, 45, 35, 19, 35, 52],
  name: [25, 26, 45, 54, 54, 77, 74, 25, 26, 26, 38, 54, 26, 37, 26, 25, 54, 54, 54, 54, 54, 54, 54, 54, 54, 54, 26, 26, 54, 54, 54, 48, 81, 76, 69, 72, 79, 67, 62, 76, 82, 40, 41, 75, 64, 98, 81, 80, 66, 80, 70, 55, 69, 83, 75, 102, 76, 74, 68, 26, 25, 26, 54, 50, 27, 50, 57, 48, 57, 49, 36, 54, 60, 32, 32, 58, 31, 88, 60, 54, 58, 57, 41, 43, 37, 58, 48, 74, 53, 48, 49, 26, 25, 26, 54],
  way: [24, 24, 45, 50, 50, 73, 73, 25, 25, 25, 38, 50, 24, 35, 24, 28, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 24, 24, 50, 50, 50, 40, 79, 71, 63, 67, 73, 62, 60, 74, 77, 36, 37, 70, 60, 92, 78, 77, 62, 77, 62, 49, 64, 78, 70, 95, 70, 68, 62, 25, 33, 25, 50, 50, 26, 51, 49, 43, 51, 44, 32, 44, 52, 29, 29, 47, 26, 77, 53, 51, 51, 47, 34, 35, 31, 52, 45, 66, 45, 45, 40, 25, 25, 25, 50],
} as const satisfies Record<string, readonly number[]>;
type Script = keyof typeof WIDE;
type Run = { readonly text: string; readonly in: Script };
/** The lines these words take in a place `across` times as wide as their letters are high; none if a word is wider than that. */
function lines(says: readonly Run[], across: number): number {
  let [n, at, word] = [1, 0, 0];
  for (const { text, in: script } of says) {
    for (const c of text) {
      const wide = (WIDE[script][c.charCodeAt(0) - 32] ?? 60) / 100;
      if (c !== " ") word += wide;
      if (word > across) return Infinity;
      if (c !== " " && c !== "-") continue;
      if (at > 0 && at + word > across) { n++; at = 0; }
      at += word + (c === " " ? wide : 0);
      word = 0;
    }
  }
  return at > 0 && at + word > across ? n + 1 : n;
}
const said = ({ text, spans }: Written): readonly Run[] => (spans ?? [{ text, changed: false }]).map((s) => ({ text: s.text, in: s.changed ? "strong" : "plain" }));
/** The largest letters in which all of this stands on a card of `w` by `h`, `most` at most; 0 when they would be smaller than `least`. */
export function letters(card: Written, w: number, h: number, least = 11, most = 16): number {
  // A card that stands keeps a third of itself for its picture, and has a line that says whose the part was.
  const lying = lies(w, h), [across, down] = lying ? [w * (0.95 - aside(w)) - 3, h * 0.89] : [w * 0.885 - 3, h * 0.67];
  for (let size = most; size >= least; size -= 0.5) {
    const em = across / size;
    const high = lines([{ text: card.name, in: "name" }], em / 1.3) * 1.38 + (card.way === null ? 0 : lines([{ text: card.way, in: "way" }], em / 1.04) * 1.11) + lines(said(card), em) * 1.26 + (card.foot === undefined ? 0 : lines([{ text: card.foot, in: "strong" }], em) * 1.26 + 0.4) + (lying ? 0.4 : 0.8 + Math.max(14.4 / size, 0.99));
    if (high * size <= down) return size;
  }
  return 0;
}
/** The largest letters for the words of a strip, `w` by `h` for them alone, under a name of one line. */
export function lettersOf(card: Written, w: number, h: number): number {
  for (let size = 15; size >= 11; size -= 0.5) if (lines(said(card), w / size) * 1.26 * size <= h) return size;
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
