// The fight on a phone held sideways, in px of its box (712 to 932 wide, 300 to 430 high): a strip of small presses over
// the sky, the figures on the water, a plate under each, and along the bottom what the thumbs use: energy and piles at
// the left, the hand between, Undo, the lantern and End Turn at the right.

import type { DesignBox, FigureId, Rect } from "../../../../packages/shell/src/game.ts";
import type { HandSlot } from "../../../../packages/shell/src/ui/hand.ts";
import { handRow } from "../../../../packages/shell/src/ui/hand.ts";
import type { Layout, Placed } from "../table.tsx";
import { WET } from "../afloat.tsx";
import { HERO, barOf, enemyId } from "../table.tsx";

const EDGE = 10, FOOT = 5, GAP = 8;
/** Between Undo and End turn, which it can't take back: more than a thumb reaching for Undo is off by. */
const APART = 14;

/** The least side of anything pressed: 44 px of the glass, more of a box drawn smaller than it is laid out. */
export const tapOf = barOf;

export type PhoneFight = Omit<Layout, "inPlay" | "ground" | "dish"> & {
  slots(n: number): readonly HandSlot[];
  readonly energy: Rect;
  readonly piles: Rect;
  readonly undo: Rect;
  readonly lantern: Rect;
  readonly end: Rect;
  /** Where the card held is shown large: over Pip, his plate left in sight. */
  readonly sheet: Rect;
  /** Everything of a figure, from its intent to its plate: one press. */
  readonly columns: readonly { readonly id: FigureId; readonly r: Rect }[];
};

/** A lifted card's rise: no more than the room over the hand, so it covers nothing. */
export const LIFT = 6;

export function phoneFight(box: DesignBox, enemies: readonly number[]): PhoneFight {
  const { w: W, h: H } = box.size;
  const TAP = tapOf(box), STRIP = TAP;
  const card = { h: Math.round(Math.min(120, Math.max(92, H * 0.3))), w: 0 };
  card.w = Math.round(Math.min(card.h * 0.8, W < 800 ? 80 : 96));
  const top = H - FOOT - card.h;
  const bandTop = top - LIFT;
  const plateH = 42, plateY = bandTop - plateH;
  const ground = plateY - 5;
  const place = (id: FigureId, x: number, height: number, w: number): Placed => ({
    id, height, feet: { x, y: ground },
    plate: { x: Math.round(x - w / 2), y: plateY, w: Math.round(w), h: plateH },
    intent: { x, y: Math.max(STRIP + 27, ground - height - 4) },
  });

  const n = Math.max(1, enemies.length);
  const from = W * 0.37, to = W - EDGE;
  const each = (to - from) / n;
  const foeH = Math.min(ground - STRIP - 32, each * 0.9);
  const heroW = Math.min(236, W * 0.345 - EDGE);
  const figures = [
    place(HERO, EDGE + heroW / 2, Math.min(190, ground - STRIP - 2), heroW),
    ...enemies.map((uid, i) => place(enemyId(uid), from + (i + 0.5) * each, foeH, Math.min(210, each - 8))),
  ];

  const left = 60, right = W < 800 ? 134 : 148;
  const hand: Rect = { x: EDGE + left + GAP, y: top, w: W - 2 * (EDGE + GAP) - left - right, h: card.h };
  const half = Math.round((card.h - 4) * 0.52);
  const rx = W - EDGE - right, over = Math.min(top - 7, H - FOOT - 2 * TAP - APART);
  const end = { h: Math.max(TAP, Math.min(64, H - FOOT - over - TAP - APART)) };
  return {
    bar: { x: 0, y: 0, w: W, h: STRIP },
    window: { x: 0, y: 0, w: W, h: H },
    stage: { x: 0, y: STRIP, w: W, h: bandTop - STRIP },
    bandTop,
    line: H - FOOT - WET,
    hand,
    slots: (count) => handRow(count, hand.w, card, 6, 0, { wholeLeast: 74 }),
    figures,
    energy: { x: EDGE, y: top, w: left, h: half },
    piles: { x: EDGE - 6, y: top + card.h - TAP, w: left + 12, h: TAP },
    undo: { x: rx, y: over, w: TAP, h: TAP },
    lantern: { x: rx + TAP + 2, y: over, w: right - TAP - 2, h: TAP },
    end: { x: rx, y: H - FOOT - end.h, w: right, h: end.h },
    sheet: { x: EDGE, y: STRIP + 2, w: Math.min(214, heroW), h: plateY - STRIP - 8 },
    columns: figures.map((f, i) => {
      const w = i === 0 ? heroW + 8 : each - 4;
      return { id: f.id, r: { x: Math.round(f.feet.x - w / 2), y: STRIP, w: Math.round(w), h: plateY + plateH - STRIP } };
    }),
  };
}
