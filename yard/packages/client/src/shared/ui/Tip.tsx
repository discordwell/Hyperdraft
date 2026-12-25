// The explanation of a thing or a word: a slight tooltip (ui-v2 D20, sections 8 and 9; the owner, 2026-12-04, BRIEF
// 5.4: "Then you can hover over and it gives a slight tooltip"), and held, a way into the game's rules (the kit's
// GRAMMAR.md, its seven rules; the engine is the shell's ui/Tip.tsx, ported). TipLayer.tsx draws what is open.
//
// The owner, 2026-12-19: "Provide explanations on demand (hover over, right click when in a hover menu holds a
// description so you can click through [...] you basically can do like a whole lil nested menu (not infinite recursive
// forever; a click once you're inside the menu takes you to the wiki)."
//
// - Shown: 250 ms after the mouse moves onto an anchor, at once on keyboard focus. The innermost anchor under the mouse
//   has it. A press closes it until the mouse moves again, and a page that changes under a still mouse opens none.
// - By a finger or a pen (the YARD kit's touch rules, DESIGN 1.1, rules 1 and 2): an anchor that only explains (a status
//   chip, an intent, a count) opens on a tap; one that acts when tapped (a button, a card, a plate that aims) opens on a
//   400 ms hold, and its tap acts. The innermost anchor under the finger takes the press, and a finger that moves past a
//   slop holds nothing.
// - Held: a finger's always is; a mouse's by a right click on its anchor, the keys' by Shift+F10 (a mouse's click on an
//   anchor that only explains opens its page, or holds it where it has none or is `clickHolds`). Held, it stays as the
//   pointer leaves, the pointer can go into it, and a word inside it opens its own beside it, three at most
//   (`Tips.chain`). A click inside opens a page of the wiki: the word's, or that of what it explains.
// - The next press outside the chain, Escape, the wiki opening and a card lifted close it, and the press does nothing else
//   (but where the words say so, `TipWords.through`: the office's papers).
//   The owner, 2026-12-19: "hold that description static (until you click somewhere outside of it)".

import type { FocusEvent, KeyboardEvent, MouseEvent, PointerEvent, ReactNode } from "react";
import { useContext, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";
import type { CardFaceView } from "@yard/core";
import type { ExplainAt } from "../../../../shell/src/ui/explain.ts";
import { EXPLAIN_DEPTH, EXPLANATION, ExplainContext, IN_GRACE_MS, IN_HOVER_MS, isHoldKey } from "../../../../shell/src/ui/explain.ts";
import type { InputKind } from "../app/input.ts";
import { inputKind } from "../app/input.ts";
import { looked, peekLook, tipLook } from "../app/looks.ts";
import { swallowReleaseClick } from "./click.ts";
import { padMeant } from "./TapPad.tsx";

/**
 * A tooltip's words: a title, one line, a small line of arithmetic, and the key that presses its part (a keycap after
 * the line, drawn only while the keyboard was the last input, shared/app/input.ts).
 */
export type TipWords = {
  readonly title: string;
  readonly line: string;
  /** What a press on the thing does, said after `line` until the explanation is held: held, it is pressed already. */
  readonly press?: string | undefined;
  readonly math?: string | null;
  readonly key?: string | undefined;
  readonly extra?: TipExtra | undefined;
  /** `line` is the story's (what a lead says, what the casebook writes): its words mark no term. */
  readonly story?: boolean;
  /** The wiki page of what it explains (`t:exposed`), null for a thing with none; absent, the term its title names. */
  readonly page?: string | null | undefined;
  /** The card it explains: its words' meanings stand under the line and, held, its upgrade (TipLayer.tsx `CardPart`). */
  readonly card?: CardFaceView | undefined;
  /**
   * For a card that lies beside others to be compared: until it is held only these of its words are said, a term's id each
   * (wiki/pages.ts `newOn`); null: nothing is, and the pointer opens nothing.
   */
  readonly only?: readonly string[] | null | undefined;
  /** The terms a card's marks stand for now (it misses, it is Paired), explained before those of its text. */
  readonly marks?: readonly string[] | undefined;
  /**
   * How wide the tooltip may grow, for one that opens a thing large (the office's papers, BUILD-WORDS W4: Ida's paper to
   * its witness line, Sal's card, the handbill); 300 when absent.
   */
  readonly width?: number;
  /**
   * Held, the press that closes it goes on to what it lands on: the office's papers, where no press costs him anything.
   * Absent, that press does nothing else.
   */
  readonly through?: boolean;
  /** Read before a run, at leisure: larger letters, and each row of `line` stands on its own (what Hard does). */
  readonly large?: boolean;
  /** For one of a column of choices, which this selector finds: opens level with its anchor at the side of them all, over none (HARD's lay over REGULAR, the 4d look, and over TUTORIAL, 2026-12-24). */
  readonly side?: string;
};

/**
 * Drawn under a tooltip's words: an actor's pattern as glyphs (encounter/Pattern.tsx; the owner's late notes,
 * 2026-12-06, item 10: "only some enemies have the Wiki and the mouseover showing their attack patterns"). `key` says
 * when it changed, so an open tooltip redraws it.
 */
export type TipExtra = { readonly key: string; readonly node: ReactNode };

/**
 * A tooltip speaks to a player: it names no rule ("(rule 28)") and no key in its words; a key is its `key`, a keycap a
 * touch player never sees (screen look 2, defect 11). Checked on every tooltip as it is drawn, in development and tests;
 * each part by itself, for a step called "Where he threw the key" that asks for "3 of lens or lips" names no key.
 */
function checkWords(w: TipWords): void {
  if (!import.meta.env.DEV) return;
  const text = [w.title, w.line, w.math ?? ""].join(" / ");
  if (/\brules? \d/i.test(text)) throw new Error(`a tooltip names a rule: "${text}"`);
  if (/\bkeys? [A-Z0-9]\b/.test(text)) throw new Error(`a tooltip names a key in its words: "${text}"`);
}

/** What the explanations ask of the wiki's pages. */
export type TipPages = {
  /** The page of the term a title names, or null. */
  readonly named: (title: string) => string | null;
  readonly has: (page: string) => boolean;
};

/** The wiki's own (wiki/pages.ts hands them in): the title's first script draws tooltips and carries nothing of the game. */
let pages: TipPages = { named: () => null, has: () => false };
export const setTipPages = (p: TipPages): void => void (pages = p);

/** The wiki page of what some words explain, whether or not the game holds it yet (its cards' come with the wiki's file). */
const pageNamed = (words: TipWords): string | null => (words.page !== undefined ? words.page : pages.named(words.title));

/** The wiki page of what some words explain, where the game holds it; else null. */
export function pageOf(words: TipWords): string | null {
  const page = pageNamed(words);
  return page !== null && pages.has(page) ? page : null;
}

/** What opens an explanation: its anchor's id and words, the element it stands by, and the one pressed or pointed at. */
export type Held = { readonly id: number; readonly words: TipWords; readonly el: HTMLElement; readonly from: HTMLElement };

/**
 * An open explanation. `pinned`: held, so it stays until a press outside the chain and the pointer can go into it. `by`:
 * the input that held it. `depth`: 1 for that of a thing or a word on the page, 2 and 3 for those opened inside it
 * (`Tips.goIn`), whose `el` is the word that opened them.
 */
export type Open = { readonly id: number; readonly words: TipWords; readonly el: HTMLElement; readonly pinned: boolean; readonly from?: HTMLElement; readonly by?: InputKind; readonly depth: number };

/** An anchor under the mouse: the element that took the pointer, its words now, and the element its tooltip stands by. */
export type Hover = { readonly id: number; readonly el: HTMLElement; readonly words: () => TipWords; readonly anchor: () => HTMLElement; readonly reduced: boolean; /** A word in a sentence, which goes where its card goes. */ readonly word?: boolean };

/** A pointer event as the tooltips read it. */
type PointerAt = { readonly pointerType: string; readonly clientX: number; readonly clientY: number };

/** Hover opens after this, long-press after that (ui-v2 section 9). */
export const TIP_HOVER_MS = 250;
/** A card of the hand answers the pointer by standing up, so its words come later: he reads the card first, as he does an offered one; and on END TURN he is on his way to press. */
export const TIP_LATER_MS = 400;
const LATER = "[data-hand-uid], [data-offer], [data-region=end-turn]";
export const TIP_PRESS_MS = 400;

/** How far a finger may move, in the window's px, and still be a tap or a hold (touch rule 2: a moved press is no hold). */
export const TIP_SLOP = 10;

/** How far the mouse may drift, in the window's px, and still be pointing at a word that moved away under it. */
const STILL_PX = 8;

/** The open tooltip's element's id (the anchor's `aria-describedby`). */
export const TIP_ID = "yard-tip";

/**
 * A finger's pointer event as the tooltips read it: which finger, where, and when (the event's `timeStamp`, on
 * `performance.now()`'s clock; absent where the caller has none, read as when it is handled).
 */
export type TouchAt = { readonly pointerId: number; readonly clientX: number; readonly clientY: number; readonly timeStamp?: number };

/** Now, on the clock pointer events' `timeStamp` is on. */
const eventNow = (): number => (typeof performance === "undefined" ? Date.now() : performance.now());

/**
 * A finger's (or a pen's) press on an anchor: what opens, beside what, and how. `acts`: the anchor acts when tapped, so
 * its words open on a hold alone (touch rule 2); else a tap opens them too (rule 1). `taps`: it claims the tap alone and
 * a hold is the anchor's round it (a word on a card: the hold is for the card's upgrade). `took`: the anchor's release
 * click is taken, so a press that opened words is not also a press on what it lies on; `untook`: that click is not
 * coming (the press became a drag).
 */
export type Press = { readonly id: number; readonly el: HTMLElement; readonly from: HTMLElement; readonly words: () => TipWords; readonly acts: boolean; readonly taps?: boolean; readonly took: () => void; readonly untook?: () => void };

/** What anchors act when tapped (touch rule 2), unless the anchor says (`useTip`'s `acts`, `data-tip-acts`). */
export const ACTING = "button, a[href], [data-control], [role=button], [data-action-key], input, select, textarea, summary";

/**
 * The attribute an anchor carries where it says whether it acts (`useTip`'s `acts`); a part that acts on a tap and is
 * no control by its kind (a scried card, which a tap picks) carries it too, so the anchors inside it leave it the tap.
 */
const TIP_ACTS = "data-tip-acts";

/** A part that acts when tapped, by its kind or by its word. */
const ACTING_PART = `${ACTING}, [${TIP_ACTS}="true"]`;

/** An anchor that is a card. */
const CARD = '[data-tip][data-thing^="c:"]';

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

/** The explanations open, as a tiny store React reads: one of a thing on the page, and held, those opened inside it. */
export class Tips {
  private open: Open | null = null;
  private readonly listeners = new Set<() => void>();
  private nextId = 1;
  private unpin: (() => void) | null = null;
  /** The last press whose words opened, and how its anchor stops waiting for its click (`lifted`). */
  private taken: { readonly pointerId: number; readonly untook: () => void } | null = null;
  /**
   * The finger's press under way, claimed by the innermost anchor under it (`touchDown`): its hold's timer, and where it
   * came down. `ev` is the press's event, which every anchor the press bubbles through hands in; `hold` is whose words a
   * hold opens, the anchor round it where that claims the tap alone (`Press.taps`).
   */
  private pressing: { readonly press: Press; readonly hold: Press; readonly ev: object; readonly pointerId: number; readonly x: number; readonly y: number; readonly at: number; readonly timer: ReturnType<typeof setTimeout> } | null = null;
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
  /** The anchor `hoverTimer` waits for. */
  private arming: number | null = null;
  /** The anchor the mouse came to rest on, once the page has moved it away from under it, and where the mouse was. */
  private kept: { readonly id: number; readonly x: number; readonly y: number } | null = null;
  /** A card is carried by the pointer (`lifted`): no hover opens and no right click holds until it is let go. */
  private carrying = false;
  /** The anchors a card was let go over: he put it there, so they say nothing until the mouse has left them. */
  private dropped = new Set<number>();
  /** The anchors that say nothing while a deed is played over them (`hush`). */
  private hushed: string | null = null;
  /** The explanations open inside the held one, depth 2 then 3 (`goIn`); empty unless the one open is held. */
  private inner: Open[] = [];
  /** The chain as last drawn (a stable value for React between changes). */
  private chainNow: readonly Open[] = [];
  /** How deep in the chain the mouse is: over the box of this depth, or over the word that opened it (`overWord`). */
  private mouseAt = 1;
  private inTimer: ReturnType<typeof setTimeout> | null = null;
  private inWaiting: number | null = null;
  private graceTimer: ReturnType<typeof setTimeout> | null = null;
  private wikiOpener: ((page: string) => void) | null = null;
  /** The finger down now, and the finger whose press opened the explanation open now (its release clicks nothing). */
  private fingerDown: number | null = null;
  private heldPress: number | null = null;
  /** When the finger down now came down, on its events' own clock: a page busy as it landed counts none of its own time to it. */
  private downAt = 0;
  /** When the press being handed to the part it means came down (`aimed`). */
  private sentAt: number | null = null;
  /** The finger down on something else while words were open: held there, it asks what that is (`pressWhilePinned`). */
  private asks: { readonly of: Element; readonly pointerId: number; readonly x: number; readonly y: number; readonly timer: ReturnType<typeof setTimeout> } | null = null;
  /** Such a finger asks now, by the anchor's own right click (`holdOnRightClick`). */
  asking = false;
  constructor(on: TipsOn = { win: typeof window === "undefined" ? null : window, doc: typeof document === "undefined" ? null : document }) {
    this.on = on;
    const win = on.win;
    if (win === null) return;
    // Capture, on the window: the mouse's boundary events for a move (the anchors' enters) come before its move, and a
    // finger's move, release and loss are heard here first, whatever under it stops them. The keys are heard before the
    // page's (App.tsx).
    // The first to hear a finger come down hands it to the part it means (TapPad.tsx), and nobody hears it twice.
    win.addEventListener("pointerdown", (e) => this.aimed(e as globalThis.PointerEvent), { capture: true, passive: true });
    win.addEventListener("pointermove", (e) => this.moved(e as globalThis.PointerEvent), { capture: true, passive: true });
    win.addEventListener("pointerdown", (e) => this.pressed(e as globalThis.PointerEvent), { capture: true, passive: true });
    win.addEventListener("pointerup", (e) => this.released(e as globalThis.PointerEvent), { capture: true, passive: true });
    win.addEventListener("pointercancel", (e) => this.touchCancel(e as globalThis.PointerEvent), { capture: true, passive: true });
    win.addEventListener("keydown", (e) => this.key(e as globalThis.KeyboardEvent), { capture: true });
  }
  readonly subscribe = (l: () => void): (() => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  readonly get = (): Open | null => this.open;
  /** The chain open now: the explanation of a thing or a word on the page, then those opened inside it, in order. */
  readonly chain = (): readonly Open[] => this.chainNow;
  id(): number {
    return this.nextId++;
  }

  // ---- the wiki ---------------------------------------------------------------------------------------------------

  /** The way an explanation goes to the wiki (wiki/store.ts hands in its own open, so this file does not import it). */
  setWiki(open: (page: string) => void): void {
    this.wikiOpener = open;
  }
  /** Opens the wiki at `page`; the chain closes as it opens. Nothing for a thing with no page. */
  wiki(page: string | null): void {
    if (page === null || this.wikiOpener === null) return;
    // The keyboard in the chain goes back to the thing it explains, so closing the page gives it back there.
    const root = this.open;
    const at = typeof document === "undefined" ? null : document.activeElement;
    if (root !== null && at?.closest(EXPLANATION) != null) focusQuietly(root.from ?? root.el);
    this.clear();
    this.wikiOpener(page);
  }

  // ---- held, and inside it ------------------------------------------------------------------------------------------

  /** Holds an explanation (a right click, the hold key): the one open stays as it is, held, where it is the same anchor's. */
  hold(h: Held, by: InputKind): void {
    this.disarm();
    this.show(h.id, h.words, h.el, true, h.from, by);
  }
  /**
   * Opens `h` inside the held chain at `depth` (2 or 3), beside the word `h.el` in the one at `depth - 1`: a sibling's
   * there gives way to it, and any deeper closes. Nothing opens past `EXPLAIN_DEPTH`, nor outside a held chain.
   */
  goIn(depth: number, h: Held, by: InputKind): void {
    if (this.open === null || !this.open.pinned || depth < 2 || depth > EXPLAIN_DEPTH || depth > this.inner.length + 2) return;
    const was = this.inner[depth - 2];
    if (was?.id === h.id && was.el === h.el && this.inner.length === depth - 1) return;
    this.inner = [...this.inner.slice(0, depth - 2), { ...h, pinned: true, by, depth }];
    looked(tipLook(h.words.title));
    this.emit();
  }
  /** Keeps the first `keep` explanations of the chain and closes the rest (a word that opened one has left the page). */
  trim(keep: number): void {
    if (this.inner.length + 1 <= keep || keep < 1) return;
    this.inner = this.inner.slice(0, keep - 1);
    this.emit();
  }
  /** The deepest explanation inside the chain closes (a phone's back control). */
  back(): void {
    if (this.inner.length > 0) this.trim(this.inner.length);
  }
  /** Whether the explanation at `depth` was opened by this word (its element). */
  opener(depth: number, el: Element): boolean {
    return this.inner[depth - 2]?.el === el;
  }
  /**
   * The mouse came over a word inside the held explanation of `depth`: where it opened the next one already, the mouse is
   * in that one now; else that one opens after the rest's wait, in place of a sibling's. A word in the deepest opens
   * nothing.
   */
  overWord(depth: number, h: Held): void {
    if (this.open?.pinned !== true) return;
    if (this.opener(depth + 1, h.el)) {
      this.at(depth + 1);
      return;
    }
    this.at(depth);
    this.stopIn();
    if (depth >= EXPLAIN_DEPTH) return;
    this.inWaiting = h.id;
    this.inTimer = setTimeout(() => {
      this.inTimer = null;
      this.inWaiting = null;
      if (!h.el.isConnected) return;
      this.goIn(depth + 1, h, "mouse");
      this.at(depth + 1);
    }, IN_HOVER_MS);
  }
  /** The mouse left a word inside the explanation of `depth`: its wait stops, and what it opened stays the grace's time. */
  outWord(depth: number, id: number): void {
    if (this.inWaiting === id) this.stopIn();
    this.at(depth);
  }
  /**
   * Where the mouse is in the chain now (the box of that depth; 1 when it leaves them all): past the grace, every
   * explanation deeper than that closes.
   */
  at(depth: number): void {
    this.mouseAt = Math.max(1, depth);
    if (this.graceTimer !== null) clearTimeout(this.graceTimer);
    this.graceTimer = setTimeout(() => {
      this.graceTimer = null;
      this.trim(this.mouseAt);
    }, IN_GRACE_MS);
  }
  private stopIn(): void {
    if (this.inTimer !== null) clearTimeout(this.inTimer);
    this.inTimer = null;
    this.inWaiting = null;
  }

  // ---- the keys -----------------------------------------------------------------------------------------------------

  /**
   * A key: Escape closes a held chain and goes no further (no aim is cancelled by it); Tab goes into it and out; the hold
   * key holds the explanation of the thing the keyboard is on, and U that of the card (`cardAt`).
   */
  private key(e: globalThis.KeyboardEvent): void {
    const o = this.open;
    const t = elementOf(e.target);
    if (e.key === "Escape" && o?.pinned === true) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const back = o.by === "keys" || t?.closest(EXPLANATION) != null ? (o.from ?? o.el) : null;
      this.clear();
      if (back !== null) focusQuietly(back);
      return;
    }
    if (e.key === "Tab" && o?.pinned === true && !e.altKey && !e.ctrlKey && !e.metaKey && this.tabInChain(o, t, e.shiftKey)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    const u = e.key.toLowerCase() === "u" && !e.altKey && !e.ctrlKey && !e.metaKey;
    if ((!u && !isHoldKey(e)) || e.repeat || t === null || t.matches("input, textarea, select, [contenteditable=true]") || t.closest(EXPLANATION) !== null) return;
    const el = u ? this.cardAt(t) : t.hasAttribute("data-tip") ? t : null;
    if (el === null) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    // The anchor holds its own words, as the browser's own menu key on it would.
    el.dispatchEvent(new globalThis.MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
  }
  /**
   * The card U reads: the focused element's own card (it, round it or inside it) while the keyboard was the last input,
   * else the card under the mouse, else the focused one's, else the hand's selected card. Regression (peek look, defect 6):
   * after a hand card was clicked, U over another one showed the clicked one.
   */
  private cardAt(t: Element): Element | null {
    const focused = t.closest(CARD) ?? t.querySelector(`:scope:not(body) ${CARD}`);
    if (focused !== null && inputKind() === "keys") return focused;
    const under = this.hovered.filter((h) => h.el.isConnected && h.words().card !== undefined).at(-1)?.el ?? null;
    return under ?? focused ?? (this.on.doc as Document | null)?.querySelector(`[data-selected=true] ${CARD}, ${CARD}[data-selected=true]`) ?? null;
  }
  /**
   * Tab with a chain held: the chain stands in the page's tab order just after the thing it explains. From the thing, Tab
   * goes to its first word, else its first control; Shift+Tab from its first stop goes back to the thing; Tab from its last
   * goes on to the page's next stop after the thing. True where the focus was moved.
   */
  private tabInChain(o: Open, t: Element | null, back: boolean): boolean {
    const doc = this.on.doc as Document | null;
    if (t === null || doc === null || typeof doc.querySelectorAll !== "function") return false;
    const anchor = o.from ?? o.el;
    const stops = [...doc.querySelectorAll<HTMLElement>(EXPLANATION)].flatMap((x) => [...x.querySelectorAll<HTMLElement>(TABBABLE)].filter(tabStop));
    const first = stops[0];
    if (first === undefined) return false;
    if (!back && t === anchor) {
      (doc.querySelector<HTMLElement>(`#${TIP_ID} [data-in-word]`) ?? first).focus();
      return true;
    }
    if (back && t === first) {
      focusQuietly(anchor);
      return true;
    }
    if (back || t !== stops.at(-1)) return false;
    const next = [...doc.querySelectorAll<HTMLElement>(TABBABLE)].find((s) => (anchor.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0 && s.closest(EXPLANATION) === null && tabStop(s));
    next?.focus();
    return next !== undefined;
  }

  // ---- open and shut ------------------------------------------------------------------------------------------------

  /** Opens `words` beside `el`. `pinned`: held, so it stays until the next press outside the chain. */
  show(id: number, words: TipWords, el: HTMLElement, pinned: boolean, from?: HTMLElement, by?: InputKind): void {
    // A held explanation stays: a focus or a hover elsewhere opens nothing in its place.
    if (!pinned && this.open?.pinned === true && this.open.id !== id) return;
    if (!pinned && words.only === null) return this.hide(id);
    this.clearPin();
    const was = this.open?.id === id ? this.open : null;
    // A card held is a look at its upgrade. A thing opened large with no title (a card in the door) is looked at by its
    // picture's key.
    if (pinned && words.card !== undefined) {
      if (was?.pinned !== true) looked(peekLook(words.card));
    } else if (was === null) looked(tipLook(words.title !== "" ? words.title : (words.extra?.key ?? "")));
    if (was === null || !pinned) this.inner = [];
    if (pinned && this.fingerDown !== null) this.heldPress = this.fingerDown;
    const input = by ?? was?.by ?? (pinned ? "touch" : undefined);
    this.open = { id, words, el, pinned, ...(from === undefined ? {} : { from }), ...(input === undefined ? {} : { by: input }), depth: 1 };
    const doc = this.on.doc;
    if (pinned && doc !== null) {
      // The next press outside closes it (the one that opened it has already ended, or is a right click's own).
      const close = (e: Event) => this.pressWhilePinned(id, e);
      doc.addEventListener("pointerdown", close, { capture: true });
      this.unpin = () => doc.removeEventListener("pointerdown", close, { capture: true });
    }
    this.emit();
  }
  /**
   * A press while an explanation is held. On the chain it is the chain's (a word, its close mark, its way to the wiki, a
   * scroll). Anywhere else it closes the chain, and it is swallowed: it presses nothing under it, not even its click.
   * Regression (DESIGN 1.1; this Tip.tsx before the YARD kit): the tap that closed a pinned tooltip went through, so
   * closing a status chip's words pressed END TURN beneath them. Four go on: a finger's tap on another anchor that only
   * explains opens that one's (reading the statuses of a row is a tap each), a mouse's press on a card of the hand lifts
   * it, for that spends nothing, a right click holds what it lands on, and a press off a paper of the office is that of
   * what it lands on (`TipWords.through`). A finger that stays on something else asks what that is, and its words open in place of these.
   * Regression (somebody new on a phone, 2026-12-24): thirteen things held one after another said nothing, for the first
   * one's words were open.
   */
  private pressWhilePinned(id: number, e: Event): void {
    const t = elementOf(e.target);
    if (t?.closest(EXPLANATION) != null) return;
    const open = this.open;
    this.hide(id);
    const { pointerType, button } = e as Partial<globalThis.PointerEvent>;
    const mouse = pointerType === "mouse";
    if (mouse && button === 2) return;
    const anchor = t?.closest("[data-tip]") ?? null;
    const again = anchor !== null && (anchor === open?.from || anchor === open?.el);
    if (!again && (open?.words.through === true || (!mouse && anchor !== null && !actsOf(anchor)))) return;
    if (mouse && t?.closest("[data-hand-uid]") != null) return;
    if (!mouse && anchor?.hasAttribute("data-tip-tells") === true) return;
    e.preventDefault();
    e.stopPropagation();
    if (this.on.win !== null) swallowReleaseClick(this.on.win);
    if (!mouse && anchor !== null) this.asksOf(t!, e as globalThis.PointerEvent);
    // A finger's second tap on a word whose explanation is open: its page.
    if (!mouse && again && open !== null && anchor.hasAttribute("data-term") && !actsOf(anchor)) this.wiki(pageOf(open.words));
  }
  hide(id: number): void {
    if (this.open?.id === id) this.clear();
  }
  /** Closes whatever is open, as a screen change or a press does. */
  clear(): void {
    if (this.open === null) return;
    this.clearPin();
    this.open = null;
    this.emit();
  }
  /** An anchor has left the page for good: it is under the mouse no longer, waits no longer, and its tooltip closes. */
  gone(id: number): void {
    this.hovered = this.hovered.filter((x) => x.id !== id);
    if (this.waiting === id) this.waiting = null;
    if (this.kept?.id === id) this.kept = null;
    this.hide(id);
  }
  private clearPin(): void {
    this.unpin?.();
    this.unpin = null;
  }
  private emit(): void {
    if (this.open === null) {
      this.inner = [];
      this.stopIn();
    }
    this.chainNow = this.open === null ? [] : [this.open, ...this.inner];
    for (const l of this.listeners) l();
  }

  // ---- a finger -----------------------------------------------------------------------------------------------------

  /** The press of `e` went no further than closing what was open; held on, it asks what `of` is. */
  private asksOf(of: Element, e: globalThis.PointerEvent): void {
    this.dropAsk();
    const timer = setTimeout(() => this.ask(), Math.max(0, TIP_PRESS_MS - (eventNow() - this.downAt)));
    this.asks = { of, pointerId: e.pointerId, x: e.clientX, y: e.clientY, timer };
  }
  private ask(): void {
    const of = this.asks?.of;
    this.dropAsk();
    if (of?.isConnected !== true) return;
    this.asking = true;
    of.dispatchEvent(new globalThis.MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    this.asking = false;
  }
  private dropAsk(): void {
    if (this.asks !== null) clearTimeout(this.asks.timer);
    this.asks = null;
  }

  /** A finger between two small parts whose pads lie over one another is on the nearer. */
  private aimed(e: globalThis.PointerEvent): void {
    if (e.pointerType === "mouse") return;
    const layer = `[role="dialog"], [data-drawer], ${EXPLANATION}`;
    const pad = padMeant(elementOf(e.target), e.clientX, e.clientY, (a, b) => a.closest(ACTING_PART) === b.closest(ACTING_PART) && a.closest(layer) === b.closest(layer));
    if (pad === null) return;
    e.stopImmediatePropagation();
    this.sentAt = e.timeStamp;
    pad.dispatchEvent(new PointerEvent(e.type, e));
    this.sentAt = null;
  }

  /**
   * A finger came down on an anchor (`ev`, the press's event). The press bubbles from the innermost anchor out, so the
   * first anchor to claim it is the innermost, and every later claim of the same press is refused, but that the hold of a
   * press claimed for its tap alone goes to the next. Regression (DESIGN 1.1 rule 2; this Tip.tsx before the YARD kit):
   * each anchor on the press's path started its own 400 ms timer, and the outermost fired last and won, so a hold on a
   * status chip inside its plate opened the plate's words.
   */
  touchDown(p: Press, e: TouchAt, ev: object = e): void {
    const under = this.pressing;
    if (under?.ev === ev) {
      if (under.hold.taps === true) this.pressing = { ...under, hold: p };
      return;
    }
    this.dropPress();
    // The hold is timed from the press itself, not from when a busy page got round to it (`touchUp` decides by it too):
    // timed from the handler, a finger held 400 ms on a page busy as it landed read as a tap, and the control acted.
    const at = e.timeStamp ?? eventNow();
    const timer = setTimeout(() => {
      const now = this.pressing;
      if (now?.timer !== timer) return;
      this.pressing = null;
      // The page took the anchor away while the finger held it: it opens none.
      if (now.hold.from.isConnected) this.take(now.hold, e.pointerId);
    }, Math.max(0, TIP_PRESS_MS - (eventNow() - at)));
    this.pressing = { press: p, hold: p, ev, pointerId: e.pointerId, x: e.clientX, y: e.clientY, at, timer };
  }
  /** A finger moved: past the slop, the press under way is no hold and no tap (touch rule 2). */
  touchMove(e: TouchAt): void {
    const p = this.pressing;
    if (p !== null && p.pointerId === e.pointerId && Math.hypot(e.clientX - p.x, e.clientY - p.y) > TIP_SLOP) this.dropPress();
    if (this.asks?.pointerId === e.pointerId && Math.hypot(e.clientX - this.asks.x, e.clientY - this.asks.y) > TIP_SLOP) this.dropAsk();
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
    const of = held ? p.hold : p.press;
    if ((of.acts || !this.tapsOpen) && !held) return;
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > TIP_SLOP || !of.from.isConnected) return;
    this.take(of, e.pointerId);
  }
  /** The press of `pointerId` opens `p`'s words: its anchor takes the release click, until that press is a drag. */
  private take(p: Press, pointerId: number): void {
    p.took();
    this.taken = p.untook === undefined ? null : { pointerId, untook: p.untook };
    this.show(p.id, p.words(), p.el, true, p.from);
  }
  /** The browser took the finger (a scroll, a gesture of its own): the press is over. */
  touchCancel(e: TouchAt): void {
    this.carrying = false;
    if (this.pressing?.pointerId === e.pointerId) this.dropPress();
    if (this.asks?.pointerId === e.pointerId) this.dropAsk();
    if (this.fingerDown === e.pointerId) this.fingerDown = this.heldPress = null;
  }
  /**
   * The pointer was let go. A finger that lay long enough to ask presses nothing as it lifts, whatever is under it and
   * whether or not that had words; nor does one whose press opened the explanation open now, wherever its click lands:
   * on the anchor, or on the explanation standing under the finger (its Wiki control).
   *
   * Regression (somebody new on a phone, 2026-12-24): FOLLOW, a choice of Rosa's and the office's folder were held to ask
   * what they are. They had no words, and as the finger lifted the case began, and $60 were gone.
   */
  private released(e: TouchAt & { readonly pointerType: string }): void {
    const dropped = this.carrying;
    this.carrying = false;
    if (e.pointerType === "mouse") {
      if (!dropped) return;
      this.dropped = new Set(this.hovered.map((h) => h.id));
      this.disarm();
      return;
    }
    this.touchUp(e);
    const asked = this.fingerDown === e.pointerId && (e.timeStamp ?? eventNow()) - this.downAt >= TIP_PRESS_MS;
    if (this.asks?.pointerId === e.pointerId) asked ? this.ask() : this.dropAsk();
    if ((asked || (this.heldPress !== null && this.heldPress === e.pointerId)) && this.on.win !== null) swallowReleaseClick(this.on.win);
    this.fingerDown = this.heldPress = null;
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
    this.carrying = true;
    this.disarm();
    if (this.pressing?.pointerId === pointerId) this.dropPress();
    // Its release click goes to no anchor now: a hold that opened a card's words and then dragged it left the card taking
    // the next click.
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

  // ---- the mouse ----------------------------------------------------------------------------------------------------

  /**
   * The mouse came over an anchor: once the mouse moves, its tooltip opens after the hover's wait (at once when
   * `reduced`). The browser sends an enter when the page changes under a mouse that has not moved, and that opens nothing.
   */
  hover(h: Hover): void {
    this.hovered = [...this.hovered.filter((x) => x.id !== h.id && x.el.isConnected), h];
    this.waiting = h.id;
    // Back under the mouse, it is pointed at as any other; another that came there by itself waits for the mouse to move on.
    if (this.kept !== null && this.kept.id !== h.id) return;
    if (this.kept !== null && (this.hoverTimer !== null || this.open?.id === h.id)) this.waiting = null;
    else this.disarm();
    this.kept = null;
  }
  /**
   * The mouse moves over an anchor it was never heard to enter: the page changed under it while it stood still, and the
   * enter was lost with the element the page took away. It is entered now, and its wait starts on the mouse's next move.
   */
  movedOn(h: Hover): void {
    if (this.waiting === h.id || this.hoverTimer !== null || this.open?.id === h.id) return;
    if (this.hovered.some((x) => x.id === h.id && x.el === h.el && x.el.isConnected)) return;
    this.hover(h);
  }
  /**
   * The pointer moved: the anchor waiting on the mouse, the innermost it came over, starts its wait. A move that does not
   * change where the mouse is starts nothing.
   */
  moved(e: PointerAt & Partial<TouchAt>): void {
    if (e.pointerType !== "mouse") {
      if (e.pointerId !== undefined) this.touchMove({ pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY });
      return;
    }
    if (this.last !== null && this.last.x === e.clientX && this.last.y === e.clientY) return;
    this.last = { x: e.clientX, y: e.clientY };
    if (this.stillAt(e)) return;
    // The open tooltip's anchor has left the page, and no leave came for it: it closes.
    const o = this.open;
    if (o !== null && (!o.el.isConnected || o.from?.isConnected === false)) this.clear();
    const h = this.waiting === null ? undefined : this.hovered.find((x) => x.id === this.waiting && x.el.isConnected);
    this.waiting = null;
    if (h !== undefined) this.arm(h);
  }
  /** A press: a mouse's closes what is shown and what waits to open, until the mouse moves again. */
  pressed(e: PointerAt & Partial<TouchAt>): void {
    // Every press starts with its tap free to open words (`holdOnly` takes that from it).
    this.tapsOpen = true;
    this.carrying = false;
    if (e.pointerType !== "mouse") {
      this.fingerDown = e.pointerId ?? null;
      this.heldPress = null;
      this.downAt = this.sentAt ?? e.timeStamp ?? eventNow();
      return;
    }
    this.last = { x: e.clientX, y: e.clientY };
    this.kept = null;
    this.disarm();
    if (this.open?.pinned === false) this.clear();
    this.waiting = this.hovered.filter((x) => x.el.isConnected).at(-1)?.id ?? null;
  }
  /**
   * The mouse left an anchor: its tooltip closes, and where the mouse is still over an outer anchor and nothing is open,
   * the outer's opens again as a hover does, on the mouse's move.
   *
   * It is not left where the page moved it away under a mouse at rest (`e`, where the mouse was last): a card stands up
   * as it is pointed at and takes the word he read along, and the word still says what it is at the first try.
   */
  unhover(id: number, e?: Pick<PointerAt, "clientX" | "clientY">): void {
    this.dropped.delete(id);
    const word = this.hovered.find((x) => x.id === id)?.word === true;
    const armed = this.hoverTimer !== null && this.arming === id;
    this.hovered = this.hovered.filter((x) => x.id !== id && x.el.isConnected);
    if (e !== undefined && this.stillAt(e)) return;
    if (word && e !== undefined && this.last !== null && this.last.x === e.clientX && this.last.y === e.clientY && (armed || this.open?.id === id)) {
      this.kept = { id, x: e.clientX, y: e.clientY };
      this.waiting = this.hovered.at(-1)?.id ?? null;
      return;
    }
    this.disarm();
    if (this.open?.pinned !== true) this.hide(id);
    const outer = this.hovered.at(-1);
    this.waiting = this.open === null && outer !== undefined ? outer.id : null;
  }
  /** Whether the mouse still rests where a word was before the page moved it away; once it has gone on, the word is left. */
  private stillAt(e: Pick<PointerAt, "clientX" | "clientY">): boolean {
    if (this.kept === null) return false;
    if (Math.hypot(e.clientX - this.kept.x, e.clientY - this.kept.y) <= STILL_PX) return true;
    this.disarm();
    this.hide(this.kept.id);
    this.kept = null;
    return false;
  }
  private arm(h: Hover): void {
    this.disarm();
    const show = () => {
      // The page took the element away while its tooltip waited: it opens none. Nor over a held one or a carried card.
      if (this.quiet(h.el, h.words())) this.waiting = h.id;
      else if (h.el.isConnected && this.open?.pinned !== true && !this.carrying && !this.dropped.has(h.id)) this.show(h.id, h.words(), h.anchor(), false, h.el);
    };
    this.arming = h.id;
    if (h.reduced) show();
    else
      this.hoverTimer = setTimeout(() => {
        this.hoverTimer = null;
        show();
      }, h.el.closest?.(LATER) == null ? TIP_HOVER_MS : TIP_LATER_MS);
  }
  /** While `anchors` (a selector) is set, nothing in them opens by hovering, and what one of them has open closes: a deed is played there, and he looks at it. */
  hush(anchors: string | null): void {
    this.hushed = anchors;
    if (this.open !== null && !this.open.pinned && this.quiet(this.open.from ?? this.open.el, this.open.words)) this.clear();
  }
  private quiet(el: HTMLElement, words: TipWords): boolean {
    // A list's cards are read at once, and the one pointed at stands large beside it where there is room (run/CardRoom.tsx):
    // its explanation would lie over its neighbours. A word on it still says what it means, and a hold or a right press the whole.
    // A word that is new to him is said there too (`only`): of five cards offered two said "Paired:", and nothing what it is.
    const news = (words.only ?? []).length > 0;
    return (this.hushed !== null && el.closest?.(this.hushed) != null) || (!news && el.matches?.(".enc-card, .pick, .study-card, .ware") === true && el.closest("[data-card-list]") !== null);
  }
  private disarm(): void {
    if (this.hoverTimer !== null) clearTimeout(this.hoverTimer);
    this.hoverTimer = null;
  }
  /** Whether a card is being carried now. */
  get carried(): boolean {
    return this.carrying;
  }
}

export const tips = new Tips();

/** What Tab stops on: links, controls that are not disabled, and anything given a tab index of 0 or more. */
const TABBABLE = "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex]";

/** Whether Tab stops on `el`: it is drawn, not inert, and its tab index is not below 0. */
const tabStop = (el: HTMLElement): boolean => el.tabIndex >= 0 && el.closest("[inert]") === null && el.getClientRects().length > 0;

/** The element being given focus back by a closing layer (`focusQuietly`), whose focus opens no tooltip. */
let quietFocus: Element | null = null;

/** Gives `el` focus back without opening its tooltip, which would stand over what the player went back to. */
export function focusQuietly(el: HTMLElement | null, how?: FocusOptions): void {
  if (el === null || typeof el.focus !== "function") return;
  quietFocus = el;
  try {
    el.focus(how);
  } finally {
    quietFocus = null;
  }
}

/** The handlers that open an anchor's tooltip. */
type TipHandlers = {
  readonly onPointerEnter: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerLeave: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerMove: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerDown: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerUp: (e: PointerEvent<HTMLElement>) => void;
  readonly onPointerCancel: (e: PointerEvent<HTMLElement>) => void;
  /** A right click holds its explanation, and the browser's menu does not open over it. */
  readonly onContextMenu: (e: MouseEvent<HTMLElement>) => void;
  /**
   * A press that opened the tooltip (a hold, or a tap on words alone) is not also a tap: its click goes nowhere. A
   * mouse's click on an anchor that does nothing else opens its page.
   */
  readonly onClickCapture: (e: MouseEvent<HTMLElement>) => void;
};

/** What an element spreads to carry a tooltip: focusable, its words for tests, and the handlers that open it. */
export type TipProps = TipHandlers & {
  readonly tabIndex: number;
  readonly "data-tip": string;
  /** Its line, for the walker and the tests: what the tooltip says under its title. */
  readonly "data-tip-line": string;
  /** Whether it acts when tapped, where the anchor says (`useTip`'s `acts`); absent, its kind says (`actsOf`). */
  readonly "data-tip-acts"?: "true" | "false";
  /** Whether a finger's tap opens its words and goes through open ones (`TipOpts.tells`). */
  readonly "data-tip-tells"?: "";
  /** The wiki page of what it explains. */
  readonly "data-thing"?: string;
  /** Inside a held explanation: how deep it stands, its page, and whether it opened the one beside it. */
  readonly "data-in-word"?: number;
  readonly "data-in-page"?: string;
  readonly "data-in-open"?: "";
  readonly "aria-describedby"?: string;
  readonly onFocus: (e: FocusEvent<HTMLElement>) => void;
  readonly onBlur: (e: FocusEvent<HTMLElement>) => void;
  readonly onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void;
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
  /** A mouse's click on it is its holder's (an intent's chip opens its enemy's panel); a finger's tap still reads it. */
  readonly holderClicks?: boolean;
  /**
   * A mouse's click holds its words, and its page is the second press, on them: the wild under the slots, which stands where
   * a hand of cards goes by. Regression (a stranger, 2026-12-24): a click on it threw them out of the fight into the wiki.
   */
  readonly clickHolds?: boolean;
  /**
   * The anchor is a word in a sentence (Words.tsx). In a card, or in a thing that acts, a hold and a right click are the
   * card's or the thing's, and so is a tap where it acts; its explanation holds the word to go in to. The owner,
   * 2026-12-19: "right clicking on a card selection should show upgrades".
   */
  readonly word?: boolean;
  /**
   * It acts when tapped, and a finger's tap opens its words too, for there the first tap asks and the next one acts (who
   * tells the next run, on the title). A tap on it goes through whatever words are open.
   */
  readonly tells?: boolean;
};

/**
 * Whether an anchor's hold and right click belong to the thing round it: to the card it is on (a stamp, a corner, a word),
 * or, for a word, to an anchor that acts.
 */
const inThing = (el: Element, word: boolean): boolean => {
  const outer = el.parentElement?.closest("[data-tip]") ?? null;
  return outer !== null && (outer.closest(CARD) !== null || (word && actsOf(el)));
};

/** The contextmenu events an anchor inside another has taken already: the innermost under the pointer holds its own. */
const heldBy = new WeakSet<Event>();

/**
 * A right click (or the hold key) on an anchor, the innermost that claims the event: its explanation held, and the
 * browser's menu kept shut there. A finger's long press, which also sends one on some phones, holds by the finger's own
 * rule (touch rule 2).
 */
function holdOnRightClick(e: MouseEvent<HTMLElement>, held: () => Held | null): void {
  const ne = e.nativeEvent as globalThis.MouseEvent & Partial<globalThis.PointerEvent>;
  if (heldBy.has(ne)) return;
  heldBy.add(ne);
  e.preventDefault();
  if (tips.carried || (!tips.asking && (inputKind() === "touch" || ne.pointerType === "touch"))) return;
  const h = held();
  if (h !== null) tips.hold(h, tips.asking ? "touch" : ne.pointerType === "mouse" || e.button === 2 ? "mouse" : "keys");
}

const touchOf = (e: PointerEvent<HTMLElement>): TouchAt => ({ pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY, timeStamp: e.timeStamp });

/**
 * Whether a mouse's click on an anchor is that anchor's own: the anchor is the innermost under the click, and neither it, nor
 * what it stands in, nor a part inside it that was clicked acts on the click itself.
 */
const clickIsIts = (el: HTMLElement, target: Element, acts?: boolean): boolean => {
  if (target.closest("[data-tip]") !== el || actsOf(el, acts)) return false;
  const part = target.closest(ACTING_PART);
  return part === null || part === el || !el.contains(part);
};

/**
 * The handlers for one tooltip's anchor. `reduced` opens a hover at once (ui-v2 section 9: reduced motion shows
 * tooltips at once). `focusable` false leaves the element out of Tab's way (a part inside a button that already is).
 * `anchor` stands the tooltip by another element: an enemy's figure tips by its plate, as the plate does. `acts` and
 * `word`: `TipOpts`. Inside a held explanation the anchor goes on in, as a word there does (`inHeld`).
 */
export function useTip(words: TipWords, opts: TipOpts = {}): TipProps {
  checkWords(words);
  const id = useRef(0);
  if (id.current === 0) id.current = tips.id();
  const pressed = useRef(false);
  /** The pointer of the press under way: a mouse's click on an anchor that does nothing else opens its page. */
  const by = useRef("");
  const wordsRef = useRef(words);
  wordsRef.current = words;
  const within = useContext(ExplainContext);
  const chain = useSyncExternalStore(tips.subscribe, tips.chain, tips.chain);
  // An open tooltip says what its anchor says now: a staged card moves the heart tag, a cue flips an intent.
  useLayoutEffect(() => {
    const o = tips.get();
    if (o?.id === id.current && (o.words.title !== words.title || o.words.line !== words.line || o.words.press !== words.press || o.words.math !== words.math || o.words.extra?.key !== words.extra?.key || o.words.card?.text !== words.card?.text || o.words.marks?.join() !== words.marks?.join() || (o.words.only === null) !== (words.only === null))) tips.show(o.id, words, o.el, o.pinned, o.from, o.by);
  });
  // Its anchor leaves the page: so does its tooltip.
  useEffect(() => () => tips.gone(id.current), []);
  const held = (from: HTMLElement): Held => ({ id: id.current, words: wordsRef.current, el: opts.anchor?.() ?? from, from });
  if (within !== null) return inHeld(id.current, words, within, chain, held, by);
  const hover = (el: HTMLElement): Hover => ({ id: id.current, el, words: () => wordsRef.current, anchor: () => opts.anchor?.() ?? el, reduced: opts.reduced === true, ...(opts.word === true ? { word: true } : {}) });
  const page = pageNamed(words);
  return {
    tabIndex: opts.focusable === false ? -1 : 0,
    "data-tip": words.title,
    "data-tip-line": words.line,
    ...(opts.acts === undefined ? {} : { "data-tip-acts": opts.acts ? "true" : "false" }),
    ...(opts.tells === true ? { "data-tip-tells": "" as const } : {}),
    ...(page === null || opts.word === true ? {} : { "data-thing": page }),
    ...(chain[0]?.id === id.current ? { "aria-describedby": TIP_ID } : {}),
    onPointerEnter: (e) => {
      if (e.pointerType === "mouse") tips.hover(hover(e.currentTarget));
    },
    onPointerLeave: (e) => {
      if (e.pointerType === "mouse") tips.unhover(id.current, e);
    },
    onPointerMove: (e) => {
      // The innermost anchor under the mouse only: an anchor inside another hears the move first.
      if (e.pointerType === "mouse" && (e.target as Element).closest("[data-tip]") === e.currentTarget) tips.movedOn(hover(e.currentTarget));
    },
    onPointerDown: (e) => {
      by.current = e.pointerType;
      if (e.pointerType === "mouse") return;
      pressed.current = false;
      const from = e.currentTarget;
      const acts = actsOf(from, opts.acts);
      const taps = inThing(from, opts.word === true);
      if (taps && acts) return;
      // The innermost anchor on the press's path claims it first; an outer one's claim is refused (Tips.touchDown).
      tips.touchDown({ ...held(from), words: () => wordsRef.current, acts, taps, took: () => void (pressed.current = true), untook: () => void (pressed.current = false) }, touchOf(e), e.nativeEvent);
    },
    onPointerUp: (e) => {
      if (e.pointerType !== "mouse") tips.touchUp(touchOf(e));
    },
    onPointerCancel: (e) => tips.touchCancel(touchOf(e)),
    onContextMenu: (e) => {
      if (inThing(e.currentTarget, opts.word === true)) return;
      const from = e.currentTarget;
      holdOnRightClick(e, () => held(from));
    },
    onFocus: (e) => {
      // Focus from the keyboard opens it at once; a click's focus leaves it to the pointer, and focus given back by a
      // closing layer opens nothing (`focusQuietly`).
      if (quietFocus !== e.currentTarget && e.currentTarget.matches(":focus-visible")) tips.show(id.current, wordsRef.current, e.currentTarget, false, undefined, "keys");
    },
    onBlur: () => {
      if (tips.get()?.pinned !== true) tips.hide(id.current);
    },
    onClickCapture: (e) => {
      if (pressed.current) {
        pressed.current = false;
        e.stopPropagation();
        e.preventDefault();
        return;
      }
      if (opts.tells === true && by.current !== "" && by.current !== "mouse" && e.detail > 0) tips.hold(held(e.currentTarget), "touch");
      // The owner, 2026-12-19: "hovering over something should bring up a tooltip and clicking should bring up the wiki."
      // His wording, for every sign and word: a change of it to "the second press" on 2026-12-24 was not his and is taken back.
      if (by.current !== "mouse" || opts.holderClicks === true || !(e.target instanceof Element) || !clickIsIts(e.currentTarget, e.target, opts.acts)) return;
      const to = opts.clickHolds === true ? null : pageOf(wordsRef.current);
      // A sign with no page, and a picture that opens (the card in the office's door): a click holds it open, as a tap does.
      e.stopPropagation();
      e.preventDefault();
      if (to !== null) tips.wiki(to);
      else if (!tips.carried) tips.hold(held(e.currentTarget), "mouse");
    },
  };
}

/**
 * An anchor inside an explanation. Only shown, it is drawn and does nothing (no pointer reaches it). Held, it goes on in:
 * the mouse resting on it opens its own beside this one; a finger's tap, or the keys' focus, opens it in its place; a
 * click, a second tap on it once open, or Enter opens its page. On the deepest level it opens nothing more, and still
 * goes to its page.
 */
function inHeld(id: number, words: TipWords, within: ExplainAt, chain: readonly Open[], held: (from: HTMLElement) => Held, by: { current: string }): TipProps {
  const { depth } = within;
  const page = pageOf(words);
  const none = () => undefined;
  const base = { "data-tip": words.title, "data-tip-line": words.line, onPointerMove: none, onPointerUp: none, onPointerCancel: none, onBlur: none } as const;
  if (!within.held) return { ...base, tabIndex: -1, onPointerEnter: none, onPointerLeave: none, onPointerDown: none, onContextMenu: none, onClickCapture: none, onFocus: none };
  const deepest = depth >= EXPLAIN_DEPTH;
  return {
    ...base,
    tabIndex: 0,
    "data-in-word": depth,
    ...(page === null ? {} : { "data-in-page": page }),
    ...(chain[depth]?.id === id ? { "data-in-open": "" as const } : {}),
    onPointerEnter: (e) => {
      if (e.pointerType === "mouse") tips.overWord(depth, held(e.currentTarget));
    },
    onPointerLeave: (e) => {
      if (e.pointerType === "mouse") tips.outWord(depth, id);
    },
    onPointerDown: (e) => {
      by.current = e.pointerType;
    },
    onContextMenu: (e) => e.preventDefault(),
    onClickCapture: (e) => {
      // A word inside this one (a face's text round a stamp) has its own click.
      if (e.target instanceof Element && e.target.closest("[data-in-word]") !== e.currentTarget) return;
      e.stopPropagation();
      e.preventDefault();
      const el = e.currentTarget;
      if (by.current !== "mouse" && e.detail > 0 && !deepest && !tips.opener(depth + 1, el)) tips.goIn(depth + 1, held(el), "touch");
      else tips.wiki(page);
    },
    onFocus: (e) => {
      if (!deepest && e.currentTarget.matches(":focus-visible")) tips.goIn(depth + 1, held(e.currentTarget), "keys");
    },
    onKeyDown: (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
      e.stopPropagation();
      tips.wiki(page);
    },
  };
}

/**
 * Holds what lies under a cover that takes the presses of the things beneath it (a scry's veil over the hand): a right
 * click and a finger's hold open the words `under` names at that point, beside its element. The owner, 2026-12-06: "when I
 * right-click on a card, I should be able to see the upgraded version". Regression (peek look, defect 4): during a scry
 * no hand card could be read.
 */
export function useHoldUnder(under: (x: number, y: number) => { readonly words: TipWords; readonly el: HTMLElement } | null): Pick<TipHandlers, "onContextMenu" | "onPointerDown"> {
  const id = useRef(0);
  if (id.current === 0) id.current = tips.id();
  const at = (x: number, y: number): Held | null => {
    const u = under(x, y);
    return u === null ? null : { id: id.current, words: u.words, el: u.el, from: u.el };
  };
  return {
    onContextMenu: (e) => holdOnRightClick(e, () => at(e.clientX, e.clientY)),
    onPointerDown: (e) => {
      const h = e.pointerType === "mouse" ? null : at(e.clientX, e.clientY);
      if (h !== null) tips.touchDown({ ...h, words: () => h.words, acts: true, took: () => undefined }, touchOf(e), e.nativeEvent);
    },
  };
}
