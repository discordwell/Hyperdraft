// The spent pile opened (the contract's 3.2), while a card that names one of its cards is held: those it can take, in one
// row just over the hand, each a place of the hand's (hand.tsx `placesOf`). It closes when the card is let go.

import type { CardFaceView } from "../../../packages/core/src/index.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { faceOf } from "./cards.tsx";

/**
 * Where the row stands and how wide a card is in it: right of her life (`from`), which the play may change, while its
 * cards are wide enough to read there; else over the whole hand, whole cards while they fit, narrower side by side past that.
 */
export function spentRow(hand: Rect, bandTop: number, card: { readonly w: number; readonly h: number }, n: number, from: number): { readonly rect: Rect; readonly w: number; readonly gap: number } {
  const gap = 8;
  const inside = (room: number): number => Math.min(card.w, Math.floor((room - gap * (n - 1)) / Math.max(1, n)));
  const end = hand.x + hand.w;
  const beside = inside(end - from);
  const clear = beside >= Math.min(READS, card.w);
  const w = clear ? beside : Math.max(44, inside(hand.w));
  const all = n * w + (n - 1) * gap;
  const mid = hand.x + Math.max(0, (hand.w - all) / 2);
  return { rect: { x: clear ? Math.min(Math.max(mid, from), end - all) : mid, y: bandTop - card.h - 14, w: all, h: card.h }, w, gap };
}
/** The narrowest a card of the row is read at. */
const READS = 80;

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
