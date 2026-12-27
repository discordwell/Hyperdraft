// The frame every page of a run stands in: an opened book. At the left her margin with what she carries, at the right the
// edges of the leaves, the board of the cover and the tabs sewn to the leaf; over the page its running head, and the leaf
// between them is the page's own room. On a phone there is no head: its height is the page's.

import type { DesignBox, Rect } from "../../../../packages/shell/src/game.ts";
import type { Cut, Tab } from "./leather.ts";

/** In px of a window of 1728 by 934, and of a phone. `leaves`: how thick the edges of the leaves lie before the board. */
const DESK = { margin: 104, edge: 70, head: 32, leaves: 17, board: 26 };
const PHONE = { margin: 60, edge: 54, head: 0, leaves: 9, board: 19 };

export type Frame = { readonly phone: boolean; /** A pixel of the drawing in px of the box. */ readonly k: number; readonly margin: number; readonly edge: number; readonly head: number; readonly leaves: number; readonly board: number; readonly leaf: Rect; readonly tabs: Readonly<Record<Tab, Cut>> };

/** What the book's edge takes of a phone. */
export const PHONE_EDGE = PHONE.edge;

/** From the corner down in the order every game has: deck, map, rules, sound, settings (the owner, 2026-12-24; the sound since 2026-12-27). The first two are large, where one goes often. */
const TABS: Readonly<Record<Exclude<Tab, "undo">, Cut>> = { deck: { top: 14, w: 66, h: 126 }, map: { top: 150, w: 60, h: 112 }, rules: { top: 272, w: 57, h: 78 }, sound: { top: 360, w: 61, h: 76 }, settings: { top: 446, w: 69, h: 72 } };
/** The way back stands apart from them, at the foot of the edge: so far from the bottom, so far out and so high. */
const UNDO = { up: 128, w: 66, h: 92 }, UNDO_PHONE = { up: 78, w: 45, h: 66 };
/** On a phone the corner under them is the right thumb's: End turn stands there, and the way back. */
const THUMB = 116, TAP = 44;
function phoneTabs(h: number): Frame["tabs"] {
  // On a page too low for the five of them and the way back they stand closer.
  const gap = Math.max(1, Math.min(5, Math.floor((h - UNDO_PHONE.h - 6 - 5 * TAP) / 6)));
  const spare = Math.max(0, Math.min(66, h - THUMB - 5 * (TAP + gap))), deck = Math.round(TAP + spare * 0.52), map = Math.round(TAP + spare * 0.36), rules = Math.round(TAP + spare * 0.08);
  const at = [deck, map, rules, TAP, TAP].reduce<number[]>((tops, high) => [...tops, tops.at(-1)! + high + gap], [gap]) as [number, number, number, number, number, number];
  return { deck: { top: at[0], w: 45, h: deck }, map: { top: at[1], w: 48, h: map }, rules: { top: at[2], w: 41, h: rules }, sound: { top: at[3], w: 42, h: TAP }, settings: { top: at[4], w: 43, h: TAP }, undo: { ...UNDO_PHONE, top: Math.max(h - UNDO_PHONE.up, at[5]) } };
}

/** A phone with its browser's bars over the page is not much more than 300 px high (712 by 300, 740 by 310): what is hers there stands closer. */
export const isLow = (f: Frame): boolean => f.phone && f.tabs.deck.h < 70;

const frames = new WeakMap<DesignBox, Frame>();
export function frameOf(box: DesignBox): Frame {
  const kept = frames.get(box);
  if (kept !== undefined) return kept;
  const { w, h } = box.size, phone = box.form === "phone", k = phone ? 1 : Math.min(w / 1728, h / 934), d = phone ? PHONE : DESK;
  const px = (n: number): number => Math.round(n * k), margin = px(d.margin), edge = px(d.edge), head = px(d.head);
  const cut = (c: Cut): Cut => ({ top: px(c.top), w: px(c.w), h: px(c.h) });
  const of: Frame = { phone, k, margin, edge, head, leaves: px(d.leaves), board: px(d.board), leaf: { x: margin, y: head, w: w - margin - edge, h: h - head }, tabs: phone ? phoneTabs(h) : { deck: cut(TABS.deck), map: cut(TABS.map), rules: cut(TABS.rules), sound: cut(TABS.sound), settings: cut(TABS.settings), undo: { top: h - px(UNDO.up), w: px(UNDO.w), h: px(UNDO.h) } } };
  frames.set(box, of);
  return of;
}

const leaves = new WeakMap<DesignBox, DesignBox>(), whole = new WeakMap<DesignBox, DesignBox>();
/** The leaf alone, as the box a page is laid out in. */
export function leafOf(box: DesignBox): DesignBox {
  const kept = leaves.get(box);
  if (kept !== undefined) return kept;
  const { w, h } = frameOf(box).leaf, leaf: DesignBox = { ...box, size: { w, h } };
  leaves.set(box, leaf);
  whole.set(leaf, box);
  return leaf;
}
/** The window's box a leaf was cut out of; a box that is no leaf is whole itself. */
export const wholeOf = (box: DesignBox): DesignBox => whole.get(box) ?? box;

/** How high the lesson's words stand over a fight on a phone (lesson/Lesson.tsx), whose page is lower for them. */
const SLIP_H = 48;
const lowered = new WeakMap<DesignBox["size"], number>(), slipped = new WeakMap<DesignBox, DesignBox>();
/** Where the room of a phone's fight begins, from the top of a box so large. */
export const roomFrom = (size: DesignBox["size"]): number => lowered.get(size) ?? 0;
/** The same box with the lesson's words over its fight. */
export function underSlip(box: DesignBox): DesignBox {
  if (box.form !== "phone") return box;
  const kept = slipped.get(box);
  if (kept !== undefined) return kept;
  const low: DesignBox = { ...box, size: { ...box.size } };
  lowered.set(low.size, SLIP_H);
  slipped.set(box, low);
  return low;
}
