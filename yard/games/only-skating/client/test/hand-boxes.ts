// The boxes a desk's hand is drawn in, on the page: what `stands` (hand-moves.tsx) gives each card, grown and turned as it says.
import type { Rect } from "../../../../packages/shell/src/game.ts";
import { cardTop, standsAt } from "../hand-face.tsx";
import { stands } from "../hand-moves.tsx";
import type { HandLies } from "../hand-on.ts";
import type { HandRow, HandRules } from "../hand-row.ts";
import { handRowOf, madeWay } from "../hand-row.ts";
import type { FightLayout } from "../shape.tsx";
import { SLOT_MOST, handRoom, handRules, handScale } from "../table.tsx";

type Lies = Pick<HandLies, "row" | "at" | "way">;
/** A hand of `n`, whoever they are. */
export const rowOf = (n: number, room: number, rules: HandRules): HandRow => handRowOf(Array.from({ length: n }, (_, i) => i + 1), room, rules);
export const liesWith = (row: HandRow, at: number): Lies => ({ row, at, way: madeWay(row, at) });

/** A card's box in the row as it is drawn, the lean of one picked up left out. */
export function drawnBox(lies: Lies, i: number, up = false, cost: number | null = 1): Rect {
  const s = stands({ lies, i, h: standsAt(SLOT_MOST.h, cost, lies.at === i), up, away: false }), by = Number(/scale\(([\d.]+)\)/.exec(String(s.transform))?.[1] ?? 1), lift = Number(/translateY\((-?\d+)px\)/.exec(String(s.transform))?.[1] ?? 0);
  const [x, w, h] = [Number(s.left), Number(s.width), Number(s.height)];
  return { x: x + (w - w * by) / 2, y: h - h * by + lift, w: w * by, h: h * by };
}

const onPage = (l: Pick<FightLayout, "hand" | "u">, r: Rect): Rect => {
  const k = handScale(l);
  return { x: l.hand.x + r.x * k, y: l.hand.y + r.y * k, w: r.w * k, h: r.h * k };
};
/** A hand of `n` at rest, and its `i`th card looked at. */
export const handBoxes = (l: Pick<FightLayout, "hand" | "stage" | "u">, n: number): readonly Rect[] => {
  const lies = liesWith(rowOf(n, handRoom(l), handRules(l)), -1);
  return lies.row.spots.map((_, i) => onPage(l, drawnBox(lies, i)));
};
export const lookedAtBox = (l: Pick<FightLayout, "hand" | "stage" | "u">, n: number, i: number, cost: number | null = 1): Rect => {
  const r = drawnBox(liesWith(rowOf(n, handRoom(l), handRules(l)), i), i, false, cost);
  // It stands on its place's foot (hand-face.tsx `cardTop`), and grows from there.
  return onPage(l, { ...r, y: r.y + cardTop(SLOT_MOST.h, cost, true) });
};
