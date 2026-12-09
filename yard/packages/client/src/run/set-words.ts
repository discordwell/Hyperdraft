// Words set on the paintings that leave them blank (story v3 section 7, BUILD.md K10), beside Over.tsx's LedgerType,
// the first such picture: a painting letters badly, so the art paints each paper's blank and the client writes on it.
// Each block is measured on the final painting (art-runs/yard-noir/final/B; yard/notes/art-topup-6.notes.md) in its own
// pixels, so the words scale with the picture at every size. Printed words are in the client's display type, names and
// marks in the hand face (theme/hand.ts), each in the ink that wrote on that paper. SetWords.tsx draws them.

import type { Ink } from "../shared/theme/hand.ts";

/** A run of words on one line: printed, or written in a hand's ink; `size` overrides its block's for this run. */
export type Run = { readonly text: string; readonly ink: Ink; readonly size?: number };

/** A painting's blank and the words set in it. */
export type WordBlock = {
  /** The blank, [x, y, w, h] in the painting's pixels. Every word stays inside it. */
  readonly box: readonly [number, number, number, number];
  /** Its lines, top to bottom, each centred on its share of the box's height. */
  readonly lines: readonly (readonly Run[])[];
  /** The hand's size in the painting's pixels; printed runs take `print`. */
  readonly hand: number;
  readonly print: number;
  /** Where each line starts: at the box's left edge, or centred on it. */
  readonly align: "start" | "middle";
  /** Degrees the block turns about its box's middle, to lie along a paper the painting shows at a slant. */
  readonly turn?: number;
};

export type PictureWords = {
  /** The painting's size in pixels, the box's frame. */
  readonly size: readonly [number, number];
  readonly blocks: readonly WordBlock[];
};

/** A ruled line on a page, from its top to its bottom, as painted. */
type Rule = { readonly top: readonly [number, number]; readonly bottom: readonly [number, number] };

/** Where a ruled line crosses height `y`. */
const xOn = (r: Rule, y: number): number => r.top[0] + ((r.bottom[0] - r.top[0]) * (y - r.top[1])) / (r.bottom[1] - r.top[1]);

/**
 * The Ragman's witness column (panel.a1.pages, story v3 7.2): "A. Sloane" in pencil in every row's blank, starting 16 px
 * right of the page's ruled line, one block a row. Rows and rules as art top-up 6 measured them (catalog/B/topup6tools/
 * witness.py): the left page's 17 rows, the right page's 8 above the marks.
 */
function witnessColumn(): WordBlock[] {
  const pages: readonly { readonly rule: Rule; readonly rows: readonly number[]; readonly w: number }[] = [
    { rule: { top: [710, 45], bottom: [650, 775] }, rows: [65, 106, 142, 179, 220, 261, 300, 349, 394, 439, 481, 525, 568, 607, 649, 687, 730], w: 150 },
    { rule: { top: [1170, 45], bottom: [1160, 775] }, rows: [110, 144, 181, 220, 256, 293, 327, 365], w: 200 },
  ];
  // The hand at 28 (was 30): its capitals' ink stands above the em box's middle, and at 1440 the first row's rose 1.3 px
  // over its blank (K1's set-words.spec, 2026-12-09); the right page's rows are 34 apart, so the blank cannot grow.
  return pages.flatMap((p) => p.rows.map((y): WordBlock => ({ box: [Math.round(xOn(p.rule, y)) + 16, y - 17, p.w, 34], lines: [[{ text: "A. Sloane", ink: "pencil" }]], hand: 28, print: 28, align: "start" })));
}

/** Every painting with words set on it, by its art key: the intro's two, Act 1's closing's pages and Act 3's opening's carbon. */
export const SET_WORDS: Readonly<Record<string, PictureWords>> = {
  // Story v3 7.1, panel 2: the carbon's middle third, between its folds (0.389, 0.616, 0.254, 0.128 of the picture).
  "panel/intro/desk": {
    size: [1672, 941],
    blocks: [
      {
        box: [650, 580, 425, 120],
        lines: [
          [{ text: "IDA PRUITT,", ink: "carbon" }, { text: " HER ", ink: "print" }, { text: "X", ink: "carbon" }, { text: " MARK", ink: "print" }],
          [{ text: "WITNESS ", ink: "print" }, { text: "A. SLOANE,", ink: "carbon" }, { text: " FOURTH PCT.", ink: "print" }],
        ],
        hand: 32,
        print: 30,
        align: "middle",
      },
    ],
  },
  // Story v3 7.1, panel 4: the form's clean middle between the two hands' shadows (0.431, 0.515, 0.173, 0.223): Ida's X
  // in the pen's ink, and under it the witness line the patrolman has just signed (the words table, 2026-12-09), so the
  // form's blank line is gone. W11 sets the note's foot large in its own boxes, with the date and "Ida Pruitt, her mark".
  "panel/intro/stove": {
    size: [1672, 941],
    blocks: [
      {
        box: [721, 485, 289, 210],
        lines: [[{ text: "X", ink: "pen" }], [{ text: "Witness: A. Sloane, Fourth Pct.", ink: "print" }]],
        hand: 64,
        print: 40,
        align: "middle",
      },
    ],
  },
  "panel/a1.pages": { size: [1672, 941], blocks: witnessColumn() },
  // Story v3 7.3, panel 2: Ida's carbon unfolded on the blotter under Dot's hand, its middle third between the folds, the
  // paper turned about 7.4 degrees (its folds fall 0.13 px a pixel to the right: the upper from (800, 305) to (1500,
  // 396), the lower from (800, 583) to (1500, 672)). The block is 640 by 220 about (1160, 490), clear of both folds by
  // 25 px or more and of Dot's fingertips (x 790 and less), measured on the kept painting (final/B, 2026-12-09).
  "panel/a3.carbon": {
    size: [1672, 941],
    blocks: [
      {
        box: [840, 380, 640, 220],
        lines: [
          [{ text: "Ida Pruitt,", ink: "carbon" }, { text: " HER ", ink: "print" }, { text: "X", ink: "carbon" }, { text: " MARK", ink: "print" }],
          [{ text: "ONE GIRL, ON ACCOUNT", ink: "print" }],
          [{ text: "PAY TO THE ASHWORTH TRUST", ink: "print" }],
          [{ text: "WITNESS ", ink: "print" }, { text: "A. Sloane,", ink: "carbon" }, { text: " FOURTH PCT.", ink: "print" }],
        ],
        hand: 40,
        print: 36,
        align: "middle",
        turn: 7.4,
      },
    ],
  },
};

/** The words set on a picture, each block's once (the column's one name, not 25), as one string for a reader that cannot see them. */
export function wordsOf(p: PictureWords): string {
  const blocks = p.blocks.map((b) => b.lines.map((l) => l.map((r) => r.text).join("").trim()).join(" "));
  return [...new Set(blocks)].join(" ").replace(/\s+/g, " ");
}
