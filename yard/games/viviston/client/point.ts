// What is pointed at now: something she might take, what it would do to the numbers of the bar, and the part of her that
// lights. One for the page: a thing pointed at anywhere shows on her, on the bar and beside the pointer at once.

import { useSyncExternalStore } from "react";
import type { CardOffer } from "../rules/types.ts";
import type { Maybe } from "./her.ts";

/** What a press would leave, as the bar shows it. */
export type Will = { readonly blood?: number; readonly containers?: number; readonly lights?: number; readonly day?: number; readonly rack?: "take" | "free"; /** How many racks she has then, and how much blood she can hold. */ readonly racks?: number; readonly bloodMax?: number; /** The rack whose thing goes overboard. */ readonly goes?: number };
export type Pointing = {
  readonly maybe: Maybe | null;
  readonly will: Will | null;
  /** A part of her to light. */
  readonly lit: string | null;
  /** The control pointed at, for the tendon from it to her. */
  readonly el: HTMLElement | null;
  /** Pointed at on her own body, at this place of the window: its card shows there. */
  readonly on: { readonly part: string; readonly x: number; readonly y: number } | null;
  /** A part drawn small, or a part or a person only named, whose whole card shows beside it. */
  readonly peek: { readonly card: CardOffer | null; readonly who?: string; readonly el: HTMLElement } | null;
  /** The part pointed at, whose two ways further are read beside it. */
  readonly card: CardOffer | null;
};
const none: Pointing = { maybe: null, will: null, lit: null, el: null, on: null, peek: null, card: null };
let now: Pointing = none;
const hears = new Set<() => void>();
const tell = (next: Pointing): void => {
  if (next === now) return;
  now = next;
  for (const h of [...hears]) h();
};
export const point = {
  at: (p: Partial<Pointing>): void => tell({ ...none, ...p }),
  /** Lets go, if this is still what is pointed at. */
  leave: (el?: HTMLElement | null): void => { if (el === undefined || now.el === el) tell(none); },
  get: (): Pointing => now,
  subscribe: (h: () => void): (() => void) => (hears.add(h), () => void hears.delete(h)),
};
export const usePoint = (): Pointing => useSyncExternalStore(point.subscribe, point.get, point.get);

/** What one press has picked, and only the next one would do. `still`: whether it is picked yet. */
type Picked = { readonly back: () => void; readonly still: () => boolean };
let waiting: Picked | null = null;
/** Something is picked and not done: UNDO puts that down first. Returns what says that it is no longer. */
export function waits(back: () => void, still: () => boolean = () => true): () => void { const it: Picked = { back, still }; waiting = it; return () => { if (waiting === it) waiting = null; }; }
/** Puts down what is picked and not done. False: there was nothing, and UNDO takes back the last step. */
export function putsDown(): boolean { const it = waiting; waiting = null; if (it === null || !it.still()) return false; it.back(); return true; }
