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

/** No letters on a desk's card are smaller than this, in the page's own pixels, as `--least` has it for all other words (asked for so by the lead, 2026-12-23). */
export const LEAST = 15.7;
/** What is written on a card. */
export type Written = { /** The word of its people is explained among its own words, as long as that is new (`remindOf` in face.ts): so much more is to be read. */ readonly reminds?: string; /** What stands under its words, on lines of its own. */ readonly foot?: string; readonly name: string; readonly way: string | null; readonly text: string; /** The same words in pieces: those that a way has changed are written stronger. */ readonly spans?: readonly { readonly text: string; readonly changed: boolean }[] };

/** A card lower than this for its width lies on its side: the picture left, the words beside it. */
export const lies = (w: number, h: number): boolean => h < w * 0.84;
/** How much of a card that lies its picture takes. */
export const aside = (w: number): number => (w < 170 ? 0.27 : w < 240 ? 0.34 : 0.4);

/** How wide the letters from the space to the tilde are, in hundredths of their height: as the browser measured the game's faces. */
const WIDE = {
  plain: [29, 28, 36, 62, 55, 78, 65, 22, 34, 34, 46, 52, 25, 41, 25, 41, 57, 40, 54, 53, 56, 54, 55, 51, 55, 55, 27, 26, 51, 54, 51, 48, 83, 63, 60, 60, 64, 55, 53, 64, 65, 31, 45, 61, 52, 81, 68, 67, 58, 69, 61, 56, 55, 65, 60, 88, 60, 57, 58, 37, 42, 37, 50, 53, 32, 51, 54, 47, 54, 50, 36, 54, 54, 26, 26, 51, 27, 79, 54, 52, 54, 54, 39, 45, 36, 54, 49, 72, 49, 50, 47, 36, 28, 37, 52],
  strong: [29, 31, 39, 63, 56, 80, 65, 24, 35, 35, 47, 52, 27, 41, 27, 43, 59, 44, 56, 56, 57, 56, 57, 53, 57, 57, 29, 29, 52, 55, 52, 50, 83, 65, 61, 62, 66, 57, 55, 65, 67, 32, 46, 63, 53, 81, 69, 69, 59, 70, 62, 58, 56, 67, 64, 91, 63, 60, 59, 37, 43, 38, 51, 52, 32, 54, 56, 48, 55, 52, 38, 55, 56, 28, 28, 52, 29, 81, 56, 55, 56, 55, 40, 47, 38, 56, 51, 74, 51, 52, 48, 37, 30, 37, 52],
  /* its plus is the sign of a part that was made better, as large as that is drawn */ name: [25, 32, 42, 61, 56, 81, 72, 25, 36, 36, 50, 67, 29, 43, 28, 44, 59, 45, 55, 54, 56, 53, 55, 53, 55, 55, 30, 31, 55, 57, 54, 47, 87, 72, 65, 67, 73, 62, 58, 71, 78, 39, 42, 73, 60, 94, 76, 75, 64, 78, 70, 56, 65, 74, 72, 101, 71, 69, 62, 36, 44, 36, 54, 54, 36, 54, 59, 49, 59, 51, 39, 55, 62, 34, 32, 61, 33, 90, 63, 56, 60, 58, 46, 45, 39, 61, 56, 81, 56, 56, 49, 39, 32, 39, 56],
  way: [25, 28, 38, 59, 51, 74, 74, 22, 34, 34, 44, 53, 25, 38, 24, 40, 55, 41, 51, 50, 52, 50, 53, 50, 52, 53, 27, 27, 54, 56, 54, 44, 86, 69, 61, 64, 71, 61, 57, 68, 76, 36, 41, 69, 59, 90, 76, 72, 61, 72, 64, 53, 63, 72, 69, 97, 69, 65, 61, 34, 40, 34, 48, 51, 33, 51, 51, 43, 53, 44, 34, 45, 54, 30, 29, 52, 29, 80, 56, 48, 53, 51, 41, 39, 34, 55, 51, 74, 51, 49, 46, 35, 27, 36, 53],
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
/** How many lines plain words take in a place `w` wide, in letters `size` high. */
export const rowsOf = (text: string, w: number, size: number): number => lines([{ text, in: "plain" }], w / size);
const said = ({ text, spans, reminds }: Written): readonly Run[] => [...(reminds === undefined ? [] : [{ text: `${reminds} `, in: "plain" as const }]), ...(spans ?? [{ text, changed: false }]).map((s) => ({ text: s.text, in: s.changed ? "strong" as const : "plain" as const }))];
/** The largest letters in which all of this stands on a card of `w` by `h`, `most` at most; 0 when they would be smaller than `least`. */
/** How much larger than its words the name on a card is, and on one that says its rule short. */
export const NAME = { whole: 1.3, brief: 1.12 } as const;
export function letters(card: Written, w: number, h: number, least = 11, most = 16, name: number = NAME.whole): number {
  // A card that stands keeps a quarter of itself for its picture at least, and has a line that says whose the part was.
  const lying = lies(w, h), [across, down] = lying ? [w * (0.95 - aside(w)) - 3, h * 0.86] : [w * 0.812, h * 0.685];
  return lettersIn(card, across, down, least, most, lying, name);
}
/** The same for a place `across` by `down` that is for the words alone; `name`: how much larger than they the name is written. */
export function lettersIn(card: Written, across: number, down: number, least = 11, most = 16, lying = true, name = 1.3): number {
  for (let size = most; size >= least; size -= 0.5) {
    const em = across / size;
    const high = lines([{ text: card.name, in: "name" }], em / name) * name * 1.046 + (card.way === null ? 0 : lines([{ text: card.way, in: "way" }], em / 1.04) * 1.09) + lines(said(card), em) * 1.24 + (card.foot === undefined ? 0 : lines([{ text: card.foot, in: "strong" }], em) * 1.24 + 0.3) + (lying ? 0.4 : 0.8 + Math.max(14.4 / size, 0.99));
    if (high * size <= down) return size;
  }
  return 0;
}
/** How high these words are, under a name of `name` times their letters, in a place `across` wide; endless if one word is wider than that. */
export function highIn(card: Written, across: number, size: number, name: number): number {
  const em = across / size;
  return size * (lines([{ text: card.name, in: "name" }], em / name) * name * 1.08 + (card.way === null ? 0 : lines([{ text: card.way, in: "way" }], em / 1) * 1.09) + lines(said(card), em) * 1.25 + (card.foot === undefined ? 0 : lines([{ text: card.foot, in: "strong" }], em) * 1.25));
}
/** What somebody does and what they ask for, on a slip of a dock `w` by `h`: how wide they stand there, where the words begin, and the letters in which both are read whole. On a desk too they stand narrow, or their words were 11 pixels high (2026-12-23). */
export const SLIM = { phone: { figure: 0.16, words: 0.185, right: 6 }, desk: { figure: 0.19, words: 0.215, right: 8 } } as const;
export const lettersSlim = (card: Written, w: number, h: number, phone: boolean): number => { const { words, right } = SLIM[phone ? "phone" : "desk"]; return lettersIn(card, w * (1 - words) - right, h * (phone ? 0.9 : 0.91), phone ? 7.5 : 9, phone ? 11 : 17, true, 1.14); };
/** The largest letters for the words of a strip, `w` by `h` for them alone, under a name of one line. */
export function lettersOf(card: Written, w: number, h: number): number {
  for (let size = 17; size >= 13; size -= 0.1) if (lines(said(card), w / size) * 1.24 * size <= h) return size;
  return 0;
}

/** The most a narrow card may be drawn out for its words, its height by its width. */
export const DRAWN_OUT = 1.8;
/** Beyond these letters a larger card is better than larger letters. */
const AMPLE = 17;
export type Laid = { readonly cols: number; readonly w: number; readonly h: number; /** The letters most of the words stand in; 0: they do not fit. */ readonly size: number };
/**
 * A table for all of these cards in `w` by `h`: the one with the largest letters, and of those the one with the largest
 * cards. The few with the most to say are left out of the reckoning, or one of them would make all the others small.
 */
export function laid(cards: readonly Written[], w: number, h: number, gap: number, most = 290, name: number = NAME.whole): Laid {
  let best: Laid = { cols: 1, w: 0, h: 0, size: 0 };
  for (let cols = 1; cols <= cards.length; cols++) {
    const rows = Math.ceil(cards.length / cols);
    const high = (h - gap * (rows - 1)) / rows;
    const cw = Math.floor(Math.min(most, (w - gap * (cols - 1)) / cols, high * 2));
    const ch = Math.floor(Math.min(high, cw * (cw < 190 ? DRAWN_OUT : 1.42)));
    const size = Math.min(AMPLE, cards.map((c) => letters(c, cw, ch, LEAST, AMPLE, name)).sort((a, b) => a - b)[Math.floor(cards.length * 0.13)] ?? 0);
    if (size > best.size || (size === best.size && cw * ch > best.w * best.h)) best = { cols, w: cw, h: ch, size };
  }
  return best;
}
/**
 * A table that begins where its words can be read: at the first of `tops` where they stand in letters large enough. `brief`: what each
 * card says when its whole rule finds no room; a table of many is laid for that, and a card on it says the whole of its rule where that fits.
 */
export function below(cards: readonly Written[], brief: readonly Written[], w: number, h: number, gap: number, tops: readonly [number, ...number[]], most?: number): Laid & { readonly top: number } {
  for (const [said, name] of [[cards, NAME.whole], [brief, NAME.brief]] as const) {
    for (const top of tops) {
      const it = laid(said, w, h - top, gap, most, name);
      if (it.size > 0) return { ...it, top };
    }
  }
  return { ...laid([], 0, 0, 0), top: tops[tops.length - 1] as number };
}
