// The slight tooltip (ui-v2 D20, sections 8 and 9; the owner, 2026-12-04,
// BRIEF 5.4: "Then you can hover over and it gives a slight tooltip"): a title
// and one line, and a small line of how a number is made. One
// is open at a time. It opens 250 ms after the mouse moves onto its anchor, at
// once on keyboard focus, and on a 400 ms long-press with a finger or a pen,
// which pins it until the next tap anywhere; so a player who cannot hover can
// still read every word a glyph stands for. A page that changes under a mouse
// that has not moved opens none. A press closes what is open and what waits,
// until the mouse moves again, and none opens while a replay plays (`quiet`).
// `TipLayer` draws the open one beside its anchor.

import type { CSSProperties, FocusEvent, MouseEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { looked, tipLook } from "../app/looks.ts";

/**
 * A tooltip's words: a title, one line, a small line of arithmetic, and the key that presses its part (a keycap after
 * the line, drawn only while the keyboard was the last input, shared/app/input.ts).
 */
export type TipWords = { readonly title: string; readonly line: string; readonly math?: string | null; readonly key?: string | undefined; readonly extra?: TipExtra | undefined };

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

/** `from`: the element the mouse was over when a hover opened it (the anchor itself, or a figure whose tooltip stands by its plate). */
type Open = { readonly id: number; readonly words: TipWords; readonly el: HTMLElement; readonly pinned: boolean; readonly from?: HTMLElement };

/** An anchor under the mouse: the element that took the pointer, its words now, and the element its tooltip stands by. */
export type Hover = { readonly id: number; readonly el: HTMLElement; readonly words: () => TipWords; readonly anchor: () => HTMLElement; readonly reduced: boolean };

/** A pointer event as the tooltips read it. */
type PointerAt = { readonly pointerType: string; readonly clientX: number; readonly clientY: number };

/** Hover opens after this, long-press after that (ui-v2 section 9). */
export const TIP_HOVER_MS = 250;
export const TIP_PRESS_MS = 400;

/** The one open tooltip, as a tiny store React reads. */
class Tips {
  private open: Open | null = null;
  private readonly listeners = new Set<() => void>();
  private nextId = 1;
  private unpin: (() => void) | null = null;
  /** A long-press opened a card's peek: until it ends, no tooltip opens by that press. */
  private pressTaken = false;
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
  /** A replay plays: nothing opens, and what was open closed as it began. */
  private hushed = false;
  constructor() {
    if (typeof window === "undefined") return;
    // Capture, on the window: the mouse's boundary events for a move (the anchors' enters) come before its move.
    window.addEventListener("pointermove", (e) => this.moved(e), { capture: true, passive: true });
    window.addEventListener("pointerdown", (e) => this.pressed(e), { capture: true, passive: true });
  }
  readonly subscribe = (l: () => void): (() => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  readonly get = (): Open | null => this.open;
  id(): number {
    return this.nextId++;
  }
  show(id: number, words: TipWords, el: HTMLElement, pinned: boolean, from?: HTMLElement): void {
    if ((pinned && this.pressTaken) || this.hushed) return;
    this.clearPin();
    if (this.open?.id !== id) looked(tipLook(words.title));
    this.open = { id, words, el, pinned, ...(from === undefined ? {} : { from }) };
    if (pinned && typeof document !== "undefined") {
      // The next tap anywhere closes a pinned tip; the tap that opened it has already ended.
      const close = () => this.hide(id);
      document.addEventListener("pointerdown", close, { capture: true, once: true });
      this.unpin = () => document.removeEventListener("pointerdown", close, { capture: true });
    }
    this.emit();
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
  moved(e: PointerAt): void {
    if (e.pointerType !== "mouse") return;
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
   * The press under way opened a card's peek, so its own tooltip, timed by the same press, stays shut until the press
   * ends. Regression (peek look, defect 10): a long-press on a Fence ware opened the peek and then BUY's tooltip beside it.
   */
  takePress(): void {
    if (this.pressTaken || typeof window === "undefined") return;
    this.pressTaken = true;
    const end = () => {
      this.pressTaken = false;
      window.removeEventListener("pointerup", end, { capture: true });
      window.removeEventListener("pointercancel", end, { capture: true });
    };
    window.addEventListener("pointerup", end, { capture: true });
    window.addEventListener("pointercancel", end, { capture: true });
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
  readonly "aria-describedby"?: string;
  readonly onPointerEnter: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerLeave: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerMove: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerDown: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerUp: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerCancel: (e: PointerEvent<HTMLElement>) => void;
  readonly onFocus: (e: FocusEvent<HTMLElement>) => void;
  readonly onBlur: (e: FocusEvent<HTMLElement>) => void;
  /** A long-press that opened the tooltip is not also a tap: the click its release makes goes nowhere. */
  readonly onClickCapture: (e: MouseEvent<HTMLElement>) => void;
};

/**
 * The handlers for one tooltip's anchor. `reduced` opens a hover at once (ui-v2 section 9: reduced motion shows
 * tooltips at once). `focusable` false leaves the element out of Tab's way (a part inside a button that already is).
 * `focusOpens` false opens none on focus: a control the page itself focuses as it is drawn.
 * `anchor` stands the tooltip by another element: an enemy's figure tips by its plate, as the plate does.
 */
export function useTip(words: TipWords, opts: { readonly reduced?: boolean; readonly focusable?: boolean; readonly focusOpens?: boolean; readonly anchor?: () => HTMLElement | null } = {}): TipProps {
  checkWords(words);
  const id = useRef(0);
  if (id.current === 0) id.current = tips.id();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pressed = useRef(false);
  const wordsRef = useRef(words);
  wordsRef.current = words;
  const open = useSyncExternalStore(tips.subscribe, tips.get, tips.get);
  // An open tooltip says what its anchor says now: a staged card moves the heart tag, a cue flips an intent.
  useLayoutEffect(() => {
    const o = tips.get();
    if (o?.id === id.current && (o.words.title !== words.title || o.words.line !== words.line || o.words.math !== words.math || o.words.extra?.key !== words.extra?.key)) tips.show(o.id, words, o.el, o.pinned, o.from);
  });
  // Its anchor leaves the page: so does its tooltip (ask beast T7-tip-orphan).
  useEffect(() => () => tips.gone(id.current), []);
  const stop = () => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  };
  return {
    tabIndex: opts.focusable === false ? -1 : 0,
    "data-tip": words.title,
    "data-tip-line": words.line,
    ...(open?.id === id.current ? { "aria-describedby": TIP_ID } : {}),
    onPointerEnter: (e) => {
      if (e.pointerType !== "mouse") return;
      stop();
      const el = e.currentTarget;
      tips.hover({ id: id.current, el, words: () => wordsRef.current, anchor: () => opts.anchor?.() ?? el, reduced: opts.reduced === true });
    },
    onPointerLeave: (e) => {
      if (e.pointerType !== "mouse") return;
      stop();
      tips.unhover(id.current);
    },
    onPointerMove: (e) => {
      // The innermost anchor under the mouse only: an anchor inside another hears the move first.
      if (e.pointerType !== "mouse" || (e.target as Element).closest("[data-tip]") !== e.currentTarget) return;
      const el = e.currentTarget;
      tips.movedOn({ id: id.current, el, words: () => wordsRef.current, anchor: () => opts.anchor?.() ?? el, reduced: opts.reduced === true });
    },
    onPointerDown: (e) => {
      if (e.pointerType === "mouse") return;
      stop();
      pressed.current = false;
      const el = opts.anchor?.() ?? e.currentTarget;
      timer.current = setTimeout(() => {
        pressed.current = true;
        tips.show(id.current, wordsRef.current, el, true);
      }, TIP_PRESS_MS);
    },
    onPointerUp: () => stop(),
    onPointerCancel: () => stop(),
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

const TIP_ID = "yard-tip";

/** The gap between a tooltip and its anchor, and its widest. */
const GAP = 8;
const WIDTH = 300;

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
  const style: CSSProperties = { position: "absolute", left: placed ? at.x : 0, top: placed ? at.y : 0, visibility: placed ? "visible" : "hidden", maxWidth: WIDTH, padding: "7px 10px", zIndex: "var(--z-tip)", pointerEvents: "none", border: "var(--stroke) solid var(--line)", borderRadius: "var(--radius)", boxShadow: "var(--shadow-hard)", textAlign: "left", textTransform: "none" };
  return (
    <div ref={ref} id={TIP_ID} role="tooltip" className="tip" data-tip-open={open.words.title} data-pinned={open.pinned ? "true" : undefined} style={style}>
      <div className="display" style={{ fontSize: "var(--fs-lg)", letterSpacing: "var(--track-display)", lineHeight: 1.05, textTransform: "uppercase" }}>
        {open.words.title}
      </div>
      <div style={{ fontSize: "var(--fs-sm)", lineHeight: "var(--lh-body)" }}>
        {open.words.line}
        {open.words.key !== undefined && (
          <span className="keycap" data-tip-key={open.words.key} style={{ marginLeft: 6, verticalAlign: "middle" }}>
            {open.words.key}
          </span>
        )}
      </div>
      {open.words.math != null && <div style={{ fontSize: "var(--fs-xs)", lineHeight: "var(--lh-body)", fontStyle: "italic", marginTop: 2 }}>{open.words.math}</div>}
      {open.words.extra !== undefined && <div style={{ marginTop: 4 }}>{open.words.extra.node}</div>}
    </div>
  );
}
