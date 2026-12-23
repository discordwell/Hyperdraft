// The spent pile opened (the contract's 3.2), while a card that names one of its cards is held: those it can take, in one
// row over the hand, clear of her life, the food and the kin, each a place of the hand's (hand.tsx `placesOf`). It closes when the card is let go.

import type { CardFaceView } from "../../../packages/core/src/index.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { faceOf } from "./cards.tsx";

/** The water between what she looks at as she picks: from the end of her life to the first of the kin, and down to the food. */
export type Clear = { readonly from: number; readonly to: number; readonly foot: number };

/**
 * Where the row stands and how wide a card is in it: in the clear water, while its cards are wide enough to read there;
 * past that over the kin too, but still right of her life, which the play may change; else over the whole hand, whole
 * cards while they fit, narrower side by side past that.
 */
export function spentRow(hand: Rect, clear: Clear, card: { readonly w: number; readonly h: number }, n: number): { readonly rect: Rect; readonly w: number; readonly gap: number } {
  const gap = 8;
  const inside = (room: number): number => Math.min(card.w, Math.floor((room - gap * (n - 1)) / Math.max(1, n)));
  const end = hand.x + hand.w;
  const reads = (to: number): boolean => inside(to - clear.from) >= Math.min(READS, card.w * NAMED);
  const to = [Math.min(clear.to, end), end].find(reads);
  const w = to === undefined ? Math.max(44, inside(hand.w)) : inside(to - clear.from);
  const all = n * w + (n - 1) * gap;
  const mid = hand.x + Math.max(0, (hand.w - all) / 2);
  return { rect: { x: to === undefined ? mid : Math.min(Math.max(mid, clear.from), to - all), y: clear.foot - card.h, w: all, h: card.h }, w, gap };
}
/** The narrowest a card of the row is read at; and, as a share of its width, one of a phone's, which has its name and its numbers alone. */
const READS = 80;
const NAMED = 0.78;

export type SpentCard = { readonly uid: number; readonly face: CardFaceView };

/** Where each of its cards lies. */
export const spentAt = (row: ReturnType<typeof spentRow>, i: number): Rect => ({ x: row.rect.x + i * (row.w + row.gap), y: row.rect.y, w: row.w, h: row.rect.h });

export function SpentRow(props: { readonly cards: readonly SpentCard[]; readonly row: ReturnType<typeof spentRow> }) {
  const { rect, w } = props.row;
  return (
    <>
      <div data-region="spent-open" style={{ ...at({ x: rect.x - 12, y: rect.y - 10, w: rect.w + 24, h: rect.h + 20 }), background: "var(--ink)", border: "2px solid var(--line)", borderRadius: 14, boxSizing: "border-box", zIndex: "var(--z-live)" }} />
      {props.cards.map((c, i) => (
        <div key={c.uid} style={{ ...at(spentAt(props.row, i)), zIndex: "var(--z-live)" }}>
          <Card face={faceOf(c.face, c.uid)} w={w} h={rect.h} zone="spent-open" playable kindWord={false} brief={w < 92 ? "cut" : false} />
        </div>
      ))}
    </>
  );
}
