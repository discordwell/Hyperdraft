// Where he stands on the title and where the line through him rests (title-line.tsx): the painted canvas he and the young
// man he was lie on, both in one pose, and how that canvas lies on a page. art/title-line.py paints it and has the same
// numbers. Pure: no React, no DOM.

import type { Size } from "../../../packages/shell/src/game.ts";

export type Lies = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** The canvas, in its own points: his feet stand 69 over its foot, his head 40 under its head. Its height is the unit he stands in. */
export const CANVAS = { w: 1685, h: 1348 } as const;
/** His middle, that of his grin; the line's rest, between his eyes, a little left of it; and how far the line goes to both sides, past his hands and what hangs from them. */
export const MIDDLE = 687, REST = 671, ENDS = { least: 78, most: 1590 } as const;
/** What is painted, each in a file of its own size: the two of him, what hangs from their hands. In one corner of each of him, where nothing is, lie his shut lids and the two rounds of his eyes (`SHEET`). */
export const PIECES = {
  beast: { x: 70, y: 20, w: 1420, h: 1328 },
  host: { x: 90, y: 20, w: 1400, h: 1328 },
  cage: { x: 1147, y: 524, w: 426, h: 574 },
  bag: { x: 1121, y: 514, w: 436, h: 448 },
} as const satisfies Readonly<Record<string, Lies>>;
/** The corner of both files that is not of him, on the canvas. */
export const SHEET: Lies = { x: 1150, y: 20, w: 340, h: 200 };
/** What lies in it, and where it belongs on him. */
export const LIDS = { from: { x: 1170, y: 40 }, at: { x: 590, y: 172, w: 194, h: 76 } } as const;
export const IRISES = [
  { from: { x: 1170, y: 140 }, at: { x: 628, y: 199, w: 36, h: 36 }, eye: { x: 611, y: 190, w: 57, h: 43 } },
  { from: { x: 1230, y: 140 }, at: { x: 700, y: 199, w: 36, h: 36 }, eye: { x: 699, y: 190, w: 57, h: 43 } },
] as const;
/** The point both hands hold what hangs from them by. */
export const HELD = { x: 1358, y: 520 } as const;

/** His mouth and where his hands end, from his middle and up from the canvas' foot, in its heights. */
const REACH = { mouth: (MIDDLE - 580) / CANVAS.h, mouthFoot: 1 - 403 / CANVAS.h, money: (MIDDLE - 78) / CANVAS.h, cage: (1573 - MIDDLE) / CANVAS.h } as const;

/**
 * On a desk the canvas is as high as the window, and lower in one narrower for its height than `slim`, so that the cage is
 * whole and the name has its room; he stands right of the window's middle. On a phone he stands under the shell's own keys
 * and right of the ways to begin, as far as his cage leaves.
 */
const DESK = { slim: 1.85, right: 0.24 } as const;
const PHONE = { tall: 0.87, right: 0.36, room: 0.015 } as const;

/** The canvas' height on a page, and where his middle is. */
export function himOn({ w, h }: Size, phone: boolean): { readonly unit: number; readonly middle: number } {
  const unit = phone ? PHONE.tall * h : Math.min(h, w / DESK.slim);
  return { unit, middle: phone ? Math.min(w / 2 + PHONE.right * h, w - REACH.cage * unit - PHONE.room * h) : w / 2 + DESK.right * unit };
}
/** The left end of his mouth and its foot, which nothing may cover; the ends of the hand with the money and of the cage. */
export function reachOn(size: Size, phone: boolean): { readonly mouth: { readonly x: number; readonly y: number }; readonly money: number; readonly cage: number } {
  const { unit, middle } = himOn(size, phone);
  return { mouth: { x: middle - REACH.mouth * unit, y: size.h - REACH.mouthFoot * unit }, money: middle - REACH.money * unit, cage: middle + REACH.cage * unit };
}

const pc = (share: number): string => `${+(share * 100).toFixed(3)}%`;
const px = (n: number): string => `${+n.toFixed(2)}px`;
/** The canvas on a page of this height, in CSS alone where it bends at a width (cover.tsx `columnW`). */
export function canvasOn(h: number, phone: boolean): { readonly left: string; readonly width: string } {
  const wide = CANVAS.w / CANVAS.h, back = MIDDLE / CANVAS.h;
  if (phone) return { left: `min(calc(50% + ${px((PHONE.right - back * PHONE.tall) * h)}), calc(100% - ${px((REACH.cage * PHONE.tall + PHONE.room + back * PHONE.tall) * h)}))`, width: px(wide * PHONE.tall * h) };
  return { left: `calc(50% - min(${px((back - DESK.right) * h)}, ${pc((back - DESK.right) / DESK.slim)}))`, width: `min(${px(wide * h)}, ${pc(wide / DESK.slim)})` };
}
/** The same on a phone held upright, in the room its words leave (the shell's app/Upright.tsx): as high as that is, and no higher than it is wide, his face whole and his hands cut by the page's sides. */
const UPRIGHT = "min(var(--room-w), var(--room-h))";
export const UPRIGHT_CANVAS = { left: `calc(45% - ${UPRIGHT} * ${(MIDDLE / CANVAS.h).toFixed(4)})`, width: `calc(${UPRIGHT} * ${(CANVAS.w / CANVAS.h).toFixed(4)})`, bottom: 0 } as const;
