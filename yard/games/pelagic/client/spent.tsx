// The spent pile opened (the contract's 3.2), while a card that names one of its cards is held: those it can take, in one
// row over the hand, clear of her life, the food and the kin. The card is dropped on one of them, or that one is pressed. It closes when the card is let go.

import type { CardFaceView } from "../../../packages/core/src/index.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { PLATE } from "./board/skin-paint.ts";
import { faceOf } from "./cards.tsx";
import { DROP } from "./shape.tsx";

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

/** `onPick`: a press on a card of the row, once the card that names it is picked up; null while that is dragged. */
export function SpentRow(props: { readonly cards: readonly { readonly uid: number; readonly face: CardFaceView }[]; readonly hand: Rect; readonly clear: Clear; readonly card: { readonly w: number; readonly h: number }; readonly over: string | null; readonly onPick: ((uid: number) => void) | null }) {
  const { cards, onPick } = props;
  if (cards.length === 0) return null;
  const { rect, w, gap } = spentRow(props.hand, props.clear, props.card, cards.length);
  return (
    <div data-region="spent-open" style={{ ...at({ x: rect.x - 12, y: rect.y - 10, w: rect.w + 24, h: rect.h + 20 }), background: "var(--ink)", border: "2px solid var(--line)", borderRadius: 14, boxSizing: "border-box", zIndex: 14 }}>
      {cards.map((c, i) => {
        const drop = DROP.card(c.uid);
        const face = <Card face={faceOf(c.face, c.uid)} w={w} h={rect.h} zone="spent-open" playable kindWord={false} brief={w < 92 ? "cut" : false} />;
        const ring = props.over === drop ? PLATE.landing : PLATE.aimed;
        return (
          <div key={c.uid} data-drop={drop} data-aimed="" style={{ position: "absolute", left: 10 + i * (w + gap), top: 8, width: w, height: rect.h, borderRadius: 11 }}>
            {onPick === null ? face : <UiButton control={`spent:${c.uid}`} label={c.face.name} onClick={() => onPick(c.uid)} style={{ position: "absolute", inset: 0, padding: 0, border: "none", background: "transparent", minWidth: 0, minHeight: 0, textTransform: "none" }}>{face}</UiButton>}
            <span aria-hidden="true" style={{ position: "absolute", inset: -3, borderRadius: 12, pointerEvents: "none", ...ring }} />
          </div>
        );
      })}
    </div>
  );
}
