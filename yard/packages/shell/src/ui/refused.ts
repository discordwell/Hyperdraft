// A press on what takes none now. It is answered where it was made: the thing gives to both sides, once, and what it lacks
// stands there for a moment in a word or two ("9 short"), so it is seen that the press was felt and why nothing came of it
// (a player's films of ten games, 2026-12-23). It opens nothing: no page of the game's rules, for a word it fell on neither
// (ui/Tip.tsx `clickGoesToPage`).
//
// The words are the game's: `whyNot` on the thing, or a shared button's `short` (ui/Button.tsx). How a thing refuses is the
// game's too: it is sent `REFUSES` first, and where a handler calls `preventDefault` the shell does nothing more. A disabled
// button makes no click, so the pointer is what is read: a mouse's as it goes down, a finger's as it lifts, once it has
// scrolled nothing.

import { ATTR } from "../page.ts";
import { wordAsked } from "./asked.ts";

export { shortOf } from "./short.ts";

export const REFUSED = "data-refused";
/** The event a thing is sent as it refuses a press: it bubbles, `detail` a `Refusal`. */
export const REFUSES = "yard-refuses";
/** Why, in the words the thing carries (null: none), and where it was pressed, in client px. */
export type Refusal = { readonly why: string | null; readonly x: number; readonly y: number };

/** What refuses a press. */
export const SHUT = `button:disabled, [aria-disabled=true], [${ATTR.whyNot}]`;

/** The mark a thing carries that takes no press now, with why in a word or two, as it is said where it is pressed. */
export const whyNot = (words: string | null | undefined): Readonly<Record<string, string>> => (words == null || words === "" ? {} : { [ATTR.whyNot]: words });

/** On the part of a thing that says what it lacks (its price): there a finger is told why, not under itself. */
export const WHY_AT = "data-why-at";

/** A card of the hand: a finger's tap on one that can go nowhere reads it, and is no press refused. */
const IN_HAND = "[data-hand-card], [data-card-zone=hand], [data-raised]";
/** How far over a finger the foot of what is said there stands, in design px. */
export const OVER_FINGER = 30;
/** How far a finger may move, in the window's px, and how long it may stay down, and still be a tap. */
const TAP = { px: 10, ms: 400 } as const;

export type RefusedWorld = {
  /** Whether anything on the page moves. */
  readonly moves: () => boolean;
  /** Says the words where it was pressed (ui/Refused.tsx). */
  readonly say: (why: string, at: Refusal, finger: boolean) => void;
};

/** What is seen of a thing that refuses: a card of the hand that is raised is seen over its row, its control under it. */
function seenOf(thing: HTMLElement, doc: Document): HTMLElement {
  const uid = thing.closest("[data-hand-card]")?.getAttribute("data-hand-card");
  return (uid == null ? null : doc.querySelector<HTMLElement>(`[data-raised="${uid}"]`)) ?? thing;
}

/** Answers every press on what refuses it. Returns the uninstall. */
export function watchRefused(world: RefusedWorld, doc: Document = document): () => void {
  let tap: { readonly id: number; readonly x: number; readonly y: number; readonly at: number } | null = null;
  const refuse = (e: PointerEvent): void => {
    // Some browsers send a disabled button's press to what it stands in.
    const thing = doc.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>(SHUT);
    const finger = e.pointerType !== "mouse";
    if (thing == null || thing.closest("[inert]") !== null || (finger && thing.closest(IN_HAND) !== null)) return;
    const why = thing.closest(`[${ATTR.whyNot}]`)?.getAttribute(ATTR.whyNot) ?? null;
    const at: Refusal = { why, x: e.clientX, y: e.clientY };
    if (!thing.dispatchEvent(new CustomEvent(REFUSES, { bubbles: true, cancelable: true, detail: at }))) return;
    const part = finger ? thing.querySelector(`[${WHY_AT}]`)?.getBoundingClientRect() : undefined;
    if (why !== null) part === undefined ? world.say(why, at, finger) : world.say(why, { why, x: part.left + part.width / 2, y: part.top }, false);
    if (!world.moves()) return;
    const seen = seenOf(thing, doc);
    seen.removeAttribute(REFUSED);
    void seen.offsetWidth;
    seen.setAttribute(REFUSED, "");
  };
  const down = (e: PointerEvent): void => {
    if (e.button !== 0) return;
    if (e.pointerType === "mouse") return refuse(e);
    tap = e.isPrimary ? { id: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp } : null;
  };
  const up = (e: PointerEvent): void => {
    const was = tap;
    tap = null;
    if (was?.id !== e.pointerId || Math.hypot(e.clientX - was.x, e.clientY - was.y) > TAP.px || e.timeStamp - was.at >= TAP.ms) return;
    // On one of its words the tap asks for that word (ui/Tip.tsx).
    if (wordAsked(doc.elementFromPoint(was.x, was.y), was.x, was.y) === null) refuse(e);
  };
  const lost = (): void => void (tap = null);
  const over = (e: AnimationEvent): void => {
    if (e.animationName === "yard-refused") (e.target as Element).removeAttribute(REFUSED);
  };
  const on = { capture: true, passive: true } as const;
  doc.addEventListener("pointerdown", down, on);
  doc.addEventListener("pointerup", up, on);
  doc.addEventListener("pointercancel", lost, on);
  doc.addEventListener("animationend", over, on);
  return () => {
    doc.removeEventListener("pointerdown", down, on);
    doc.removeEventListener("pointerup", up, on);
    doc.removeEventListener("pointercancel", lost, on);
    doc.removeEventListener("animationend", over, on);
  };
}

/** What is said now, over a point of the design box: `id` tells one from the one before. */
export type Said = { readonly id: number; readonly why: string; readonly x: number; readonly y: number };

/** How long it stands: a word or two for a glance, a sentence for as long as it takes to read. */
export const standsMs = (why: string): number => Math.min(2400, 1200 + 40 * why.length);

/** The one refusal the page says, as a tiny store React reads. */
export class Refusals {
  private now: Said | null = null;
  private ids = 0;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private readonly listeners = new Set<() => void>();
  readonly subscribe = (l: () => void): (() => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  readonly get = (): Said | null => this.now;
  /** Says why, over a point of the design box, in place of what was said before. */
  say(why: string, at: { readonly x: number; readonly y: number }): void {
    this.put({ id: ++this.ids, why, x: at.x, y: at.y });
    this.timer = setTimeout(() => this.put(null), standsMs(why));
  }
  clear(): void {
    if (this.now !== null) this.put(null);
  }
  private put(said: Said | null): void {
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
    this.now = said;
    for (const l of this.listeners) l();
  }
}
export const refusals = new Refusals();
