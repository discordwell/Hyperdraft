// The slight tooltip (ui-v2 D20, sections 8 and 9; the owner, 2026-12-04,
// BRIEF 5.4: "Then you can hover over and it gives a slight tooltip"): a title
// and one line, and a small line of how a number is made. One
// is open at a time. It opens 250 ms after the mouse moves onto its anchor, at
// once on keyboard focus, and by a finger or a pen as the YARD kit's touch rules
// say (DESIGN 1.1, rules 1 and 2): an anchor that only explains (a status chip, a
// keyword, a count) opens on a tap; one that acts when tapped (a button, a card,
// a map stop) opens on a 400 ms hold, and its tap acts. The innermost anchor
// under the finger takes the press, and a finger that moves past a slop holds
// nothing. What a finger opens is pinned: it can be touched, has a close mark and
// the words' way on (`more`), and the next tap anywhere else closes it and
// presses nothing. A page that changes under a mouse that has not moved opens
// none. A mouse's press closes what is open and what waits, until the mouse moves
// again, and no hover opens while a replay plays (`quiet`); a hold still does.
// `TipLayer` draws the open one beside its anchor.

import type { CSSProperties, FocusEvent, MouseEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { PopoutTerms, Words } from "./Words.tsx";
import { looked, tipLook } from "../app/looks.ts";
import { swallowReleaseClick } from "./click.ts";

/**
 * A tooltip's words: a title, one line, a small line of arithmetic, and the key that presses its part (a keycap after
 * the line, drawn only while the keyboard was the last input, shared/app/input.ts). `more`: a way on from the words (a
 * keyword's page), drawn as a control in the popout a finger opened (`[data-tip-more]`).
 */
export type TipWords = { readonly title: string; readonly line: string; readonly math?: string | null; readonly key?: string | undefined; readonly extra?: TipExtra | undefined; readonly more?: TipMore | undefined };

/** A popout's way on: its words on the control, and what pressing it does (the popout closes first). */
export type TipMore = { readonly label: string; readonly go: () => void };

/** Drawn under a tooltip's words (a pattern as glyphs). `key` says when it changed, so an open tooltip redraws it. */
export type TipExtra = { readonly key: string; readonly node: ReactNode };

/**
 * A tooltip speaks to a player: it names no rule ("(rule 28)") and no key in its words; a key is its `key`, a keycap a
 * touch player never sees (screen look 2, defect 11). Checked on every tooltip as it is drawn, in development and tests.
 */
function checkWords(w: TipWords): void {
  if (!import.meta.env.DEV) return;
  const text = `${w.title} ${w.line} ${w.math ?? ""}`;
  if (/\brules? \d/i.test(text)) throw new Error(`a tooltip names a rule: "${text}"`);
  if (/\bkeys? [A-Z0-9]\b/.test(text)) throw new Error(`a tooltip names a key in its words: "${text}"`);
}

/** The open tooltip's element's id (the anchor's `aria-describedby`). */
const TIP_ID = "yard-tip";

/** `from`: the element the mouse was over when a hover opened it (the anchor itself, or a figure whose tooltip stands by its plate). */
type Open = { readonly id: number; readonly words: TipWords; readonly el: HTMLElement; readonly pinned: boolean; readonly from?: HTMLElement };

/** An anchor under the mouse: the element that took the pointer, its words now, and the element its tooltip stands by. */
export type Hover = { readonly id: number; readonly el: HTMLElement; readonly words: () => TipWords; readonly anchor: () => HTMLElement; readonly reduced: boolean };

/** A pointer event as the tooltips read it. */
type PointerAt = { readonly pointerType: string; readonly clientX: number; readonly clientY: number };

/**
 * A finger's pointer event as the tooltips read it: which finger, where, and when it happened (the event's own
 * `timeStamp`, on `performance.now()`'s clock; absent where the caller has none, read as when it is handled).
 */
export type TouchAt = { readonly pointerId: number; readonly clientX: number; readonly clientY: number; readonly timeStamp?: number };

/** Now, on the clock pointer events' `timeStamp` is on. */
const eventNow = (): number => (typeof performance === "undefined" ? Date.now() : performance.now());

/** Hover opens after this, long-press after that (ui-v2 section 9). */
export const TIP_HOVER_MS = 250;
export const TIP_PRESS_MS = 400;

/** How far a finger may move, in the window's px, and still be a tap or a hold (touch rule 2: a moved press is no hold). */
export const TIP_SLOP = 10;

/**
 * A finger's (or a pen's) press on an anchor: what opens, beside what, and how. `acts`: the anchor acts when tapped (a
 * button, a link, a control), so its words open on a hold alone (touch rule 2); else a tap opens them too (rule 1).
 * `took`: the anchor's release click is taken, so a press that opened words is not also a press on what it lies on.
 * `untook`: that click is not coming (the press became a drag), so the anchor takes no later click for it.
 */
export type Press = { readonly id: number; readonly el: HTMLElement; readonly from: HTMLElement; readonly words: () => TipWords; readonly acts: boolean; readonly took: () => void; readonly untook?: () => void };

/** What anchors act when tapped (touch rule 2), unless the anchor says (`useTip`'s `acts`, `data-tip-acts`). */
export const ACTING = "button, a[href], [data-control], [role=button], [data-action-key], input, select, textarea, summary";

/**
 * Whether an anchor acts when tapped: `acts` when the anchor says, else whether it is a control and not a disabled one
 * (a disabled control does nothing on a tap, so a tap reads why: touch rule 4).
 */
export function actsOf(el: Element, acts?: boolean): boolean {
  const said = acts ?? (el.getAttribute(TIP_ACTS) === null ? undefined : el.getAttribute(TIP_ACTS) === "true");
  if (said !== undefined) return said;
  if (!el.matches(ACTING)) return false;
  return !((el as HTMLButtonElement).disabled === true || el.getAttribute("aria-disabled") === "true");
}

/** The attribute an anchor carries where it says whether it acts (`useTip`'s `acts`); none where it leaves it to its kind. */
const TIP_ACTS = "data-tip-acts";

/** Where the tooltips listen: the window and the document (the page's, or a test's). */
export type TipsOn = { readonly win: EventTarget | null; readonly doc: EventTarget | null };

/** The node an event was aimed at, where it is an element. */
const elementOf = (t: EventTarget | null): Element | null => (t !== null && typeof (t as Partial<Element>).closest === "function" ? (t as Element) : null);

/** The one open tooltip, as a tiny store React reads. */
export class Tips {
  private open: Open | null = null;
  private readonly listeners = new Set<() => void>();
  private nextId = 1;
  private unpin: (() => void) | null = null;
  /** The last press whose words opened, and how its anchor stops waiting for its click (`lifted`). */
  private taken: { readonly pointerId: number; readonly untook: () => void } | null = null;
  /** A long-press opened a card's peek: until it ends, no tooltip opens by that press. */
  private pressTaken = false;
  /**
   * The finger's press under way, claimed by the innermost anchor under it (`touchDown`): its hold's timer, and where it
   * came down. `ev` is the press's event, which every anchor the press bubbles through hands in.
   */
  private pressing: { readonly press: Press; readonly ev: object; readonly pointerId: number; readonly x: number; readonly y: number; readonly at: number; readonly timer: ReturnType<typeof setTimeout> } | null = null;
  /** Whether a tap of the press under way may open words (`holdOnly`: a tap during a replay the player did not start skips it). */
  private tapsOpen = true;
  private readonly on: TipsOn;
  /**
   * The anchors the mouse is over, outermost first: an anchor inside another (a card's rarity corner inside the card, a
   * status chip inside its plate) is entered after it and left before it. One hover waits to open at a time.
   */
  private hovered: Hover[] = [];
  private hoverTimer: ReturnType<typeof setTimeout> | null = null;
  /** The hovered anchor whose wait starts on the mouse's next move (`moved`), or null. */
  private waiting: number | null = null;
  /** Where the mouse last was, in client px: a move to the same spot is the page's, not the player's. */
  private last: { readonly x: number; readonly y: number } | null = null;
  /** A replay plays: no hover or focus opens, and what was open closed as it began. */
  private hushed = false;
  constructor(on: TipsOn = { win: typeof window === "undefined" ? null : window, doc: typeof document === "undefined" ? null : document }) {
    this.on = on;
    const win = on.win;
    if (win === null) return;
    // Capture, on the window: the mouse's boundary events for a move (the anchors' enters) come before its move. A
    // finger's move, release and loss are heard here first too, whatever under it stops them.
    win.addEventListener("pointermove", (e) => this.moved(e as globalThis.PointerEvent), { capture: true, passive: true });
    win.addEventListener("pointerdown", (e) => this.pressed(e as globalThis.PointerEvent), { capture: true, passive: true });
    win.addEventListener("pointerup", (e) => this.touchUp(e as globalThis.PointerEvent), { capture: true, passive: true });
    win.addEventListener("pointercancel", (e) => this.touchCancel(e as globalThis.PointerEvent), { capture: true, passive: true });
  }
  readonly subscribe = (l: () => void): (() => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  readonly get = (): Open | null => this.open;
  id(): number {
    return this.nextId++;
  }
  /**
   * Opens `words` beside `el`. `pinned`: a finger opened it, so it stays until the next tap anywhere but on it, and a
   * replay playing does not stop it (a hold reads a chip during the foe's turn).
   */
  show(id: number, words: TipWords, el: HTMLElement, pinned: boolean, from?: HTMLElement): void {
    if ((pinned && this.pressTaken) || (this.hushed && !pinned)) return;
    this.clearPin();
    if (this.open?.id !== id) looked(tipLook(words.title));
    this.open = { id, words, el, pinned, ...(from === undefined ? {} : { from }) };
    const doc = this.on.doc;
    if (pinned && doc !== null) {
      // The next tap anywhere closes a pinned tip (the tap that opened it has already ended), and presses nothing.
      const close = (e: Event) => this.tapWhilePinned(id, e);
      doc.addEventListener("pointerdown", close, { capture: true });
      this.unpin = () => doc.removeEventListener("pointerdown", close, { capture: true });
    }
    this.emit();
  }
  /**
   * A press while a finger's tooltip is pinned. On the popout itself it is the popout's (its close mark, its way on, a
   * scroll). Anywhere else it closes the popout, and it is swallowed: it presses nothing under it, not even its click
   * (touch rule 1). Regression (DESIGN 1.1; Tip.tsx before the YARD kit): the tap that closed a pinned tooltip went
   * through, so closing a status chip's words pressed END TURN beneath them. Only a tap on another anchor that only
   * explains goes on, and opens that one's words: reading the statuses of a row is a tap each.
   */
  private tapWhilePinned(id: number, e: Event): void {
    const t = elementOf(e.target);
    if (t?.closest(`#${TIP_ID}`) != null) return;
    const open = this.open;
    this.hide(id);
    const anchor = t?.closest("[data-tip]") ?? null;
    if (anchor !== null && anchor !== open?.from && anchor !== open?.el && !actsOf(anchor)) return;
    e.preventDefault();
    e.stopPropagation();
    if (this.on.win !== null) swallowReleaseClick(this.on.win);
  }
  /**
   * A finger came down on an anchor (`ev`, the press's event). The press bubbles from the innermost anchor out, so the
   * first anchor to claim it is the innermost, and every later claim of the same press is refused. Regression (DESIGN
   * 1.1 rule 2; Tip.tsx before the YARD kit): each anchor on the press's path started its own 400 ms timer, and the
   * outermost fired last and won, so a hold on a status chip inside its plate, or a keyword inside a card, opened the
   * plate's or the card's words.
   */
  touchDown(p: Press, e: TouchAt, ev: object = e): void {
    if (this.pressing?.ev === ev) return;
    this.dropPress();
    // The hold is timed from the press itself, not from when a busy page got round to it (`touchUp` decides by it too).
    // Regression (delve-phone's second player, 2026-12-20): timed from the handler, a finger held 400 ms on a page busy
    // as it landed lifted before the timer ran, read as a tap, and the control under it acted.
    const at = e.timeStamp ?? eventNow();
    const timer = setTimeout(() => {
      if (this.pressing?.timer !== timer) return;
      this.pressing = null;
      // The page took the anchor away while the finger held it: it opens none.
      if (!p.from.isConnected) return;
      this.take(p, e.pointerId);
      this.show(p.id, p.words(), p.el, true, p.from);
    }, Math.max(0, TIP_PRESS_MS - (eventNow() - at)));
    this.pressing = { press: p, ev, pointerId: e.pointerId, x: e.clientX, y: e.clientY, at, timer };
  }
  /** A finger moved: past the slop, the press under way is no hold and no tap (touch rule 2). */
  touchMove(e: TouchAt): void {
    const p = this.pressing;
    if (p !== null && p.pointerId === e.pointerId && Math.hypot(e.clientX - p.x, e.clientY - p.y) > TIP_SLOP) this.dropPress();
  }
  /**
   * A finger lifted: before the hold, on an anchor that only explains, a tap opens its words (touch rule 1); at or past
   * the hold's time from the press, its words open, whether or not its timer has run (a page busy through the hold).
   */
  touchUp(e: TouchAt): void {
    const p = this.pressing;
    if (p === null || p.pointerId !== e.pointerId) return;
    this.dropPress();
    const held = (e.timeStamp ?? eventNow()) - p.at >= TIP_PRESS_MS;
    if ((p.press.acts || !this.tapsOpen) && !held) return;
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > TIP_SLOP || !p.press.from.isConnected) return;
    this.take(p.press, e.pointerId);
    this.show(p.press.id, p.press.words(), p.press.el, true, p.press.from);
  }
  /** The press of `pointerId` opened `p`'s words: its anchor takes the release click, until that press is a drag. */
  private take(p: Press, pointerId: number): void {
    p.took();
    this.taken = p.untook === undefined ? null : { pointerId, untook: p.untook };
  }
  /** The browser took the finger (a scroll, a gesture of its own): the press is over. */
  touchCancel(e: TouchAt): void {
    if (this.pressing?.pointerId === e.pointerId) this.dropPress();
  }
  /**
   * For the press under way, a tap opens no words; only a hold does. A tap during a replay the player did not start
   * skips it (App.tsx), and a hold reads what is under the finger without skipping it.
   */
  holdOnly(): void {
    this.tapsOpen = false;
  }
  /**
   * The press of `pointerId` lifted a card (ui/drag.ts): it is a drag now, no hold and no tap, and what is open closes.
   * Regression (DESIGN 1.1 rule 2; the YARD kit's shell-touch verify r1, 2026-12-19): a card lifted past the drag's 6
   * design px, inside the tooltips' 10 px slop, and held there opened its words over the lifted card; after it sprang
   * back they stayed pinned, and the next tap on END TURN only closed them.
   */
  lifted(pointerId: number): void {
    if (this.pressing?.pointerId === pointerId) this.dropPress();
    // Its release click goes to no anchor now (ui/drag.ts swallows a lifted press's click). Regression (shell-touch
    // verify, 2026-12-19): a hold that opened a card's words and then dragged it left the card taking the next click, so
    // on a device with a finger and a mouse the card's next mouse click or Enter was lost.
    if (this.taken?.pointerId === pointerId) this.taken.untook();
    this.taken = null;
    this.clear();
  }
  /** Whether a press is under way that may still open words. For tests. */
  get holding(): boolean {
    return this.pressing !== null;
  }
  private dropPress(): void {
    if (this.pressing !== null) clearTimeout(this.pressing.timer);
    this.pressing = null;
  }
  hide(id: number): void {
    if (this.open?.id !== id) return;
    this.clearPin();
    this.open = null;
    this.emit();
  }
  /**
   * The mouse came over an anchor: once the mouse moves, its tooltip opens after the hover's wait (at once when
   * `reduced`).
   * The browser sends an enter when the page changes under a mouse that has not moved, and that opens nothing.
   * Regression (ask T7-tip-on-open, the second game's slice, 2026-12-10): choosing a fight on the run page opened "BLOCK
   * 5" and its five sentences over Act Two's opening, the plate under the click's spot, at 7 of 14 fight starts at 1024.
   */
  hover(h: Hover): void {
    this.hovered = [...this.hovered.filter((x) => x.id !== h.id && x.el.isConnected), h];
    this.disarm();
    this.waiting = h.id;
  }
  /**
   * The mouse moves over an anchor it was never heard to enter: the page changed under it while it stood still, and the
   * enter was lost with the element the page took away (React answers the browser's enter only through a leave from the
   * element before, which a removed element never sends). It is entered now, as `hover` does, and its wait starts on the
   * mouse's next move. Regression (the map's fixture, gfx:input tip-open at 1024 by 768): a fight opened under a still
   * pointer, and the Energy tooltip never opened however the mouse moved on it.
   */
  movedOn(h: Hover): void {
    if (this.waiting === h.id || this.hoverTimer !== null || this.open?.id === h.id) return;
    if (this.hovered.some((x) => x.id === h.id && x.el === h.el && x.el.isConnected)) return;
    this.hover(h);
  }
  /**
   * The mouse moved (a `pointermove` of a mouse, at client `x`, `y`): the anchor waiting on it, the innermost the mouse
   * came over, starts its wait. A move that does not change where the mouse is starts nothing.
   */
  moved(e: PointerAt & Partial<TouchAt>): void {
    if (e.pointerType !== "mouse") {
      if (e.pointerId !== undefined) this.touchMove({ pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY });
      return;
    }
    if (this.last !== null && this.last.x === e.clientX && this.last.y === e.clientY) return;
    this.last = { x: e.clientX, y: e.clientY };
    this.dropOrphan();
    const h = this.waiting === null ? undefined : this.hovered.find((x) => x.id === this.waiting && x.el.isConnected);
    this.waiting = null;
    if (h !== undefined) this.arm(h);
  }
  /**
   * A press: a mouse's closes what is open and what waits to open, until the mouse moves again. Regression (ask
   * T7-tip-press, the second game's slice, 2026-12-11): Work's tooltip stayed open through the whole replay of a Work
   * pressed with a still mouse, over the foes' statuses and the forecast, after 56 of 66 Works at 1024 by 768.
   */
  pressed(e: PointerAt): void {
    // Every press starts with its tap free to open words (`holdOnly` takes that from it).
    this.tapsOpen = true;
    if (e.pointerType !== "mouse") return;
    this.last = { x: e.clientX, y: e.clientY };
    this.disarm();
    if (this.open !== null && !this.open.pinned) this.clear();
    this.waiting = this.innermost()?.id ?? null;
  }
  /**
   * While a replay plays (`on`), nothing opens and what is open closes; after it, the anchor under the mouse opens on the
   * mouse's next move, as after a press. Regression (ask T7-tip-press): a tooltip opened by a still hover during a Work's
   * replay, and the run log read it as a look before the next action.
   */
  quiet(on: boolean): void {
    if (on === this.hushed) return;
    this.hushed = on;
    this.disarm();
    if (on) this.clear();
    this.waiting = on || this.open !== null ? null : (this.innermost()?.id ?? null);
  }
  /** The innermost anchor the mouse is over, still on the page. */
  private innermost(): Hover | undefined {
    return this.hovered.filter((x) => x.el.isConnected).at(-1);
  }
  /**
   * The mouse left an anchor: its tooltip closes, and where the mouse is still over an outer anchor and nothing is
   * open, the outer's opens again as a hover does, on the mouse's move. Regression (ask T7-tip-nested, the second game's
   * slice, 2026-12-09): a card's tooltip was lost once its rarity corner had been hovered, since the card gets no new
   * pointerenter while the pointer stays inside it. A pointer leaving both leaves the outer next, which stops it.
   */
  unhover(id: number): void {
    this.hovered = this.hovered.filter((x) => x.id !== id && x.el.isConnected);
    this.disarm();
    if (this.open?.pinned !== true) this.hide(id);
    const outer = this.hovered.at(-1);
    this.waiting = this.open === null && outer !== undefined ? outer.id : null;
  }
  private arm(h: Hover): void {
    this.disarm();
    if (this.hushed) return;
    if (h.reduced) this.show(h.id, h.words(), h.anchor(), false, h.el);
    else
      this.hoverTimer = setTimeout(() => {
        this.hoverTimer = null;
        // The page took the element away while its tooltip waited: it opens none.
        if (h.el.isConnected) this.show(h.id, h.words(), h.anchor(), false, h.el);
      }, TIP_HOVER_MS);
  }
  /**
   * The open tooltip's anchor, or the element the mouse was over when it opened, has left the page: the tooltip closes.
   * Read on each move of the mouse. Regression (ask beast T7-tip-orphan, 2026-12-12): a hand card's control changed from
   * a play to an aim as the hand was dealt, under a still pointer; the element that had taken the pointer was gone, no
   * leave came for it, and "PLAY SURPRISE!" stayed open over the stage through two moves of the mouse.
   */
  private dropOrphan(): void {
    const o = this.open;
    if (o !== null && (!o.el.isConnected || (o.from !== undefined && !o.from.isConnected))) this.clear();
  }
  /**
   * An anchor has left the page for good (its component unmounted): it is under the mouse no longer, waits no longer,
   * and its tooltip closes, pinned or not.
   */
  gone(id: number): void {
    this.hovered = this.hovered.filter((x) => x.id !== id);
    if (this.waiting === id) this.waiting = null;
    if (this.open?.id === id) this.clear();
  }
  private disarm(): void {
    if (this.hoverTimer !== null) clearTimeout(this.hoverTimer);
    this.hoverTimer = null;
  }
  /** Closes whatever is open, as a screen change or a press does. */
  clear(): void {
    if (this.open === null) return;
    this.clearPin();
    this.open = null;
    this.emit();
  }
  /**
   * The press under way opened a card's peek. By default the tooltip timed by the same press stays shut until the press
   * ends: a control whose words only name the action (BUY) says nothing the peek does not. Regression (peek look, defect
   * 10): a long-press on a Fence ware opened the peek and then BUY's tooltip beside it.
   *
   * `keep`: the press's tooltip is the card's own words, which a finger reaches by no other way, so it opens (or stays
   * open) beside the peek, pinned, and is laid out again clear of the peek's face where that carries `data-tip-clear`
   * (call it after the peek is drawn). One hold shows both. Regression (DESIGN 1.1; the YARD kit's map of the shell's
   * input, 2026-12-19): delve's hand card and beast's raised face took every hold for the peek, and a touch player never
   * read the card's own sentence.
   */
  takePress(opts: { readonly keep?: boolean } = {}): void {
    if (opts.keep === true) {
      // Laid out again: the peek drawn since it opened is a part it keeps clear of now.
      if (this.open !== null) {
        this.open = { ...this.open };
        this.emit();
      }
      return;
    }
    const win = this.on.win;
    if (this.pressTaken || win === null) return;
    this.pressTaken = true;
    const end = () => {
      this.pressTaken = false;
      win.removeEventListener("pointerup", end, { capture: true });
      win.removeEventListener("pointercancel", end, { capture: true });
    };
    win.addEventListener("pointerup", end, { capture: true });
    win.addEventListener("pointercancel", end, { capture: true });
  }
  private clearPin(): void {
    this.unpin?.();
    this.unpin = null;
  }
  private emit(): void {
    for (const l of this.listeners) l();
  }
}

export const tips = new Tips();

/** The element being given focus back by a closing layer (`focusQuietly`), whose focus opens no tooltip. */
let quietFocus: Element | null = null;

/**
 * Gives `el` focus back without opening its tooltip: a closing drawer or panel hands the focus to the control that
 * opened it, and a tooltip opened by that focus would stand over the page the player went back to (ask G2-tip-escape:
 * after Escape closed the settings, the Settings button's tooltip stayed over the third foe's intent).
 */
export function focusQuietly(el: HTMLElement | null): void {
  if (el === null || typeof el.focus !== "function") return;
  quietFocus = el;
  try {
    el.focus();
  } finally {
    quietFocus = null;
  }
}

/** What an element spreads to carry a tooltip: focusable, its words for tests, and the handlers that open it. */
export type TipProps = {
  readonly tabIndex: number;
  readonly "data-tip": string;
  /** Its line, for the walker and the tests: what the tooltip says under its title. */
  readonly "data-tip-line": string;
  /** Whether it acts when tapped, where the anchor says (`useTip`'s `acts`); absent, its kind says (`actsOf`). */
  readonly "data-tip-acts"?: "true" | "false";
  readonly "aria-describedby"?: string;
  readonly onPointerEnter: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerLeave: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerMove: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerDown: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerUp: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerCancel: (e: PointerEvent<HTMLElement>) => void;
  readonly onFocus: (e: FocusEvent<HTMLElement>) => void;
  readonly onBlur: (e: FocusEvent<HTMLElement>) => void;
  /** A press that opened the tooltip (a hold, or a tap on words alone) is not also a tap: its click goes nowhere. */
  readonly onClickCapture: (e: MouseEvent<HTMLElement>) => void;
};

/**
 * One anchor with two tooltips, by the pointer that opens it: the mouse's and the keys' (`mouse`, whose attributes the
 * anchor carries, so the page at rest says what it said) and a finger's (`touch`). A disabled control's reason reaches a
 * finger this way, beside the words a mouse reads (Button.tsx `ActionButton`).
 */
export function byPointer(mouse: TipProps, touch: TipProps): TipProps {
  const pick =
    (m: (e: PointerEvent<HTMLElement>) => void, t: (e: PointerEvent<HTMLElement>) => void) =>
    (e: PointerEvent<HTMLElement>): void =>
      e.pointerType === "mouse" ? m(e) : t(e);
  const described = mouse["aria-describedby"] ?? touch["aria-describedby"];
  return {
    ...mouse,
    ...(described === undefined ? {} : { "aria-describedby": described }),
    onPointerEnter: pick(mouse.onPointerEnter, touch.onPointerEnter),
    onPointerLeave: pick(mouse.onPointerLeave, touch.onPointerLeave),
    onPointerMove: pick(mouse.onPointerMove, touch.onPointerMove),
    onPointerDown: pick(mouse.onPointerDown, touch.onPointerDown),
    onPointerUp: pick(mouse.onPointerUp, touch.onPointerUp),
    onPointerCancel: pick(mouse.onPointerCancel, touch.onPointerCancel),
    onClickCapture: (e) => {
      touch.onClickCapture(e);
      mouse.onClickCapture(e);
    },
  };
}

/** How an anchor's tooltip opens (`useTip`). */
export type TipOpts = {
  readonly reduced?: boolean;
  readonly focusable?: boolean;
  readonly focusOpens?: boolean;
  readonly anchor?: () => HTMLElement | null;
  /**
   * Whether the anchor acts when tapped (touch rule 2): its words open on a hold, and its tap is its own. False: it only
   * explains, and a tap opens its words (rule 1). Absent: true for a control that is not disabled (a button, a link,
   * `[data-control]`, `[role=button]`), else false (`actsOf`).
   */
  readonly acts?: boolean;
};

/**
 * The handlers for one tooltip's anchor. `reduced` opens a hover at once (ui-v2 section 9: reduced motion shows
 * tooltips at once). `focusable` false leaves the element out of Tab's way (a part inside a button that already is).
 * `focusOpens` false opens none on focus: a control the page itself focuses as it is drawn.
 * `anchor` stands the tooltip by another element: an enemy's figure tips by its plate, as the plate does.
 * `acts`: how a finger opens it (`TipOpts.acts`).
 */
export function useTip(words: TipWords, opts: TipOpts = {}): TipProps {
  checkWords(words);
  const id = useRef(0);
  if (id.current === 0) id.current = tips.id();
  const pressed = useRef(false);
  const wordsRef = useRef(words);
  wordsRef.current = words;
  const open = useSyncExternalStore(tips.subscribe, tips.get, tips.get);
  // An open tooltip says what its anchor says now: a staged card moves the heart tag, a cue flips an intent.
  useLayoutEffect(() => {
    const o = tips.get();
    if (o?.id === id.current && (o.words.title !== words.title || o.words.line !== words.line || o.words.math !== words.math || o.words.extra?.key !== words.extra?.key || o.words.more?.label !== words.more?.label)) tips.show(o.id, words, o.el, o.pinned, o.from);
  });
  // Its anchor leaves the page: so does its tooltip (ask beast T7-tip-orphan).
  useEffect(() => () => tips.gone(id.current), []);
  const touch = (e: PointerEvent<HTMLElement>): TouchAt => ({ pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY, timeStamp: e.timeStamp });
  return {
    tabIndex: opts.focusable === false ? -1 : 0,
    "data-tip": words.title,
    "data-tip-line": words.line,
    ...(opts.acts === undefined ? {} : { "data-tip-acts": opts.acts ? "true" : "false" }),
    ...(open?.id === id.current ? { "aria-describedby": TIP_ID } : {}),
    onPointerEnter: (e) => {
      if (e.pointerType !== "mouse") return;
      const el = e.currentTarget;
      tips.hover({ id: id.current, el, words: () => wordsRef.current, anchor: () => opts.anchor?.() ?? el, reduced: opts.reduced === true });
    },
    onPointerLeave: (e) => {
      if (e.pointerType !== "mouse") return;
      tips.unhover(id.current);
    },
    onPointerMove: (e) => {
      if (e.pointerType !== "mouse") return tips.touchMove(touch(e));
      // The innermost anchor under the mouse only: an anchor inside another hears the move first.
      if ((e.target as Element).closest("[data-tip]") !== e.currentTarget) return;
      const el = e.currentTarget;
      tips.movedOn({ id: id.current, el, words: () => wordsRef.current, anchor: () => opts.anchor?.() ?? el, reduced: opts.reduced === true });
    },
    onPointerDown: (e) => {
      if (e.pointerType === "mouse") return;
      pressed.current = false;
      // The innermost anchor on the press's path claims it first; an outer one's claim is refused (Tips.touchDown).
      const from = e.currentTarget;
      const el = opts.anchor?.() ?? from;
      tips.touchDown({ id: id.current, el, from, words: () => wordsRef.current, acts: actsOf(from, opts.acts), took: () => void (pressed.current = true), untook: () => void (pressed.current = false) }, touch(e), e.nativeEvent);
    },
    onPointerUp: (e) => {
      if (e.pointerType !== "mouse") tips.touchUp(touch(e));
    },
    onPointerCancel: (e) => tips.touchCancel(touch(e)),
    onFocus: (e) => {
      // Focus from the keyboard opens it at once; a click's focus leaves it to the pointer, and focus given back by a
      // closing layer opens nothing (`focusQuietly`).
      if (quietFocus === e.currentTarget) return;
      if (opts.focusOpens !== false && e.currentTarget.matches(":focus-visible")) tips.show(id.current, wordsRef.current, e.currentTarget, false);
    },
    onBlur: () => {
      if (tips.get()?.pinned !== true) tips.hide(id.current);
    },
    onClickCapture: (e) => {
      if (!pressed.current) return;
      pressed.current = false;
      e.stopPropagation();
      e.preventDefault();
    },
  };
}

/** The term an anchor is (ui/Words.tsx `[data-term]`), whose own popout marks it no more. */
const termOf = (el: HTMLElement | undefined): string | undefined => (typeof el?.getAttribute === "function" ? (el.getAttribute("data-term") ?? undefined) : undefined);

/** The gap between a tooltip and its anchor, and its widest. */
const GAP = 8;
const WIDTH = 300;
/** The least side of a control in a finger's popout (DESIGN 1.1 sizes: 44 CSS px, a design px on the phone form). */
const TOUCH_MIN = 44;

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
const meets = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * Where a tooltip `tip` big stands for its anchor in a box `room` big: above it, centred, when there is room, else below;
 * held inside the box. Where that covers a part the game keeps clear (`clear`, `data-tip-clear`: the numbers a hovered
 * card's own forecast changes), it leans to the anchor's left or right, above or below, at the first place that covers
 * none (ask T7-tip-clear: the hand's end cards' tooltips stood over the pen's count and the draw pile they change).
 */
export function placeTip(anchor: Box, tip: { readonly w: number; readonly h: number }, room: { readonly w: number; readonly h: number }, clear: readonly Box[] = []): { readonly x: number; readonly y: number } {
  const inX = (x: number) => Math.max(GAP, Math.min(room.w - tip.w - GAP, x));
  const inY = (y: number) => Math.max(GAP, Math.min(room.h - tip.h - GAP, y));
  const above = anchor.y - GAP - tip.h;
  const below = anchor.y + anchor.h + GAP;
  const ys = above >= GAP ? [above, below] : [below, above];
  const xs = [anchor.x + anchor.w / 2 - tip.w / 2, anchor.x + anchor.w - tip.w, anchor.x, anchor.x - tip.w - GAP, anchor.x + anchor.w + GAP];
  const first = { x: inX(xs[0]!), y: inY(ys[0]!) };
  if (clear.length === 0) return first;
  for (const y of ys) for (const x of xs) {
    const at = { x: inX(x), y: inY(y) };
    if (!clear.some((c) => meets({ ...at, w: tip.w, h: tip.h }, c))) return at;
  }
  return first;
}

/**
 * Draws the open tooltip in its container's design pixels (the container is the screen's box, scaled as a whole):
 * above its anchor when there is room, else below, never past the box's edges.
 */
export function TipLayer() {
  const open = useSyncExternalStore(tips.subscribe, tips.get, tips.get);
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<{ readonly id: number; readonly x: number; readonly y: number } | null>(null);
  // A scroll that moves the anchor from under its tooltip closes it (peek look: one stayed put over Study's grid after
  // the grid scrolled). A scroll elsewhere (a log running on) leaves it.
  useEffect(() => {
    const scrolled = (e: Event) => {
      const el = tips.get()?.el;
      if (el !== undefined && (e.target === document || (e.target instanceof Node && e.target.contains(el)))) tips.clear();
    };
    window.addEventListener("scroll", scrolled, { capture: true, passive: true });
    return () => window.removeEventListener("scroll", scrolled, { capture: true });
  }, []);
  useLayoutEffect(() => {
    const tip = ref.current;
    const box = tip?.offsetParent as HTMLElement | null | undefined;
    if (open !== null && !open.el.isConnected) {
      // Its anchor is gone (an enemy fell, the screen changed): so is its tooltip.
      tips.clear();
      return;
    }
    if (open === null || tip === null || box === null || box === undefined) return;
    const b = box.getBoundingClientRect();
    const scale = box.offsetWidth === 0 ? 1 : b.width / box.offsetWidth;
    const a = open.el.getBoundingClientRect();
    const ax = (a.left - b.left) / scale;
    const ay = (a.top - b.top) / scale;
    const aw = a.width / scale;
    const ah = a.height / scale;
    const tw = tip.offsetWidth;
    const th = tip.offsetHeight;
    // The parts of the page a game keeps every tooltip clear of (`data-tip-clear`), in the box's px.
    const clear = [...box.querySelectorAll("[data-tip-clear]")].map((el) => {
      const r = el.getBoundingClientRect();
      return { x: (r.left - b.left) / scale, y: (r.top - b.top) / scale, w: r.width / scale, h: r.height / scale };
    });
    const { x, y } = placeTip({ x: ax, y: ay, w: aw, h: ah }, { w: tw, h: th }, { w: box.offsetWidth, h: box.offsetHeight }, clear);
    if (at?.id !== open.id || Math.abs(at.x - x) > 0.5 || Math.abs(at.y - y) > 0.5) setAt({ id: open.id, x, y });
  });
  if (open === null) return null;
  const placed = at !== null && at.id === open.id;
  // A finger's popout (pinned) is touchable: its close mark and its way on are controls, and long words scroll inside
  // it, which never stands past the box's edges (touch rule 1; on the phone form a design px is a CSS px, so its words
  // read at their own sizes).
  const touch = open.pinned;
  const style: CSSProperties = {
    position: "absolute",
    left: placed ? at.x : 0,
    top: placed ? at.y : 0,
    visibility: placed ? "visible" : "hidden",
    maxWidth: WIDTH,
    padding: "7px 10px",
    zIndex: "var(--z-tip)",
    pointerEvents: "none",
    border: "var(--stroke) solid var(--line)",
    borderRadius: "var(--radius)",
    boxShadow: "var(--shadow-hard)",
    textAlign: "left",
    textTransform: "none",
    ...(touch ? { pointerEvents: "auto", maxWidth: `min(${WIDTH}px, calc(100% - ${2 * GAP}px))`, maxHeight: `calc(100% - ${2 * GAP}px)`, overflowY: "auto", overscrollBehavior: "contain", touchAction: "pan-y" } : {}),
  };
  const title = (
    <div className="display" style={{ fontSize: "var(--fs-lg)", letterSpacing: "var(--track-display)", lineHeight: 1.05, textTransform: "uppercase", ...(touch ? { flex: 1, minWidth: 0, paddingTop: 6 } : {}) }}>
      {open.words.title}
    </div>
  );
  const more = touch ? open.words.more : undefined;
  return (
    <div ref={ref} id={TIP_ID} role="tooltip" className="tip" data-tip-open={open.words.title} data-pinned={open.pinned ? "true" : undefined} style={style}>
      {touch ? (
        <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
          {title}
          <button type="button" data-tip-close="" aria-label="Close" onClick={() => tips.hide(open.id)} style={{ flex: "none", minWidth: TOUCH_MIN, minHeight: TOUCH_MIN, padding: 0, margin: "-3px -6px 0 0" }}>
            ✕
          </button>
        </div>
      ) : (
        title
      )}
      <div style={{ fontSize: "var(--fs-sm)", lineHeight: "var(--lh-body)" }}>
        <Words text={open.words.line} not={termOf(open.from)} way="mark" />
        {open.words.key !== undefined && (
          <span className="keycap" data-tip-key={open.words.key} style={{ marginLeft: 6, verticalAlign: "middle" }}>
            {open.words.key}
          </span>
        )}
      </div>
      {open.words.math != null && <div style={{ fontSize: "var(--fs-xs)", lineHeight: "var(--lh-body)", fontStyle: "italic", marginTop: 2 }}>{open.words.math}</div>}
      {open.words.extra !== undefined && <div style={{ marginTop: 4 }}>{open.words.extra.node}</div>}
      {touch && <PopoutTerms from={open.from} title={open.words.title} line={open.words.line} onGo={() => tips.hide(open.id)} />}
      {more !== undefined && (
        <button
          type="button"
          data-tip-more=""
          onClick={() => {
            tips.hide(open.id);
            more.go();
          }}
          style={{ display: "block", width: "100%", minHeight: TOUCH_MIN, marginTop: 8 }}
        >
          {more.label}
        </button>
      )}
    </div>
  );
}
