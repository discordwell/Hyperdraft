// How a thing and its tag stand in a locker of the storeroom (storeroom.tsx), on the desk and on a phone. Pure: no React.

import type { Rect, Size } from "../../../packages/shell/src/game.ts";
import { TAP, lineH, wrap } from "./phone/rect.tsx";
import { nameIn, nameSize } from "./reads.ts";

export type LockerForm = "desk" | "phone";
export type Tagged = { readonly name: string; readonly text: string };
/** The tag's type and how far the name's letters stand apart (reads.ts), the room round what is written on it, its height, and the side of the thing standing over it. */
export type InLocker = { readonly name: number; readonly track: number; readonly words: number; readonly pad: number; readonly tag: number; readonly thing: number };

/** TAKE's height, across the tag's foot: on a phone a finger's. */
export const TAKE_H = { desk: 34, phone: TAP } as const;

const PAD = { desk: 10, phone: 4 } as const;
/** The largest a name stands. */
const NAME_MOST = { desk: 28, phone: 20 } as const;
/** The most a thing is drawn: something he can carry off, however wide its locker. */
const THING_MOST = 300;
/** The most of its locker a tag takes. */
const TAG_MOST = 0.55;
const WORDS = [20, 19, 18, 17, 16, 15, 14, 13, 12] as const;

/**
 * `textPx`: a size as the player has the words; the name follows it as far as its words lose nothing by that. A name has a line of its own. Regression (seen on a phone, 2026-12-24): with
 * TAKE beside it, "Confetti Cannon" broke in two.
 */
export function inLocker(t: Tagged, size: Size, form: LockerForm, textPx: (px: number) => number = (px) => px): InLocker {
  const most = NAME_MOST[form], normal = laid(t, size, form, textPx, most), larger = laid(t, size, form, textPx, textPx(most));
  return larger.words < normal.words ? normal : larger;
}
function laid(t: Tagged, { w, h }: Size, form: LockerForm, textPx: (px: number) => number, most: number): InLocker {
  const pad = PAD[form];
  const across = w - 2 * pad;
  const { px: name, track } = nameIn(t.name, across, nameSize(across, most));
  const tall = (px: number): number => lineH(name) + wrap(t.text, px, across).lines * lineH(px) + TAKE_H[form] + 4 * pad;
  const sizes = form === "desk" ? WORDS : [12];
  const words = [...sizes.map(textPx), ...sizes].find((px) => tall(px) <= h * TAG_MOST) ?? 12;
  return { name, track, words, pad, tag: tall(words), thing: Math.max(0, Math.min(w - 12, h - tall(words) - 8, THING_MOST)) };
}

/** TAKE on a phone, from the locker's own corner. */
export const takeInLocker = (size: Size): Rect => ({ x: PAD.phone, y: size.h - PAD.phone - TAKE_H.phone, w: size.w - 2 * PAD.phone, h: TAKE_H.phone });
