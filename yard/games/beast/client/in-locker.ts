// How a thing and its tag stand in a locker of the storeroom (storeroom.tsx), on the desk and on a phone. Pure: no React.

import type { Rect, Size } from "../../../packages/shell/src/game.ts";
import { TRACK } from "./letters.ts";
import { TAP, lineH, wrap } from "./phone/rect.tsx";
import { nameIn, nameSize } from "./reads.ts";

export type LockerForm = "desk" | "phone";
export type Tagged = { readonly name: string; readonly text: string };
/** The tag's type and how far the name's letters stand apart (reads.ts), the room round what is written on it, its height, its first row's (the name; on a desk TAKE's as well), and the side of the thing standing over it. */
export type InLocker = { readonly name: number; readonly track: number; readonly words: number; readonly pad: number; readonly tag: number; readonly head: number; readonly thing: number };

/** TAKE on the desk's tag, under its words; on a phone, a finger's size beside its name. */
export const TAKE = { desk: { h: 34 }, phone: { w: 46, h: TAP } } as const;

const PAD = { desk: 10, phone: 4 } as const;
/** The most a thing is drawn: something he can carry off, however wide its locker. */
const THING_MOST = 300;
/** The most of its locker a tag takes. */
const TAG_MOST = 0.55;
const NAMES = [20, 19, 18, 17, 16, 15, 14, 13, 12, 11] as const;
const WORDS = [20, 19, 18, 17, 16, 15, 14, 13, 12] as const;

/** `textPx`: a size as the player has the words. */
export function inLocker(t: Tagged, { w, h }: Size, form: LockerForm, textPx: (px: number) => number = (px) => px): InLocker {
  const pad = PAD[form];
  const across = w - 2 * pad;
  const beside = across - TAKE.phone.w - pad;
  const lines = (px: number): number => wrap(t.name, px, beside, "display").lines * lineH(px);
  const { px: name, track } = form === "desk" ? nameIn(t.name, across, nameSize(across, 28)) : { px: NAMES.find((px) => wrap(t.name, px, beside, "display").fits && lines(px) <= TAP) ?? 11, track: TRACK };
  const head = form === "desk" ? lineH(name) + TAKE.desk.h + pad : Math.max(TAP, lines(name));
  const tall = (px: number): number => head + wrap(t.text, px, across).lines * lineH(px) + 3 * pad;
  const sizes = form === "desk" ? WORDS : [12];
  const words = [...sizes.map(textPx), ...sizes].find((px) => tall(px) <= h * TAG_MOST) ?? 12;
  return { name, track, words, pad, tag: tall(words), head, thing: Math.max(0, Math.min(w - 12, h - tall(words) - 8, THING_MOST)) };
}

/** TAKE on a phone, from the locker's own corner. */
export function takeInLocker(t: Tagged, size: Size): Rect {
  const { tag, pad, head } = inLocker(t, size, "phone");
  return { x: size.w - pad - TAKE.phone.w, y: size.h - tag + pad + (head - TAKE.phone.h) / 2, ...TAKE.phone };
}
