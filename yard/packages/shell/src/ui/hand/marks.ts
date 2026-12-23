// What a card gives, as marks for its narrow face (game.ts `CardFace.marks`), read from its own words, so a mark says
// the number the words say now. A game gives its rules, one for each thing a card gives: where its words say it, and the
// glyph it is drawn by.

import type { CardMark } from "../../game.ts";

export type MarkRule = {
  /** Where the words say it; its first group is the number, where it has one. */
  readonly find: RegExp;
  readonly glyph: string;
  /** What is written beside the glyph, where that is more than the number. */
  readonly text?: (found: RegExpMatchArray) => string;
};

/** The most marks a narrow face holds. */
const MOST = 3;

/** A card's marks, in the order its words say them. */
export function marksOf(words: string, rules: readonly MarkRule[], most = MOST): readonly (readonly CardMark[])[] {
  const found = rules.flatMap((r) => {
    const m = words.match(r.find);
    if (m === null) return [];
    const text = r.text?.(m) ?? m[1];
    return [{ at: m.index ?? 0, mark: { glyph: r.glyph, ...(text === undefined ? {} : { text }) } }];
  });
  return found.length === 0 ? [] : [found.sort((a, b) => a.at - b.at).slice(0, most).map((f) => f.mark)];
}
