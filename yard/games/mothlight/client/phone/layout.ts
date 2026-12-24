// The fight on a phone held sideways, in px of its box (712 to 932 wide, 300 to 430 high): the string of lights over the
// sky, Pip's boat at the left of the water, the figures beside it, a plate under each, and along the bottom what the
// thumbs use: energy at the left, the hand between, Undo, the lantern and End Turn at the right.

import type { DesignBox, FigureId, Rect } from "../../../../packages/shell/src/game.ts";
import type { HandSlot } from "../../../../packages/shell/src/ui/hand.ts";
import { handRow } from "../../../../packages/shell/src/ui/hand.ts";
import { berthOf } from "../berth.ts";
import type { Layout, Placed } from "../table.tsx";
import { HERO, enemyId, pressOf, topOf } from "../table.tsx";

const EDGE = 10, FOOT = 6, GAP = 8;
/** Between Undo and End turn, which it can't take back: more than a thumb reaching for Undo is off by. */
const APART = 14;

export type PhoneFight = Omit<Layout, "inPlay" | "ground"> & {
  slots(n: number): readonly HandSlot[];
  readonly energy: Rect;
  /** Pip's boat, on the water beside him: the purse, the deck, the chart and the piles (../boat.tsx). */
  readonly boat: Rect;
  readonly undo: Rect;
  readonly lantern: Rect;
  readonly end: Rect;
  /** Where the card held is shown large: over Pip, his plate left in sight. */
  readonly sheet: Rect;
  /** Beside it, over the boat: the arrow that turns it, left of that the book with its page, and under them what the held card waits for. */
  readonly turns: Rect;
  readonly book: Rect;
  readonly asks: Rect;
  /** Everything of a figure, from its intent to its plate: one press. */
  readonly columns: readonly { readonly id: FigureId; readonly r: Rect }[];
};

/** A lifted card's rise: no more than the room over the hand, so it covers nothing. */
export const LIFT = 6;

export function phoneFight(box: DesignBox, enemies: readonly number[]): PhoneFight {
  const { w: W, h: H } = box.size;
  const TAP = pressOf(box), TOP = topOf(box);
  const card = { h: Math.round(Math.min(120, Math.max(92, H * 0.28))), w: 0 };
  card.w = Math.round(Math.min(card.h * 0.8, W < 800 ? 80 : 96));
  const top = H - FOOT - card.h;
  const bandTop = top - LIFT;
  const plateH = 42, plateY = bandTop - plateH;
  const ground = plateY - 5;
  const place = (id: FigureId, x: number, height: number, w: number): Placed => ({
    id, height, feet: { x, y: ground },
    plate: { x: Math.round(x - w / 2), y: plateY, w: Math.round(w), h: plateH },
    intent: { x, y: Math.max(TOP + 27, ground - height - 4) },
  });

  const n = Math.max(1, enemies.length);
  const { w: bw, h: bh } = berthOf(box, true), boat: Rect = { x: 0, y: bandTop - bh, w: bw, h: bh };
  const pipFrom = bw + 4, from = Math.max(W * 0.37, pipFrom + 190), to = W - EDGE;
  const each = (to - from) / n;
  const foeH = Math.min(ground - TOP - 32, each * 0.9);
  const heroW = from - pipFrom - 6;
  const figures = [
    place(HERO, pipFrom + heroW / 2, Math.min(190, ground - TOP - 2), heroW),
    ...enemies.map((uid, i) => place(enemyId(uid), from + (i + 0.5) * each, foeH, Math.min(210, each - 8))),
  ];

  const left = 60, right = W < 800 ? 134 : 148;
  const hand: Rect = { x: EDGE + left + GAP, y: top, w: W - 2 * (EDGE + GAP) - left - right, h: card.h };
  const rx = W - EDGE - right, over = Math.min(top - 7, H - FOOT - 2 * TAP - APART);
  const end = { h: Math.max(TAP, Math.min(64, H - FOOT - over - TAP - APART)) };
  return {
    window: { x: 0, y: 0, w: W, h: H },
    stage: { x: 0, y: TOP, w: W, h: bandTop - TOP },
    bandTop,
    hand,
    slots: (count) => handRow(count, hand.w, card, 6, 0, { wholeLeast: 74 }),
    figures,
    energy: { x: EDGE, y: top, w: left, h: card.h },
    boat,
    undo: { x: rx, y: over, w: TAP, h: TAP },
    lantern: { x: rx + TAP + 2, y: over, w: right - TAP - 2, h: TAP },
    end: { x: rx, y: H - FOOT - end.h, w: right, h: end.h },
    sheet: { x: pipFrom, y: TOP + 2, w: Math.min(214, heroW), h: plateY - TOP - 8 },
    turns: { x: pipFrom - 6 - TAP, y: TOP + 2, w: TAP, h: TAP },
    book: { x: pipFrom - 6 - 2 * TAP - 1, y: TOP + 2, w: TAP, h: TAP },
    asks: { x: 4, y: TOP + TAP + 8, w: pipFrom - 8, h: 52 },
    columns: figures.map((f, i) => {
      const w = i === 0 ? heroW : each - 4;
      return { id: f.id, r: { x: Math.round(f.feet.x - w / 2), y: TOP, w: Math.round(w), h: plateY + plateH - TOP } };
    }),
  };
}
