// Words set on the paintings that leave them blank (story v3 section 7, BUILD.md K10; BUILD-WORDS W11), beside
// Ledger.tsx's LedgerType, the first such picture: a painting letters badly, so the art paints each paper's blank and
// the client writes on it. Each block is measured on the final painting (art-runs/yard-noir/final/B;
// yard/notes/art-topup-6.notes.md, words-art-check-2.md's blanks, words-art-report.md's) in its own pixels, so the words
// scale with the picture at every size. Printed words are in the client's display type, names and marks in the hand
// face (theme/hand.ts), each in the ink that wrote on that paper. Every string is the words table's
// (docs/yard/noir/words/words.json), written here once, whole, so the census reads it at one key. SetWords.tsx draws them.

import type { Ink } from "../shared/theme/hand.ts";
import { crateEndsSvg } from "../shared/assets/draw/hub.ts";

/** A run of words on one line: printed, or written in a hand's ink; `size` overrides its block's for this run. */
export type Run = { readonly text: string; readonly ink: Ink; readonly size?: number };

/** A blank, [x, y, w, h] in the painting's pixels. */
export type Box = readonly [number, number, number, number];

/** A painting's blank and the words set in it. */
export type WordBlock = {
  /** The blank, [x, y, w, h] in the painting's pixels. Every word stays inside it. */
  readonly box: Box;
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
  /**
   * What the words go on where the painting lacks it, an SVG fragment drawn in code under them in the painting's pixels:
   * a stand-in until the art run repaints the picture. Absent: the painting holds every blank.
   */
  readonly drawn?: string;
};

type Pt = readonly [number, number];

/** A blank measured as a quad: its corners top left, top right, bottom right and bottom left, in the painting's pixels. */
export type Quad = readonly [Pt, Pt, Pt, Pt];

const tenth = (v: number): number => Math.round(v * 10) / 10;

/** A box `n` px inside `b` on every side. */
const within = (b: Box, n: number): Box => [b[0] + n, b[1] + n, b[2] - 2 * n, b[3] - 2 * n];

/**
 * A quad's blank as a block's box and turn (W11: most painted blanks tilt or stand in perspective,
 * words-art-check.md): the upright box of the quad's shorter top-or-bottom and shorter side about its middle, turned
 * along its top and bottom edges, `inset` painting px inside each side, so the words laid in it keep inside the quad.
 */
export function quadBox(q: Quad, inset = 0): { readonly box: Box; readonly turn: number } {
  const [tl, tr, br, bl] = q;
  const angle = (Math.atan2(tr[1] - tl[1], tr[0] - tl[0]) + Math.atan2(br[1] - bl[1], br[0] - bl[0])) / 2;
  const along = (a: Pt, b: Pt): number => Math.abs((b[0] - a[0]) * Math.cos(angle) + (b[1] - a[1]) * Math.sin(angle));
  const across = (a: Pt, b: Pt): number => Math.abs(-(b[0] - a[0]) * Math.sin(angle) + (b[1] - a[1]) * Math.cos(angle));
  const w = Math.min(along(tl, tr), along(bl, br)) - 2 * inset;
  const h = Math.min(across(tl, bl), across(tr, br)) - 2 * inset;
  const cx = (tl[0] + tr[0] + br[0] + bl[0]) / 4;
  const cy = (tl[1] + tr[1] + br[1] + bl[1]) / 4;
  return { box: [tenth(cx - w / 2), tenth(cy - h / 2), tenth(w), tenth(h)], turn: Math.round((angle * 180 * 100) / Math.PI) / 100 };
}

/** A line of a laid string: how many of its words, with its own size or ink where they differ from its block's. */
export type LineSpec = number | { readonly n: number; readonly size?: number; readonly ink?: Ink };

/** Where part of a laid string goes: a block's blank (a box, or a measured quad), its lines and its words' size. */
export type Place = { readonly at: Box | Quad; readonly inset?: number; readonly lines: readonly LineSpec[]; readonly size: number; readonly align?: "start" | "middle" };

const isQuad = (at: Box | Quad): at is Quad => typeof at[0] !== "number";

/**
 * One string of the words table laid on a painting (W11): its words, in order, `n` to each line of each place; a «·»
 * (the printed separator) that would begin or end a line is left out, the line's break saying it. The string stands
 * whole in the source once, so the census reads it at one key, as the table holds it. Throws when the lines do not
 * take every word, once.
 */
export function laid(run: Run, places: readonly Place[]): WordBlock[] {
  const words = run.text.split(" ");
  let i = 0;
  const blocks = places.map((p): WordBlock => {
    const lines = p.lines.map((spec): Run[] => {
      const n = typeof spec === "number" ? spec : spec.n;
      const part = words.slice(i, i + n);
      i += n;
      if (part.length < n) throw new Error(`set words: «${run.text}» has too few words for its lines`);
      while (part[0] === "·") part.shift();
      while (part.at(-1) === "·") part.pop();
      const size = typeof spec === "number" ? undefined : spec.size;
      const ink = typeof spec === "number" ? undefined : spec.ink;
      return [{ text: part.join(" "), ink: ink ?? run.ink, ...(size !== undefined ? { size } : {}) }];
    });
    const where = isQuad(p.at) ? quadBox(p.at, p.inset ?? 0) : { box: p.at };
    return { ...where, lines, hand: p.size, print: p.size, align: p.align ?? "middle" };
  });
  if (i !== words.length) throw new Error(`set words: «${run.text}» has ${words.length - i} words its lines leave out`);
  return blocks;
}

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

// The strings set on two pictures or twice on one, written once each (the words table holds each at one key).
/** The Alderman's letter in the Ashworth study and out of Haller's hatband (BUILD-WORDS 4, Act 1). */
const LETTER: Run = { text: "Have Friday's silver brought up the Hill as usual, and lend the Ragman whatever he asks. Burn this. C. A.", ink: "pen" };
/** The stencil on both crates under the pier. */
const STENCIL: Run = { text: "CIVIC IMPROVEMENT LEAGUE · CROWN HILL", ink: "print" };
/** The signature on both of Every Death's ledgers. */
const SIGNATURE: Run = { text: "C. Ashworth", ink: "pen" };
/** The paymaster's two pages at Sluice Gate Nine. */
const TRUST: Run = { text: "Ashworth Trust", ink: "print" };
/** The stencil on Down Number Nine's two crates, on both of its closes. */
const CRATES: Run = { text: "Consigned to C. Ashworth · Civic Improvement League · Crown Hill", ink: "print" };

/**
 * Down Number Nine's two crates on its walt_home close (Her Mark 4c, item 5; the split's ruling 25): the painting shows
 * Walt and Nell at the cage and no crates, so the hint the other close carries (whose crates go up the shaft) is drawn in
 * code, two crate ends stacked by the track at the right, clear of Nell's coat (x 1335 and less below y 650), each with
 * a blank for its half of the stencil. `end` and `panel` in the painting's pixels (1672 x 941).
 */
export const WALT_HOME_CRATES: readonly { readonly end: Box; readonly panel: Box }[] = [
  { end: [1356, 622, 304, 152], panel: [1380, 650, 256, 96] },
  { end: [1348, 780, 318, 156], panel: [1374, 808, 266, 100] },
];

const PAINTING = [1672, 941] as const;

/**
 * A key of SET_WORDS for a picture the game shows in more than one place with words on it in only one (Her Mark 4b,
 * W11): its art key, `@`, and that place. The tag channel lays the same toe tag for every lead it brings, so Doc's day-5
 * tag is keyed by act and day (`office/prop/tag@act2-day5`); the door's note for every note, so Pour Night's is keyed by
 * its lead.
 */
export const wordsKey = (art: string, where: string): string => `${art}@${where}`;
/** The art key a SET_WORDS key draws on. */
export const artOf = (key: string): string => key.split("@")[0]!;
/** The words key of the toe tag, note or paper an act's day lays in the office, when that day's has words set on it. */
export const dayWords = (art: string, act: number, day: number): string | null => {
  const k = wordsKey(art, `act${act}-day${day}`);
  return SET_WORDS[k] === undefined ? null : k;
};
/** The words key of the thing a lead brings (its note, its card), when that lead's has words set on it. */
export const leadWords = (art: string, lead: string): string | null => {
  const k = wordsKey(art, lead);
  return SET_WORDS[k] === undefined ? null : k;
};

/** A turned blank as a quad, from its middle, its size and its turn in degrees, in the painting's pixels. */
function turned(cx: number, cy: number, w: number, h: number, deg: number): Quad {
  const t = (deg * Math.PI) / 180;
  const at = (dx: number, dy: number): Pt => [Math.round(cx + dx * Math.cos(t) - dy * Math.sin(t)), Math.round(cy + dx * Math.sin(t) + dy * Math.cos(t))];
  return [at(-w / 2, -h / 2), at(w / 2, -h / 2), at(w / 2, h / 2), at(-w / 2, h / 2)];
}

/** Every painting with words set on it, by its art key (or its art key and the one place it carries them: `wordsKey`). */
export const SET_WORDS: Readonly<Record<string, PictureWords>> = {
  // Panel 2: what she asks him to read, in the carbon's ink, few words and large, for on a phone the painting stands at
  // less than a third of its size; a line to each third of the paper between its folds. The witness's line is not on it:
  // "I read her all of it but my name" (panel 4). Measured on the painting: the paper's top edge runs from (800, 476) to
  // (1065, 463), its folds from (653, 579) to (1072, 558) and from (642, 702) to (1089, 680), and the handkerchief lies
  // over its left side above the first fold and along its foot.
  "panel/intro/desk": {
    size: PAINTING,
    blocks: [
      { ...quadBox([[775, 484], [1060, 470], [1066, 554], [762, 569]]), lines: [[{ text: "One girl,", ink: "carbon" }]], hand: 64, print: 64, align: "middle" },
      { ...quadBox([[660, 584], [1071, 563], [1078, 677], [653, 697]]), lines: [[{ text: "on account", ink: "carbon" }]], hand: 74, print: 74, align: "middle" },
      { ...quadBox([[651, 707], [1083, 685], [1061, 773], [651, 777]]), lines: [[{ text: "X", ink: "carbon", size: 70 }, { text: " Ida Pruitt", ink: "carbon" }]], hand: 60, print: 60, align: "middle" },
    ],
  },

  // Panel 4 (story v3 7.1; first-run.new.md screen 8), the 1921 note's foot as it was signed on the stove, large enough
  // to read at a glance: the date, Ida's X in the pen's ink with «Ida Pruitt, her mark» written for her, and the
  // patrolman's witness line just signed. Measured on the kept painting at 4x (W11, 2026-12-09): the clean paper runs
  // x 772-1012 between the left hand's fingertip (x 712) and shadow (x 640-765, y 610-675) and the glove's fingers and
  // shadow (x 930 on, above y 497; x 1017 on, y 560-637), y 500-686 under the pen's nib (y 468) and the glove's lowest
  // finger, above the bottom border (y 688 at x 780). Five lines, each 37 px of it; at a 1024-wide window the panel
  // shows at 0.49, so the hand's 28 px stands at about 14 px on screen, the X at 21 and the print at 16.
  "panel/intro/stove": {
    size: PAINTING,
    blocks: [
      {
        box: [772, 500, 240, 186],
        lines: [
          [{ text: "OCT. 1921", ink: "pen" }],
          [{ text: "X", ink: "pen", size: 44 }],
          [{ text: "Ida Pruitt, her mark", ink: "pen" }],
          ...laid({ text: "Witness: A. Sloane, Fourth Pct.", ink: "print" }, [{ at: [772, 500, 240, 186], lines: [3, 2], size: 32 }])[0]!.lines,
        ],
        hand: 28,
        print: 32,
        align: "middle",
      },
    ],
  },
  "panel/a1.pages": { size: PAINTING, blocks: witnessColumn() },
  // Story v3 7.3, panel 2: Ida's carbon unfolded on the blotter under Dot's hand, its middle third between the folds, the
  // paper turned about 7.4 degrees (its folds fall 0.13 px a pixel to the right: the upper from (800, 305) to (1500,
  // 396), the lower from (800, 583) to (1500, 672)). The block is 640 by 220 about (1160, 490), clear of both folds by
  // 25 px or more and of Dot's fingertips (x 790 and less), measured on the kept painting (final/B, 2026-12-09).
  "panel/a3.carbon": {
    size: PAINTING,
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

  // Act 2's opening, panel 3: the colliery's headframe sign and the mayor's poster (words-art-check-2.md).
  "panel/a2.pithead": {
    size: PAINTING,
    blocks: [
      ...laid({ text: "RE-ELECT MAYOR HALE", ink: "print" }, [{ at: [194, 569, 296, 48], inset: 2, lines: [3], size: 36 }]),
      ...laid({ text: "HALE COLLIERY · NO. 9", ink: "print" }, [{ at: [716, 508, 300, 50], inset: 2, lines: [5], size: 36 }]),
    ],
  },

  // --- The office's papers that open large when pointed at (Office.tsx PropOpens), 975 x 512 and 477 x 512.
  // Sal's calling card in the door (first-run.new.md 16): printed over the red rule, pencilled under it.
  "office/prop/sal_card": {
    size: [975, 512],
    blocks: [
      ...laid({ text: "BIG SAL · LOANS · TAR STREET", ink: "print" }, [{ at: [20, 115, 801, 240], inset: 6, lines: [{ n: 2, size: 110 }, { n: 5, size: 76 }], size: 76 }]),
      ...laid({ text: "SEE SAL", ink: "pencil" }, [{ at: [20, 395, 324, 96], inset: 4, lines: [2], size: 74 }]),
    ],
  },
  // The union's handbill under the door (Act 2's midpoint; STORY.md 5.2's day 10), its three bands.
  "office/prop/handbill": {
    size: [477, 512],
    blocks: laid({ text: "LAST RALLY BEFORE THE VOTE · MINERS' UNION HALL · GORSKI FOR MAYOR", ink: "print" }, [
      { at: [40, 58, 279, 195], inset: 6, lines: [2, 1, 2], size: 58 },
      { at: [[37, 343], [430, 329], [432, 377], [39, 391]], inset: 3, lines: [4], size: 34 },
      { at: [[51, 428], [420, 409], [422, 457], [54, 476]], inset: 3, lines: [4], size: 34 },
    ]),
  },

  // --- The closes' found things (Close.tsx's found box, contained; 1672 x 941, Sal's and the Numbers Man's 1671).
  // Act 1. The jungle: the clipping under the picks, its headline.
  "close/jungle": {
    size: PAINTING,
    blocks: laid({ text: "SERGEANT SLOANE TESTIFIES AGAINST CAPTAIN", ink: "print" }, [{ at: [[990, 347], [1390, 412], [1378, 484], [978, 419]], inset: 4, lines: [3, 2], size: 31 }]),
  },
  // The study and the Anchor: the Alderman's letter, in his pen.
  "close/study": {
    size: PAINTING,
    blocks: laid(LETTER, [{ at: [[302, 728], [835, 700], [844, 865], [311, 893]], inset: 6, lines: [6, 7, 5, 2], size: 30 }]),
  },
  "close/anchor": {
    size: PAINTING,
    blocks: laid(LETTER, [{ at: [[492, 696], [933, 673], [944, 892], [504, 915]], inset: 6, lines: [4, 6, 4, 4, 2], size: 32 }]),
  },
  // Under the pier: the stencil on both crates.
  "close/under_the_pier": {
    size: PAINTING,
    blocks: [
      ...laid(STENCIL, [{ at: [[197, 800], [576, 740], [589, 823], [210, 883]], inset: 4, lines: [3, 3], size: 32 }]),
      ...laid(STENCIL, [{ at: [[1065, 738], [1486, 820], [1469, 906], [1048, 824]], inset: 4, lines: [3, 3], size: 32 }]),
    ],
  },
  // Big Sal's ledger, the page Augie tears out: its head, and Ida's row, Act 1's key fact, on two lines so it reads at
  // play size (about 20 px on screen at a 1024-wide window, where the close shows at about 0.57).
  "close/sal": {
    size: [1671, 941],
    blocks: [
      ...laid({ text: "TAR STREET · COLLECTED FOR THE RAGMAN", ink: "pen" }, [{ at: [[405, 288], [1075, 182], [1098, 330], [429, 436]], inset: 8, lines: [2, 5], size: 50 }]),
      ...laid({ text: "PRUITT, IDA · ONE GIRL, ON ACCOUNT · OCT. 1921 · WITNESS: A. SLOANE", ink: "pencil" }, [{ at: [[368, 611], [1157, 486], [1172, 584], [384, 709]], inset: 5, lines: [7, 7], size: 37 }]),
    ],
  },

  // Act 2.
  "close/last_call": {
    size: PAINTING,
    blocks: laid({ text: "Office of the Mayor, City of Harrow · Special police: one week paid in advance", ink: "print" }, [{ at: [530, 352, 630, 84], inset: 4, lines: [8, 7], size: 32 }]),
  },
  "close/bennys_envelope": {
    size: PAINTING,
    blocks: laid({ text: "A. Sloane · Hale-for-Mayor Committee", ink: "pen" }, [{ at: [[534, 456], [1115, 548], [1072, 818], [491, 726]], inset: 10, lines: [{ n: 2, size: 80 }, { n: 3, ink: "print", size: 52 }], size: 52 }]),
  },
  "close/coyles_furnace": {
    size: PAINTING,
    blocks: laid({ text: "Special police, Number Nine, 40 men · Balance to Crown Hill", ink: "pen" }, [{ at: [[838, 439], [1234, 446], [1232, 569], [836, 562]], inset: 4, lines: [4, 3, 4], size: 31 }]),
  },
  "close/last_rally": {
    size: PAINTING,
    blocks: [
      ...laid({ text: "Pay to the order of the Ashworth Trust", ink: "stamp" }, [{ at: [[766, 492], [1095, 515], [1090, 587], [760, 564]], inset: 3, lines: [4, 4], size: 29 }]),
      // The years on the three brass plaques the painting hangs under the portraits, one face in each, so every run's rally
      // shows the family resemblance (the Her Mark 4b look, finding 4: the fight's plate paints no plaques, so it showed
      // only after Glass Plates). Each plaque measured on close.last_rally between its edges, tilted with it; a year sits
      // between its two screws, at 26 so a year reads at 14 px in a 1024 window (gfx/input/set-words.spec). The fight's
      // plate takes the same string once the art run paints its blanks.
      ...laid({ text: "1889 · 1909 · 1929", ink: "print" }, [
        { at: [[906, 349], [1013, 342], [1013, 371], [906, 378]], inset: 2, lines: [1], size: 26 },
        { at: [[1181, 336], [1293, 327], [1293, 356], [1181, 365]], inset: 2, lines: [2], size: 26 },
        { at: [[1477, 327], [1594, 318], [1594, 348], [1477, 357]], inset: 2, lines: [2], size: 26 },
      ]),
    ],
  },
  "close/sluice_gate": {
    size: PAINTING,
    blocks: [
      ...laid(TRUST, [{ at: [[316, 429], [705, 463], [700, 522], [311, 488]], inset: 3, lines: [2], size: 44 }]),
      ...laid(TRUST, [{ at: [[923, 498], [1377, 450], [1384, 516], [930, 564]], inset: 3, lines: [2], size: 44 }]),
    ],
  },
  "close/hill_account": {
    size: PAINTING,
    blocks: laid({ text: "Received in silver · C. Ashworth, for the Civic Improvement League", ink: "pen" }, [{ at: [[838, 674], [1408, 684], [1406, 756], [837, 746]], inset: 3, lines: [3, 8], size: 28 }]),
  },
  "close/stewards_report": {
    size: PAINTING,
    blocks: [
      ...laid({ text: "Report No. 4. The heading is past the survey line, out under the lake. It is not safe. W. Pacek, Steward", ink: "pen" }, [{ at: [868, 215, 621, 306], inset: 8, lines: [3, 7, 4, 4, 3], size: 38 }]),
      ...laid({ text: "E. Ostrow, photographer · Six prints from glass plates, Number Nine · Paid, W. Pacek", ink: "pen" }, [{ at: [322, 609, 429, 264], inset: 8, lines: [{ n: 4, ink: "print" }, 4, 4, 3], size: 34 }]),
    ],
  },
  "close/glass_plates": {
    size: PAINTING,
    blocks: laid({ text: "Number Nine · 1889", ink: "print" }, [{ at: [[929, 393], [1170, 450], [1160, 489], [919, 432]], inset: 2, lines: [4], size: 29 }]),
  },
  "close/numbers_man": {
    size: [1671, 941],
    blocks: [{ box: [761, 864, 71, 50], lines: [[{ text: "417", ink: "pencil" }]], hand: 40, print: 40, align: "middle" }],
  },
  "close/bag_man": {
    size: PAINTING,
    blocks: laid({ text: "Deposit · Hale-for-Mayor Committee", ink: "pen" }, [{ at: [[527, 528], [1061, 414], [1089, 546], [555, 660]], inset: 8, lines: [{ n: 1, ink: "print", size: 48 }, 3], size: 42 }]),
  },
  // Down Number Nine (Her Mark 4b, W11): the stencil on the two crates going up the shaft, two lines a crate, on the
  // panels words-art-report.md measured (blank.py's clear boxes, 4 px inside each painted panel; blanks.jsonl).
  "close/down_number_nine": {
    size: PAINTING,
    blocks: laid(CRATES, [
      { at: [[762, 294], [1204, 294], [1204, 394], [762, 394]], inset: 4, lines: [2, 3], size: 40 },
      { at: [[758, 570], [1216, 570], [1216, 672], [758, 672]], inset: 4, lines: [3, 3], size: 40 },
    ]),
  },
  // With Walt home the close has no crates: the two are drawn in code by the track (WALT_HOME_CRATES), the same stencil
  // on their blanks, two lines a crate, at 30 so a word stands at about 16 px in a 1024 window (the close 900 wide). For
  // the art run: a repaint of this close with the two crates at the cage beside Walt and Nell, their panels blank.
  "close/down_number_nine.walt_home": {
    size: PAINTING,
    drawn: crateEndsSvg(WALT_HOME_CRATES),
    blocks: laid(CRATES, WALT_HOME_CRATES.map((c, i) => ({ at: within(c.panel, 4), lines: i === 0 ? [2, 3] : [3, 3], size: 30 }))),
  },

  // --- Act 2's office (Her Mark 4b, W11). Day 5: Doc's toe tag through the slot, opened large, in pencil, on the tag's
  // face between its eyelet (about 215, 152, r 52) and its cut corners, along its long edges (27 degrees), measured on
  // the painting's yellow (office.prop.tag, 744 x 512). The tag channel lays the same picture for other leads, with none.
  [wordsKey("office/prop/tag", "act2-day5")]: {
    size: [744, 512],
    blocks: laid({ text: "Two drowned miners came in with salt water in their lungs. Where'd they find salt water in Harrow?", ink: "pencil" }, [{ at: turned(452.5, 285.4, 418, 250, 27), inset: 6, lines: [3, 5, 3, 3, 4], size: 36 }]),
  },
  // Pour Night's note (act2.pictures.md: no portrait; the note in its lead card's corner in a miner's block capitals,
  // legible), pencilled between the rules of a sheet torn from a pad. The painted note (office/prop/note) is crumpled and
  // already scribbled on, so the note is a stand-in drawn in code (draw/hub.ts, `office/prop/note.pour_night`, for the
  // art run) with its rules left blank: the sheet 500 x 452 about (300, 256) turned -4 degrees, its rules 46 apart from
  // y 96. The words go right of its margin, a line between each two of its first seven rules: the block 404 x 276 about
  // the sheet's (330, 234), turned with it (to 328.4, 232 in the picture).
  [wordsKey("office/prop/note.pour_night", "a2_6_pour_night")]: {
    size: [600, 512],
    blocks: laid({ text: "GUS VUKOVICH POURS CONCRETE AT TEN TONIGHT. THE THREE WHO TALKED TO THE UNION LAWYER ARE ON HIS CREW.", ink: "pencil" }, [{ at: turned(328.4, 232, 404, 276, -4), lines: [2, 2, 3, 4, 4, 4], size: 32 }]),
  },

  // Act 3.
  "close/stop_press.fire_unanswered": {
    size: PAINTING,
    blocks: laid({ text: "LOTTIE BRANDT", ink: "print" }, [{ at: [395, 568, 432, 69], inset: 3, lines: [2], size: 50 }]),
  },
  "close/reading_room": {
    size: PAINTING,
    blocks: laid({ text: "PRUITT, DOROTHY · OCT. 1921 · WITNESS: A. SLOANE · UNPAID", ink: "pen" }, [{ at: [[428, 244], [882, 291], [866, 441], [413, 393]], inset: 6, lines: [5, 6], size: 36 }]),
  },
  "close/every_death": {
    size: PAINTING,
    blocks: [
      ...laid(SIGNATURE, [{ at: [254, 545, 339, 66], inset: 3, lines: [2], size: 46 }]),
      ...laid(SIGNATURE, [{ at: [1102, 547, 354, 60], inset: 3, lines: [2], size: 44 }]),
    ],
  },
};

/** The words set on a picture, each block's once (the column's one name, not 25), as one string for a reader that cannot see them. */
export function wordsOf(p: PictureWords): string {
  const blocks = p.blocks.map((b) => b.lines.map((l) => l.map((r) => r.text).join("").trim()).join(" "));
  return [...new Set(blocks)].join(" ").replace(/\s+/g, " ");
}
