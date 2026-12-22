// During a scry the hand lies under a veil that takes its presses; what a player may read there still answers.
// The owner, 2026-12-06: "when I right-click on a card, I should be able to see the upgraded version".

import type { Rect } from "../shared/layout/screens.ts";
import { cardWords } from "../shared/ui/card/words.ts";
import { useHoldUnder } from "../shared/ui/Tip.tsx";
import { designPoint } from "./drag.ts";
import type { EncounterModel } from "./model.ts";

/** What the veil spreads: a right click or a hold on it reads the card under it (`rects` by hand slot), the top one where cards overlap. */
export function useVeil(m: EncounterModel, rects: readonly (Rect | undefined)[]) {
  return useHoldUnder((x, y) => {
    const p = designPoint(x, y);
    const i = rects.findLastIndex((r) => r !== undefined && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h);
    const uid = m.hand[i]?.uid;
    const face = uid === undefined ? null : m.faceOf(uid);
    const el = document.querySelector<HTMLElement>(`[data-hand-uid="${uid}"]`);
    return face === null || el === null ? null : { words: cardWords(face), el };
  });
}
