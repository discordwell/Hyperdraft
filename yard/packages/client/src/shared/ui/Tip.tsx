// The slight tooltip (ui-v2 D20, sections 8 and 9; the owner, 2026-12-04,
// BRIEF 5.4: "Then you can hover over and it gives a slight tooltip"): a title
// and one line, and for an attack a small line of how its number is made. One
// is open at a time. It opens on pointing after 250 ms, at once on keyboard
// focus, and by a finger or a pen as the YARD kit's touch rules say (DESIGN 1.1,
// rules 1 and 2; ported from the shell's ui/Tip.tsx, whose mouse paths this fork
// keeps as they were): an anchor that only explains (a status chip, an intent, a
// count) opens on a tap; one that acts when tapped (a button, a card, a plate
// that aims) opens on a 400 ms hold, and its tap acts. The innermost anchor under
// the finger takes the press, and a finger that moves past a slop holds nothing.
// What a finger opens is pinned: it can be touched, has a close mark and the
// words' way on (`more`), and the next tap anywhere else closes it and presses
// nothing. So a player who cannot hover can still read every word a glyph
// stands for. `TipLayer` draws the open one beside its anchor.

import type { CSSProperties, FocusEvent, MouseEvent, PointerEvent, ReactNode } from "react";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { looked, tipLook } from "../app/looks.ts";
import { swallowReleaseClick } from "./click.ts";

/**
 * A tooltip's words: a title, one line, a small line of arithmetic, and the key that presses its part (a keycap after
 * the line, drawn only while the keyboard was the last input, shared/app/input.ts).
 */
export type TipWords = {
  readonly title: string;
  readonly line: string;
  readonly math?: string | null;
  readonly key?: string | undefined;
  readonly extra?: TipExtra | undefined;
  /**
   * How wide the tooltip may grow, for one that opens a thing large (the office's papers, BUILD-WORDS W4: Ida's paper to
   * its witness line, Sal's card, the handbill); 300 when absent.
   */
  readonly width?: number;
  /**
   * Opens below its anchor when there is room, for an anchor whose neighbour above is the choice beside it: HARD's tip
   * above it covered REGULAR at 1024, where a pointer resting from the title's NEW RUN opened it (the 4d look).
   */
  readonly below?: boolean;
  /** A way on from the words (a keyword's page), drawn as a control in the popout a finger opened (`[data-tip-more]`). */
  readonly more?: TipMore | undefined;
};

/** A popout's way on: its words on the control, and what pressing it does (the popout closes first). */
export type TipMore = { readonly label: string; readonly go: () => void };

/**
 * Drawn under a tooltip's words: an actor's pattern as glyphs (encounter/Pattern.tsx; the owner's late notes,
 * 2026-12-06, item 10: "only some enemies have the Wiki and the mouseover showing their attack patterns"). `key` says
 * when it changed, so an open tooltip redraws it.
 */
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

/** `from`: the element the press or the pointer was on when it opened (the anchor itself, or a figure that tips by its plate). */
type Open = { readonly id: number; readonly words: TipWords; readonly el: HTMLElement; readonly pinned: boolean; readonly from?: HTMLElement };

/** Hover opens after this, long-press after that (ui-v2 section 9). */
export const TIP_HOVER_MS = 250;
export const TIP_PRESS_MS = 400;

/** How far a finger may move, in the window's px, and still be a tap or a hold (touch rule 2: a moved press is no hold). */
export const TIP_SLOP = 10;

/** The open tooltip's element's id (the anchor's `aria-describedby`). */
const TIP_ID = "yard-tip";

/** A finger's pointer event as the tooltips read it: which finger, where, and when (the event's `timeStamp`). */
export type TouchAt = { readonly pointerId: number; readonly clientX: number; readonly clientY: number; readonly timeStamp?: number };

/**
 * A pointer event as a `TouchAt`. Only the browser's own event carries the finger's time: an event a script made carries
 * the time the script ran, so a page busy between a made press and its lift would read the tap as a hold. (Mend r1: the
 * WebKit spec's finger, made by script, played no card on a busy page.)
 */
export function touchAt(e: { readonly pointerId: number; readonly clientX: number; readonly clientY: number; readonly timeStamp: number; readonly isTrusted: boolean }): TouchAt {
  return { pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY, ...(e.isTrusted ? { timeStamp: e.timeStamp } : {}) };
}

/**
 * A finger's (or a pen's) press on an anchor: what opens, beside what, and how. `acts`: the anchor acts when tapped, so
 * its words open on a hold alone (touch rule 2); else a tap opens them too (rule 1). `took`: the anchor's release click
 * is taken, so a press that opened words is not also a press on what it lies on.
 */
export type Press = { readonly id: number; readonly el: HTMLElement; readonly from: HTMLElement; readonly words: () => TipWords; readonly acts: boolean; readonly took: () => void };

/** What anchors act when tapped (touch rule 2), unless the anchor says (`useTip`'s `acts`, `data-tip-acts`). */
const ACTING = "button, a[href], [data-control], [role=button], [data-action-key], input, select, textarea, summary";

/**
 * The attribute an anchor carries where it says whether it acts (`useTip`'s `acts`); a part that acts on a tap and is
 * no control by its kind (a scried card, which a tap picks) carries it too, so the anchors inside it leave it the tap.
 */
const TIP_ACTS = "data-tip-acts";

/** A part that acts when tapped, by its kind or by its word. */
const ACTING_PART = `${ACTING}, [${TIP_ACTS}="true"]`;

/**
 * Whether an anchor acts when tapped: `acts` when the anchor says, else whether it is a control and not a disabled one
 * (a disabled control does nothing on a tap, so a tap reads why: touch rule 4), else whether it lies inside a part that
 * acts. Inside a card or a control, an anchor that only explains (a keyword's stamp, a symbol on the face) takes no
 * tap: the tap is the card's, and the anchor's words open on a hold, the innermost anchor's (touch rule 2). Else a tap
 * on a hand card or a scried card that lands on a symbol of its face would open the symbol's words and swallow the tap,
 * so the card would not be picked (the shell's touch notes say the same of a card's kind tag; unit hermark-phone).
 */
export function actsOf(el: Element, acts?: boolean): boolean {
  const said = acts ?? (el.getAttribute(TIP_ACTS) === null ? undefined : el.getAttribute(TIP_ACTS) === "true");
  if (said !== undefined) return said;
  if (el.matches(ACTING)) return !((el as HTMLButtonElement).disabled === true || el.getAttribute("aria-disabled") === "true");
  const part = el.parentElement?.closest(ACTING_PART) ?? null;
  return part !== null && actsOf(part);
}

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
  /** A long-press opened a card's peek: until it ends, no tooltip opens by that press. */
  private pressTaken = false;
  /**
   * The finger's press under way, claimed by the innermost anchor under it (`touchDown`): its hold's timer, and where it
   * came down. `ev` is the press's event, which every anchor the press bubbles through hands in.
   */
  private pressing: { readonly press: Press; readonly ev: object; readonly pointerId: number; readonly x: number; readonly y: number; readonly since: number | undefined; readonly timer: ReturnType<typeof setTimeout> } | null = null;
  /** Whether a tap of the press under way may open words (`holdOnly`: a tap during a replay the player did not start skips it). */
  private tapsOpen = true;
  private readonly on: TipsOn;
  constructor(on: TipsOn = { win: typeof window === "undefined" ? null : window, doc: typeof document === "undefined" ? null : document }) {
    this.on = on;
    const win = on.win;
    if (win === null) return;
    // Capture, on the window: a finger's move, release and loss are heard here first, whatever under it stops them.
    win.addEventListener("pointermove", (e) => this.fingerMoved(e as globalThis.PointerEvent), { capture: true, passive: true });
    win.addEventListener("pointerdown", () => void (this.tapsOpen = true), { capture: true, passive: true });
    win.addEventListener("pointerup", (e) => this.fingerUp(e as globalThis.PointerEvent), { capture: true, passive: true });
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
   * Opens `words` beside `el`. `pinned`: a finger opened it, so it stays until the next tap anywhere but on it.
   */
  show(id: number, words: TipWords, el: HTMLElement, pinned: boolean, from?: HTMLElement): void {
    if (pinned && this.pressTaken) return;
    this.clearPin();
    // A thing opened large with no title (a card in the door) is looked at by its picture's key.
    if (this.open?.id !== id) looked(tipLook(words.title !== "" ? words.title : (words.extra?.key ?? "")));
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
   * (touch rule 1). Regression (DESIGN 1.1; this Tip.tsx before the YARD kit): the tap that closed a pinned tooltip went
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
   * 1.1 rule 2; this Tip.tsx before the YARD kit): each anchor on the press's path started its own 400 ms timer, and the
   * outermost fired last and won, so a hold on a status chip inside its plate opened the plate's words.
   */
  touchDown(p: Press, e: TouchAt, ev: object = e): void {
    if (this.pressing?.ev === ev) return;
    this.dropPress();
    const timer = setTimeout(() => {
      if (this.pressing?.timer !== timer) return;
      this.pressing = null;
      // The page took the anchor away while the finger held it: it opens none.
      if (!p.from.isConnected) return;
      p.took();
      this.show(p.id, p.words(), p.el, true, p.from);
    }, TIP_PRESS_MS);
    this.pressing = { press: p, ev, pointerId: e.pointerId, x: e.clientX, y: e.clientY, since: e.timeStamp, timer };
  }
  /** A finger moved: past the slop, the press under way is no hold and no tap (touch rule 2). */
  touchMove(e: TouchAt): void {
    const p = this.pressing;
    if (p !== null && p.pointerId === e.pointerId && Math.hypot(e.clientX - p.x, e.clientY - p.y) > TIP_SLOP) this.dropPress();
  }
  /**
   * A finger lifted: before the hold, on an anchor that only explains, a tap opens its words (touch rule 1). A press
   * that lasted the hold is a hold, though its timer has not run: a busy page runs the lift before an overdue timer.
   * Regression (unit hermark-phone, mend r1): under load such a hold on Log opened the log, and on a foe its panel.
   */
  touchUp(e: TouchAt): void {
    const p = this.pressing;
    if (p === null || p.pointerId !== e.pointerId) return;
    this.dropPress();
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > TIP_SLOP || !p.press.from.isConnected) return;
    const held = p.since !== undefined && e.timeStamp !== undefined && e.timeStamp - p.since >= TIP_PRESS_MS;
    if (!held && (p.press.acts || !this.tapsOpen)) return;
    p.press.took();
    this.show(p.press.id, p.press.words(), p.press.el, true, p.press.from);
  }
  /** The browser took the finger (a scroll, a gesture of its own): the press is over. */
  touchCancel(e: TouchAt): void {
    if (this.pressing?.pointerId === e.pointerId) this.dropPress();
  }
  private fingerMoved(e: globalThis.PointerEvent): void {
    if (e.pointerType !== "mouse") this.touchMove(e);
  }
  private fingerUp(e: globalThis.PointerEvent): void {
    if (e.pointerType !== "mouse") this.touchUp(touchAt(e));
  }
  /**
   * For the press under way, a tap opens no words; only a hold does. A tap during a replay the player did not start
   * skips it (App.tsx), and a hold reads what is under the finger without skipping it.
   */
  holdOnly(): void {
    this.tapsOpen = false;
  }
  /**
   * The press of `pointerId` lifted a card (encounter/drag.ts): it is a drag now, no hold and no tap, and what is open
   * closes. Regression (DESIGN 1.1 rule 2; the shell's touch verify r1, 2026-12-19): a card lifted inside the tooltips'
   * slop and held there opened its words over the lifted card, and they stayed pinned after it sprang back.
   */
  lifted(pointerId: number): void {
    if (this.pressing?.pointerId === pointerId) this.dropPress();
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
   * The press's own hold is dropped too: the peek is what it opened.
   */
  takePress(): void {
    this.dropPress();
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

/** What an element spreads to carry a tooltip: focusable, its words for tests, and the handlers that open it. */
export type TipProps = {
  readonly tabIndex: number;
  readonly "data-tip": string;
  /** Whether it acts when tapped, where the anchor says (`useTip`'s `acts`); absent, its kind says (`actsOf`). */
  readonly "data-tip-acts"?: "true" | "false";
  readonly "aria-describedby"?: string;
  readonly onPointerEnter: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerLeave: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerDown: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerUp: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerCancel: (e: PointerEvent<HTMLElement>) => void;
  readonly onFocus: (e: FocusEvent<HTMLElement>) => void;
  readonly onBlur: (e: FocusEvent<HTMLElement>) => void;
  /** A press that opened the tooltip (a hold, or a tap on words alone) is not also a tap: its click goes nowhere. */
  readonly onClickCapture: (e: MouseEvent<HTMLElement>) => void;
};

/** How an anchor's tooltip opens (`useTip`). */
export type TipOpts = {
  readonly reduced?: boolean;
  readonly focusable?: boolean;
  readonly anchor?: () => HTMLElement | null;
  /**
   * Whether the anchor acts when tapped (touch rule 2): its words open on a hold, and its tap is its own. False: it only
   * explains, and a tap opens its words (rule 1). Absent: true for a control that is not disabled (a button, a link,
   * `[data-control]`, `[role=button]`, `[data-action-key]`), else false (`actsOf`). A div with its own onClick says true.
   */
  readonly acts?: boolean;
};

/**
 * The handlers for one tooltip's anchor. `reduced` opens a hover at once (ui-v2 section 9: reduced motion shows
 * tooltips at once). `focusable` false leaves the element out of Tab's way (a part inside a button that already is).
 * `anchor` stands the tooltip by another element: an enemy's figure tips by its plate, as the plate does. `acts`: how a
 * finger opens it (`TipOpts.acts`).
 */
export function useTip(words: TipWords, opts: TipOpts = {}): TipProps {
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
    if (o?.id === id.current && (o.words.title !== words.title || o.words.line !== words.line || o.words.math !== words.math || o.words.extra?.key !== words.extra?.key || o.words.more?.label !== words.more?.label)) tips.show(o.id, words, o.el, o.pinned, o.from);
  });
  const stop = () => {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  };
  const touch = (e: PointerEvent<HTMLElement>): TouchAt => touchAt(e);
  return {
    tabIndex: opts.focusable === false ? -1 : 0,
    "data-tip": words.title,
    ...(opts.acts === undefined ? {} : { "data-tip-acts": opts.acts ? "true" : "false" }),
    ...(open?.id === id.current ? { "aria-describedby": TIP_ID } : {}),
    onPointerEnter: (e) => {
      if (e.pointerType !== "mouse") return;
      stop();
      const el = opts.anchor?.() ?? e.currentTarget;
      if (opts.reduced === true) tips.show(id.current, wordsRef.current, el, false);
      else timer.current = setTimeout(() => tips.show(id.current, wordsRef.current, el, false), TIP_HOVER_MS);
    },
    onPointerLeave: (e) => {
      if (e.pointerType !== "mouse") return;
      stop();
      if (tips.get()?.pinned !== true) tips.hide(id.current);
    },
    onPointerDown: (e) => {
      if (e.pointerType === "mouse") return;
      stop();
      pressed.current = false;
      // The innermost anchor on the press's path claims it first; an outer one's claim is refused (Tips.touchDown).
      const from = e.currentTarget;
      const el = opts.anchor?.() ?? from;
      tips.touchDown({ id: id.current, el, from, words: () => wordsRef.current, acts: actsOf(from, opts.acts), took: () => void (pressed.current = true) }, touch(e), e.nativeEvent);
    },
    onPointerUp: (e) => {
      if (e.pointerType === "mouse") stop();
      else tips.touchUp(touch(e));
    },
    onPointerCancel: (e) => {
      stop();
      tips.touchCancel(touch(e));
    },
    onFocus: (e) => {
      // Focus from the keyboard opens it at once; a click's focus leaves it to the pointer.
      if (e.currentTarget.matches(":focus-visible")) tips.show(id.current, wordsRef.current, e.currentTarget, false);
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

/** The gap between a tooltip and its anchor, and its widest. */
const GAP = 8;
const WIDTH = 300;
/** The least side of a control in a finger's popout (DESIGN 1.1 sizes: 44 CSS px, a design px on the phone form). */
const TOUCH_MIN = 44;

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
    const x = Math.max(GAP, Math.min(box.offsetWidth - tw - GAP, ax + aw / 2 - tw / 2));
    const above = ay - GAP - th;
    const below = ay + ah + GAP;
    const y = open.words.below === true && below + th <= box.offsetHeight - GAP ? below : above >= GAP ? above : Math.min(box.offsetHeight - th - GAP, below);
    if (at?.id !== open.id || Math.abs(at.x - x) > 0.5 || Math.abs(at.y - y) > 0.5) setAt({ id: open.id, x, y });
  });
  if (open === null) return null;
  const placed = at !== null && at.id === open.id;
  // A finger's popout (pinned) is touchable: its close mark and its way on are controls, and long words scroll inside
  // it, which never stands past the box's edges (touch rule 1). A mouse's is drawn as it always was.
  const touch = open.pinned;
  const style: CSSProperties = {
    position: "absolute",
    left: placed ? at.x : 0,
    top: placed ? at.y : 0,
    visibility: placed ? "visible" : "hidden",
    maxWidth: open.words.width ?? WIDTH,
    padding: "7px 10px",
    zIndex: "var(--z-tip)",
    pointerEvents: "none",
    border: "var(--stroke) solid var(--ink)",
    borderRadius: "var(--radius)",
    boxShadow: "var(--shadow-hard)",
    textAlign: "left",
    textTransform: "none",
    ...(touch ? { pointerEvents: "auto", maxWidth: `min(${open.words.width ?? WIDTH}px, calc(100% - ${2 * GAP}px))`, maxHeight: `calc(100% - ${2 * GAP}px)`, overflowY: "auto", overscrollBehavior: "contain", touchAction: "pan-y" } : {}),
  };
  const title = open.words.title !== "" && (
    <div className="display" style={{ fontSize: "var(--fs-lg)", letterSpacing: "var(--track-display)", lineHeight: 1.05, textTransform: "uppercase", ...(touch ? { flex: 1, minWidth: 0, paddingTop: 6 } : {}) }}>
      {open.words.title}
    </div>
  );
  const more = touch ? open.words.more : undefined;
  return (
    <div ref={ref} id={TIP_ID} role="tooltip" className="paper" data-tip-open={open.words.title} data-pinned={open.pinned ? "true" : undefined} style={style}>
      {touch ? (
        <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
          {title || <div style={{ flex: 1 }} />}
          <button type="button" data-tip-close="" aria-label="Close" onClick={() => tips.hide(open.id)} style={{ flex: "none", minWidth: TOUCH_MIN, minHeight: TOUCH_MIN, padding: 0, margin: "-3px -6px 0 0" }}>
            ✕
          </button>
        </div>
      ) : (
        title
      )}
      {(open.words.line !== "" || open.words.key !== undefined) && (
        <div style={{ fontSize: "var(--fs-sm)", lineHeight: "var(--lh-body)" }}>
          {open.words.line}
          {open.words.key !== undefined && (
            <span className="keycap" data-tip-key={open.words.key} style={{ marginLeft: 6, verticalAlign: "middle" }}>
              {open.words.key}
            </span>
          )}
        </div>
      )}
      {open.words.math != null && <div style={{ fontSize: "var(--fs-xs)", lineHeight: "var(--lh-body)", fontStyle: "italic", marginTop: 2 }}>{open.words.math}</div>}
      {open.words.extra !== undefined && <div style={{ marginTop: 4 }}>{open.words.extra.node}</div>}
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
