// The game's own letters: Archivo in two cuts, the logo's kin. `CUT` leans and is heavy: names, titles, buttons, numbers.
// `WORDS` stands upright: sentences, the game's own words in them heavier. Each file holds the signs the game, its wiki
// and its pages write and no more (art/letters.ts reads which, art/letters.py cuts them, test/letters.test.tsx holds the
// two together), so both are read on a slow line before the page's script is. The licence stands beside the files.

import { loadFaces } from "../../../packages/shell/src/ui/fonts.ts";
import cut from "./fonts/archivo-cut.woff2";
import words from "./fonts/archivo-words.woff2";

/** How wide the cut stands: as it is, in a card's name, and at its narrowest. */
export const CUT_WIDE = { most: "68%", name: "64%", least: "62%" } as const;
/** How wide the words stand: as they are, on a card, and the least they are cut to. */
export const WORDS_WIDE = { most: "90%", ticket: "86%", card: "83%" } as const;
/** How heavy the words are: a sentence's, the game's own word in it, and what is new in one. */
export const WORDS_HEAVY = { plain: 450, own: 680, fresh: 700 } as const;
/** A sentence in the words' own letters, upright, where it stands on a control, whose letters are the cut's. */
export const SENTENCE = { fontFamily: "var(--font-body)", fontWeight: WORDS_HEAVY.plain, textTransform: "none", letterSpacing: "normal", wordSpacing: "normal" } as const;

/** The line both cuts stand in, as a share of the type's size. */
const LINE = { up: 0.878, down: 0.21 } as const;

/** One face as the page's `FontFace` takes it. */
type Face = { readonly family: string; readonly source: string; readonly is: FontFaceDescriptors & { readonly sizeAdjust?: string } };

const CUT = "Archivo Cut";
const WORDS = "Archivo Words";

/**
 * Until the letters are here, and where they never come, the words stand in a face the machine has, drawn as large as
 * makes the game's own words as wide as ours make them and in the same line, so nothing moves when ours come. `wide`:
 * our width over that face's, over every card's name (the cut) and every sentence (the words).
 */
const LENT: readonly { readonly family: string; readonly names: readonly string[]; readonly weight?: string; readonly wide: number }[] = [
  { family: `${CUT} by Arial Narrow`, names: ["Arial Narrow Bold Italic", "ArialNarrow-BoldItalic", "Liberation Sans Narrow Bold Italic"], wide: 0.907 },
  { family: `${CUT} by Arial`, names: ["Arial Bold Italic", "Arial-BoldItalicMT", "Liberation Sans Bold Italic"], wide: 0.743 },
  { family: `${CUT} by Roboto`, names: ["Roboto Bold Italic", "Roboto-BoldItalic", "Roboto Bold", "Roboto"], wide: 0.832 },
  { family: `${WORDS} by Arial`, names: ["Arial", "ArialMT", "Liberation Sans"], weight: "100 599", wide: 0.903 },
  { family: `${WORDS} by Arial`, names: ["Arial Bold", "Arial-BoldMT", "Liberation Sans Bold"], weight: "600 900", wide: 0.891 },
  { family: `${WORDS} by Roboto`, names: ["Roboto", "Roboto-Regular"], weight: "100 599", wide: 0.915 },
  { family: `${WORDS} by Roboto`, names: ["Roboto Bold", "Roboto-Bold", "Roboto"], weight: "600 900", wide: 0.948 },
];

const share = (n: number): string => `${Math.round(n * 1000) / 10}%`;

/** Every face the page is given, ours first: the cut before the words, for the title's own words are in it. */
export const FACES: readonly Face[] = [
  // One weight and one lean, whatever a rule asks for: no browser slants or thickens it again.
  { family: CUT, source: `url("${cut}")`, is: { weight: "100 900", stretch: `${CUT_WIDE.least} ${CUT_WIDE.most}` } },
  { family: WORDS, source: `url("${words}")`, is: { weight: `${WORDS_HEAVY.plain} ${WORDS_HEAVY.fresh}`, stretch: `${WORDS_WIDE.card} ${WORDS_WIDE.most}` } },
  ...LENT.map((l) => ({
    family: l.family,
    source: l.names.map((n) => `local("${n}")`).join(", "),
    is: { weight: l.weight ?? "100 900", sizeAdjust: share(l.wide), ascentOverride: share(LINE.up / l.wide), descentOverride: share(LINE.down / l.wide), lineGapOverride: "0%" },
  })),
];

const stack = (family: string): string => [family, ...new Set(LENT.filter((l) => l.family.startsWith(family)).map((l) => l.family))].map((f) => `"${f}"`).join(", ") + ", sans-serif";

/** The two as a style's `font-family`. */
export const FAMILY = { cut: stack(CUT), words: stack(WORDS) } as const;

/** Gives the page its faces and waits for ours (packages/shell/src/game.ts `FontSet`). */
export function loadLetters(fonts: FontFaceSet): Promise<void> {
  for (const f of FACES) fonts.add(new FontFace(f.family, f.source, f.is));
  return loadFaces(fonts, [`800 20px "${CUT}"`, `${WORDS_HEAVY.plain} 16px "${WORDS}"`]);
}
