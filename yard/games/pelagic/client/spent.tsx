// The spent pile opened (the contract's 3.2), while a card that names one of its cards is held: those it can take, in one
// row just over the hand. The card is dropped on one of them, or that one is pressed. It closes when the card is let go.

import type { CardFaceView } from "../../../packages/core/src/index.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { UiButton } from "../../../packages/shell/src/ui/Button.tsx";
import { Card } from "../../../packages/shell/src/ui/card/Card.tsx";
import { at } from "../../../packages/shell/src/ui/place.ts";
import { PLATE } from "./board/skin-paint.ts";
import { faceOf } from "./cards.tsx";
import { DROP } from "./shape.tsx";

/** Where the row stands and how wide a card is in it: whole cards while they fit, narrower side by side past that. */
export function spentRow(hand: Rect, bandTop: number, card: { readonly w: number; readonly h: number }, n: number): { readonly rect: Rect; readonly w: number; readonly gap: number } {
  const gap = 8;
  const w = Math.max(44, Math.min(card.w, Math.floor((hand.w - gap * (n - 1)) / Math.max(1, n))));
  const all = n * w + (n - 1) * gap;
  return { rect: { x: hand.x + Math.max(0, (hand.w - all) / 2), y: bandTop - card.h - 14, w: all, h: card.h }, w, gap };
}

/** `onPick`: a press on a card of the row, once the card that names it is picked up; null while that is dragged. */
export function SpentRow(props: { readonly cards: readonly { readonly uid: number; readonly face: CardFaceView }[]; readonly hand: Rect; readonly bandTop: number; readonly card: { readonly w: number; readonly h: number }; readonly over: string | null; readonly onPick: ((uid: number) => void) | null }) {
  const { cards, onPick } = props;
  if (cards.length === 0) return null;
  const { rect, w, gap } = spentRow(props.hand, props.bandTop, props.card, cards.length);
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
