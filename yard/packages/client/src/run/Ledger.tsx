// The Harrow Ledger's front page (`panel.ledger`), painted blank (art-acts): its masthead and headlines are set here in
// its two bands, by the cutscene that shows it (story v3 7.3 and 7.4): Act 2's closing sets the masthead, STORY's
// headline and the smaller line under it; the ending keeps the page stage 1 built. Each band is measured on the painting
// (Her Mark 4b, W11): the words lie along the paper, which falls about 4 degrees to the left, and scale with the picture
// as every set word does (SetWords.tsx). Words on a picture count apart from the screen's (`data-words="rules"`).

import type { PictureWords, Quad, Run, WordBlock } from "./set-words.ts";
import { quadBox } from "./set-words.ts";
import { WordsOn } from "./SetWords.tsx";

/** What the front page says: its headline (a line and an optional smaller second) and an optional smaller line under it. */
export type LedgerPage = { readonly headline: readonly [string] | readonly [string, string]; readonly below: string | null };

/** The pages by cutscene: Act 2's closing (story v3 7.3) and the ending (story v3 7.4), both in the cutscene player. */
export const LEDGER_PAGES = {
  "2-closing": { headline: ["MAYOR LOST IN MINE FLOOD", "GORSKI ELECTED"], below: "ASHWORTH TRUST SAYS MINERS STILL OWE" },
  ending: { headline: ["ASHWORTH TRUST CLOSES ITS DOORS", "ALDERMAN ASHWORTH MISSING"], below: null },
} as const satisfies Readonly<Record<string, LedgerPage>>;

export type LedgerPageId = keyof typeof LEDGER_PAGES;

/** The words key a front page's words are checked under (the picture sheet's, set-words.spec). */
export const ledgerKey = (page: LedgerPageId): string => `panel/ledger@${page}`;

/**
 * The painting's two blank bands (panel.ledger, 1672 x 941), measured on the final painting (Her Mark 4b, 2026-12-10):
 * each band's cream between the stacked pages' edges and the rules round it, its top and bottom edges falling about 3.8
 * and 4.2 degrees to the left. The upper holds the masthead; the lower the headline, and the smaller line in its foot.
 */
const MASTHEAD_BAND: Quad = [[262, 158], [1135, 101], [1140, 220], [280, 278]];
const HEADLINE_BAND: Quad = [[282, 296], [1150, 230], [1188, 368], [300, 430]];
export const LEDGER_BANDS = { masthead: MASTHEAD_BAND, headline: HEADLINE_BAND } as const;

/** The part of a quad from `a` to `b` of its height (0 the top edge, 1 the bottom). */
function slice(q: Quad, a: number, b: number): Quad {
  const [tl, tr, br, bl] = q;
  const at = (p: readonly [number, number], r: readonly [number, number], t: number) => [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t] as const;
  return [at(tl, bl, a), at(tr, br, a), at(tr, br, b), at(tl, bl, b)];
}

const block = (q: Quad, inset: number, lines: readonly (readonly Run[])[], size: number): WordBlock => ({ ...quadBox(q, inset), lines, hand: size, print: size, align: "middle" });
const line = (text: string, size: number): Run[] => [{ text, ink: "print", size }];

/** A front page's words on the painting, with each block's name (`data-ledger`). */
export function ledgerWords(page: LedgerPage): { readonly set: PictureWords; readonly names: readonly string[] } {
  const [first, second] = page.headline;
  const head = [line(first, 46), ...(second === undefined ? [] : [line(second, 33)])];
  const masthead = block(MASTHEAD_BAND, 10, [line("THE HARROW LEDGER", 76)], 76);
  // With a smaller line, the headline takes the band's upper two thirds and the line its foot.
  const blocks =
    page.below === null
      ? [masthead, block(HEADLINE_BAND, 8, head, 46)]
      : [masthead, block(slice(HEADLINE_BAND, 0, 0.68), 6, head, 46), block(slice(HEADLINE_BAND, 0.68, 1), 5, [line(page.below, 29)], 29)];
  return { set: { size: [1672, 941], blocks }, names: ["masthead", "headline", "below"].slice(0, blocks.length) };
}

export function LedgerType(props: { readonly page: LedgerPageId }) {
  const { set, names } = ledgerWords(LEDGER_PAGES[props.page]);
  return <WordsOn set={set} id={ledgerKey(props.page)} fit="fill" names={names} attr="ledger" />;
}
