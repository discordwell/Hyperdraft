// A card's words and its name for a player who has the text larger than normal (theme/text.ts). Regression (one game's lead,
// 2026-12-24): every page followed him but the cards, and they are what one reads most. A face is fitted first as it is at the
// normal size (Card.tsx `fitText`, `shareFace`). Then its words are tried at so many times that size, and a px smaller at a time:
// the first its box holds. The picture gives up to half of its height for them and no more, for a card is known by it. Pure.

import type { NameStep } from "./name.ts";
import { NAME_INK, NAME_LINE } from "./name.ts";

/** The sizes tried for words that stand at `px` at the normal size, the largest first. */
export function largerThan(px: number, grow: number): readonly number[] {
  const top = Math.floor(px * grow);
  return Array.from({ length: Math.max(0, Math.ceil(top - px)) }, (_, i) => top - i);
}

/** Words as a face draws them: their size, the step of its picture's window (Card.tsx `ART_STEPS`), and how much of their box they leave blank, in px. */
type Drawn = { readonly px: number; readonly art: number; readonly free: number };

/**
 * `at`: as they stand at the normal size. `holds`: what they leave blank at a size with the window at a step, null where they do
 * not stand in it whole. `windowAt`: how high the window is at a step, of `steps`; `least`: the lowest that still shows a picture.
 */
export function largerWords(at: Drawn, holds: (px: number, art: number) => number | null, windowAt: (art: number) => number, steps: readonly number[], least: number, grow: number, air = 0): Drawn {
  const high = windowAt(at.art), arts = steps.filter((art) => art === at.art || (art > at.art && windowAt(art) >= Math.max(least, high / 2)));
  for (const px of largerThan(at.px, grow))
    for (const art of arts) {
      const free = holds(px, art);
      if (free !== null && free >= Math.min(air, at.free)) return { px, art, free };
    }
  return at;
}

/** The same for a face that opens on the first thing it does (Card.tsx `WORDED`): `set`, its sentences at a size; `room`, for them and the picture; `lowest`, the lowest picture. */
export function largerShare<Fit extends { readonly px: number; readonly first: number; readonly broken: boolean; readonly high: number }>(at: Fit, set: (px: number) => { readonly first: number; readonly broken: boolean; readonly tall: number } | null, room: number, gap: number, lowest: number, grow: number): Fit {
  const free = at.high === 0 ? room : room - gap, least = at.high === 0 ? 0 : Math.max(lowest, Math.ceil(at.high / 2));
  for (const px of largerThan(at.px, grow)) {
    const words = set(px);
    if (words !== null && words.tall <= free - least) return { ...at, px, first: words.first, broken: words.broken, high: Math.min(at.high, free - words.tall) };
  }
  return at;
}

/**
 * A step of a name. `at`: which of the steps at the normal size it stands like; a game's sheet knows it by that number
 * (`data-fit-name`). `over`: by how much its box is higher than that one's, above and below: a face lets it stand over its row by that.
 */
export type NamedStep = NameStep & { readonly at: number; readonly over: number };

/**
 * A name's steps with larger ones before the first of each row it stands in whole, beside the cost and on a row of its own
 * (`own`): it is as much larger as its line is long, and else as it was. On two lines it stays as it is, and its row is never
 * higher: seen in one game's hand, five px more of the name took a third of the picture. `row`: the size of a name the row is
 * as high as, where the game says at what size a larger one is read (`FaceReads.row`).
 */
export function largerNames(steps: readonly NameStep[], grow: number, row = Infinity): readonly NamedStep[] {
  const over = (px: number, high: number): number => ((NAME_LINE + 2 * NAME_INK) * Math.max(0, px - high)) / 2;
  const rows = new Set<boolean>();
  return steps.flatMap((step, at) => {
    const own = step.own === true, first = !step.wrap && !rows.has(own);
    if (first) rows.add(own);
    const larger = first ? largerThan(step.px, grow).map((px) => ({ ...step, px, at, over: over(px, step.px) })) : [];
    return [...larger, { ...step, at, over: over(step.px, row) }];
  });
}
