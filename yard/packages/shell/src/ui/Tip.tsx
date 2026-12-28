// The slight tooltip (ui-v2 D20, sections 8 and 9; the owner, 2026-12-04,
// BRIEF 5.4: "Then you can hover over and it gives a slight tooltip"): a title
// and one line, and a small line of how a number is made. One
// is open at a time. It opens 250 ms after the mouse moves onto its anchor, at
// once on keyboard focus, and by a finger or a pen as the YARD kit's touch rules
// say (DESIGN 1.1, rules 1 and 2): an anchor that only explains (a status chip, a
// keyword, a count) opens on a tap; one that acts when tapped (a button, a card,
// a map stop) opens on a 400 ms hold, and its tap acts. The innermost anchor
// under the finger takes the press, and a finger that moves past a slop holds
// nothing. A tap on an underlined word of something on offer is the word's
// (asked.ts). What a finger opens is pinned: it can be touched, has a close mark and
// the words' way on (`more`), and the next tap anywhere else closes it and
// presses nothing. A page that changes under a mouse that has not moved opens
// none. A mouse's press closes what is open and what waits, until the mouse moves
// again, and no hover opens while a replay plays (`quiet`); a hold still does.
// `TipLayer` draws the open one beside its anchor.
//
// The explanation grammar (the kit's GRAMMAR.md, the owner's LN473, LN496, LN528, LN536, LN537): a tooltip is a thing's
// or a word's explanation. A right click on its anchor holds it (as a finger's always is), the hold key on the anchor the
// keyboard is on too (ui/explain.ts `HOLD_KEY`; Tab then goes into it); held, it stays as the pointer leaves the anchor,
// carries a pin mark and a firmer edge, and the pointer can go into it: a word inside it opens its own explanation
// beside it, and a word in that one the next, three at most (ui/explain.ts `EXPLAIN_DEPTH`), the chain `Tips.chain`.
// A click inside goes to the wiki: on a word, its page;
// anywhere else, the page of what the explanation explains (`Open.page`), where the build holds that page
// (wiki/pages.ts). A click outside, Escape, the wiki opening, a drag starting and the page changing close the chain, and
// the closing press does nothing else. A card's held explanation shows its upgrades (`CardSection`).

import type { ContextType, CSSProperties, FocusEvent, MouseEvent, PointerEvent, ReactNode } from "react";
import { useContext, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { PopoutTerms, Words, termWords } from "./Words.tsx";
import { offeredAt, wordAsked } from "./asked.ts";
import { looked, tipLook } from "../app/looks.ts";
import { isGuarded, pressAtLift, swallowReleaseClick } from "./click.ts";
import { TIP_PRESS_MS, TIP_SLOP, eventNow, whenHeld } from "./hold.ts";
import { ATTR } from "../page.ts";
import { BoxContext } from "../app/box.ts";
import { StoreContext } from "../app/context.tsx";
import type { CardFace, Namespace, Skin } from "../game.ts";
import { storageKey } from "../game.ts";
import type { KeyValueStore } from "../session/save.ts";
import { findTerms } from "../../../wiki/src/registry.ts";
import { termPage, useTerms } from "../wiki/terms.ts";
import type { InputKind } from "../app/input.ts";
import { inputKind, useInputKind } from "../app/input.ts";
import { EXPLAIN_DEPTH, EXPLANATION, ExplainContext, HOLD_KEY, IN_GRACE_MS, IN_HOVER_MS, isHoldKey } from "./explain.ts";
import { cardPage, opensPage, pagesNow, setGameTerms, setFramed, setThingPages, subscribePages, thingPageNamed, wantPages } from "../wiki/pages.ts";
import { followActs } from "../wiki/reached.ts";
import { cardFaceOf, wordsOf } from "./card/faces.ts";
import { Card, RulesText } from "./card/Card.tsx";
import { METRICS, PHONE } from "../theme/css.ts";
import { asText } from "../theme/text.ts";
import { PAN_Y } from "../theme/touch.ts";
import { useTextFactor, useTextPx } from "./text-px.ts";
import { struck } from "./struck-out.tsx";
import { WorksLine, worksOn } from "./WorksWith.tsx";
import type { TipExtra } from "./tip-extra.ts";
export type { TipExtra };

/**
 * A tooltip's words: a title, one line (broken where it holds a line break, for two things said apart), a small line of arithmetic, and the key that presses its part (a keycap after
 * the line, drawn only while the keyboard was the last input, shared/app/input.ts). `more`: a way on from the words (a
 * refusal's Why?), drawn as a control in a held popout (`[data-tip-more]`). `held`: the line once the words are held, where
 * a sentence of `line` says how to hold them ("Right-click it to see it raised", said over the raised faces). `beside`:
 * what is drawn under the title in place of the line, for a card that stands on the page as it would become: the card as
 * it is now, drawn by the game at the size of the one on the page. It stands level with the anchor, at its left where
 * there is room, so the two are read line by line and left to right (`placeLevel`); the line is still the anchor's own
 * (`data-tip-line`). `opens`: what a right click on the anchor opens instead of holding these words, said under them. (A fresh player on Hard, 2026-12-22: the Beast's page of better cards said nowhere what a card is
 * now, so nothing on it could be weighed.) `goes`: the press itself, for an anchor whose first tap by a finger only says
 * these words: the first control in them. (By thumb, 2026-12-27: a stop's words lay over the stop, their one control was MARK IT,
 * and nothing said how to go there.) `large`: where the card these words are of is drawn large on the page while they
 * are open, as a hand draws the one it reads: its own words stand there and are not said again here, and on a phone these
 * stand beside it.
 */
export type TipWords = { readonly title: string; readonly line: string; readonly math?: string | null; readonly key?: string | undefined; readonly extra?: TipExtra | undefined; readonly beside?: TipExtra | undefined; readonly opens?: string; readonly more?: TipMore | undefined; readonly goes?: TipMore | undefined; readonly held?: string | undefined; readonly large?: (() => HTMLElement | null) | undefined };

/** A control as a finger finds it, whether or not it has words. */
const CONTROL_ALONE = 'button, a[href], [role="button"]';

/** Whether an explanation is a name and nothing more. */
const isNameOnly = (w: TipWords): boolean => w.line === "" && !w.math && w.extra === undefined && w.beside === undefined && w.more === undefined && w.goes === undefined && w.held === undefined;

/** A popout's way on: its words on the control, and what pressing it does (the popout closes first). */
export type TipMore = { readonly label: string; readonly go: () => void };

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

/**
 * An open explanation. `from`: the element the mouse was over when a hover opened it (the anchor itself, or a figure
 * whose tooltip stands by its plate), or the one the keyboard is on. `pinned`: held (a finger's, a right click's, the
 * hold key's), so it stays until a press outside the chain, and the pointer can go into it. `page`: the wiki page of what
 * it explains, or null. `by`: the input that held it, and `keys` where the keyboard's focus opened it. `depth`: 1 for the
 * explanation of a thing or a word on the page, 2 and 3 for those opened inside it (`Tips.goIn`), whose `el` is the word
 * that opened them.
 */
export type Open = { readonly id: number; readonly words: TipWords; readonly el: HTMLElement; readonly pinned: boolean; readonly from?: HTMLElement; readonly page?: string | null; readonly by?: InputKind; readonly depth?: number };

/** What opens an explanation held, or one inside a held one: its id, words, anchor and page. */
export type Held = { readonly id: number; readonly words: TipWords; readonly el: HTMLElement; readonly from: HTMLElement; readonly page: string | null };

/** What a word of the page says when it is asked, and its page in the wiki. */
export type Meaning = { readonly words: TipWords; readonly page: string | null };

/** Where an explanation's own way to the wiki goes (wiki/store.ts hands it in, so this file does not import the panel). */
type WikiOpener = (page: string) => void;

/** An anchor under the mouse: the element that took the pointer, its words now, and the element its tooltip stands by. */
export type Hover = { readonly id: number; readonly el: HTMLElement; readonly words: () => TipWords; readonly anchor: () => HTMLElement; readonly reduced: boolean; readonly rests?: number };

/** A pointer event as the tooltips read it. */
type PointerAt = { readonly pointerType: string; readonly clientX: number; readonly clientY: number; readonly target?: EventTarget | null };

/**
 * A finger's pointer event as the tooltips read it: which finger, where, and when it happened (the event's own
 * `timeStamp`, on `performance.now()`'s clock; absent where the caller has none, read as when it is handled).
 */
export type TouchAt = { readonly pointerId: number; readonly clientX: number; readonly clientY: number; readonly timeStamp?: number };

/** Hover opens after this, a long press after `TIP_PRESS_MS` (ui-v2 section 9). */
export const TIP_HOVER_MS = 250;
export { TIP_PRESS_MS, TIP_SLOP };
/** From here a phone takes a touch for a long one: on a control with no words of its own its lift presses nothing, whatever the browser sends (`released`). */
export const LONG_TOUCH_MS = 500;

/**
 * A finger's (or a pen's) press on an anchor: what opens, beside what, and how. `acts`: the anchor acts when tapped (a
 * button, a link, a control), so its words open on a hold alone (touch rule 2); else a tap opens them too (rule 1).
 * `took`: the anchor's release click is taken, so a press that opened words is not also a press on what it lies on.
 * `untook`: that click is not coming (the press became a drag), so the anchor takes no later click for it.
 */
export type Press = { readonly id: number; readonly el: HTMLElement; readonly from: HTMLElement; readonly words: () => TipWords; readonly acts: boolean; readonly took: () => void; readonly untook?: () => void; /** The press presses nothing (`onlyReads`). */ readonly only?: true };

/**
 * What anchors act when tapped (touch rule 2), unless the anchor says (`useTip`'s `acts`, `data-tip-acts`). A named group
 * is none of them: a drag may begin on it, but a click on it presses nothing, so what stands in it keeps its own click,
 * tap and right click. Regression (2026-12-22): the counts of a line that is dragged whole onto a foe opened no page on a
 * click, as if a button had been under them.
 */
export const ACTING = "button, a[href], [data-control]:not([role=group]), [role=button], [data-action-key], input, select, textarea, summary";

/**
 * Whether an anchor acts when tapped: `acts` when the anchor says, else whether it is a control and not a disabled one
 * (a disabled control does nothing on a tap, so a tap reads why: touch rule 4).
 */
export function actsOf(el: Element, acts?: boolean): boolean {
  // A thing picked up is waiting for a place: a click anywhere in that place is the place's, on whatever stands there.
  if (el.closest?.(`[${TAKES_CLICKS}]`) != null && !refuses(el)) return true;
  if (el.closest?.(`[${TAP_WHOLE}]`) != null) return true;
  const said = acts ?? (el.getAttribute(TIP_ACTS) === null ? undefined : el.getAttribute(TIP_ACTS) === "true");
  if (said !== undefined) return said;
  if (!el.matches(ACTING)) return false;
  return !refuses(el);
}

/** What is read before it is taken: a card, a trophy, a foe, a stop of the map. A button that carries a rule word's page (WORK) is none. */
const THING = '[data-card-uid], [data-stop], [data-thing]:not([data-thing^="t:"])';
/** Whether a control is a thing, or stands round one. */
const isThing = (control: Element): boolean => control.matches(THING) || control.querySelector(THING) !== null;

/**
 * On a control a finger presses whole: a tap anywhere on it is the control's, on a mark or a word with an explanation of
 * its own too, which opens on a hold. Regression (the Beast's shop, webkit by finger, 2026-12-22): a tap on a card of the
 * deck opened for a card to take out read the card, and picked nothing.
 */
export const TAP_WHOLE = "data-tap-whole";

/** Whether an anchor is a control that does nothing now (disabled): its words say why. */
const refuses = (el: Element): boolean => (el as Partial<HTMLButtonElement>).disabled === true || el.getAttribute?.("aria-disabled") === "true" || saysWhy(el);
/** Whether it says why where it is pressed (ui/refused.ts), itself or what it stands in. */
const saysWhy = (el: Element): boolean => el.closest?.(`[${ATTR.whyNot}]`) != null;

/** The attribute an anchor carries where it says whether it acts (`useTip`'s `acts`); none where it leaves it to its kind. */
const TIP_ACTS = "data-tip-acts";

/**
 * On a part of the page that takes every click in it for itself while it stands there: a room, while a card that goes
 * anywhere in it is picked up. What explains itself in there opens no page by a click or a tap; it still says its words on
 * a hover or a hold. Regression (the Beast's fresh player, 2026-12-22): a card for every thing, picked up and then
 * clicked on a thing, opened the thing's page and was not played.
 */
export const TAKES_CLICKS = "data-takes-clicks";

/**
 * Whose the right click is, where it does not hold the explanation of what is under it: "taken" on what does something
 * else by it (a card that shows its better face, a room while a card is picked up), "outer" on a word or a mark that
 * leaves it to the card or the control it stands in (Words.tsx `wordOnPage`). No hover there says it keeps it open.
 */
export const RIGHT_CLICK = "data-right-click";
export const TAKES_RIGHT_CLICK = { [RIGHT_CLICK]: "taken" } as const;

/** While something is taken up, the right click puts it back wherever it is made (CardList.tsx `usePutBack`). */
let puttingBack = 0;
export function rightClickPutsBack(): () => void {
  puttingBack++;
  return () => void puttingBack--;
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
  /** The last press whose words opened, and how its anchor stops waiting for its click (`lifted`). */
  private taken: { readonly pointerId: number; readonly untook: () => void } | null = null;
  /** A long-press opened a card's peek: until it ends, no tooltip opens by that press. */
  private pressTaken = false;
  /**
   * The finger's press under way, claimed by the innermost anchor under it (`touchDown`): its hold's timer, and where it
   * came down. `ev` is the press's event, which every anchor the press bubbles through hands in.
   */
  private pressing: { readonly press: Press; readonly ev: object; readonly pointerId: number; readonly x: number; readonly y: number; readonly at: number; readonly off: () => void } | null = null;
  /** The press whose hold opened a control's words before its finger was heard to lift: the lift may still say that it was a tap (`touchUp`). */
  private told: { readonly id: number; readonly pointerId: number; readonly at: number; readonly x: number; readonly y: number; readonly untook: () => void } | null = null;
  /** The finger's press under way, as the page's window heard it, and the innermost anchor it came down on, which the browser tells before the press itself. */
  private down: (TouchAt & { readonly target: EventTarget | null }) | null = null;
  private under: { readonly press: Press; readonly pointerId: number } | null = null;
  /** Whether a tap of the press under way may open words (`holdOnly`: a tap during a replay the player did not start skips it). */
  private tapsOpen = true;
  private readonly on: TipsOn;
  /**
   * The anchors the mouse is over, outermost first: an anchor inside another (a card's rarity corner inside the card, a
   * status chip inside its plate) is entered after it and left before it. One hover waits to open at a time.
   */
  private hovered: Hover[] = [];
  /** The hovered anchor whose wait runs, or null. */
  private armed: { readonly id: number; readonly timer: ReturnType<typeof setTimeout> } | null = null;
  /** The hovered anchor whose wait starts on the mouse's next move (`moved`), or null. */
  private waiting: number | null = null;
  /** Where the mouse last was, in client px: a move to the same spot is the page's, not the player's. */
  private last: { readonly x: number; readonly y: number } | null = null;
  /** A replay plays: no hover or focus opens, and what was open closed as it began. */
  private hushed = false;
  /** The explanations open inside the held one, depth 2 then 3 (`goIn`); empty unless the one open is held. */
  private inner: Open[] = [];
  /** The chain as last drawn: the open one and those inside it (a stable value for React between changes). */
  private chainNow: readonly Open[] = [];
  /** How deep in the chain the mouse is: over the box of this depth, or over the word that opened it (`overWord`). */
  private mouseAt = 1;
  private inTimer: ReturnType<typeof setTimeout> | null = null;
  private inWaiting: number | null = null;
  private graceTimer: ReturnType<typeof setTimeout> | null = null;
  private wikiOpener: WikiOpener | null = null;
  /** Whether an action, by its key, puts something down in a fight and could be taken back (`setPutsDown`). */
  private putsDown: (key: string) => boolean = () => false;
  /** What a word of the page means, by its mark on it (`setMeaning`): on a phone's card it may have no handlers of its own. */
  private meaning: (word: Element) => Meaning | null = () => null;
  /** The finger down now, and the finger whose press opened the explanation open now (its release clicks nothing). */
  private fingerDown: number | null = null;
  /** Since when a finger stands still on a control with no words, and which finger: no anchor claimed its press. */
  private mute: { readonly pointerId: number; readonly x: number; readonly y: number; readonly at: number } | null = null;
  private heldPress: number | null = null;
  constructor(on: TipsOn = { win: typeof window === "undefined" ? null : window, doc: typeof document === "undefined" ? null : document }) {
    this.on = on;
    const win = on.win;
    if (win === null) return;
    // Capture, on the window: the mouse's boundary events for a move (the anchors' enters) come before its move. A
    // finger's move, release and loss are heard here first too, whatever under it stops them.
    win.addEventListener("pointermove", (e) => this.moved(e as globalThis.PointerEvent), { capture: true, passive: true });
    win.addEventListener("pointerdown", (e) => this.pressed(e as globalThis.PointerEvent), { capture: true, passive: true });
    win.addEventListener("pointerup", (e) => this.touchUp(e as globalThis.PointerEvent), { capture: true, passive: true });
    win.addEventListener("pointerup", (e) => this.released(e as globalThis.PointerEvent), { capture: true, passive: true });
    win.addEventListener("pointercancel", (e) => this.touchCancel(e as globalThis.PointerEvent), { capture: true, passive: true });
    // Heard before the page's keys (App.tsx listens on the window after): Escape closes a held chain and does nothing
    // else; the hold key holds the explanation of the thing the keyboard is on (rule 1 and 2 by the keys).
    win.addEventListener("keydown", (e) => this.key(e as globalThis.KeyboardEvent), { capture: true });
  }
  readonly subscribe = (l: () => void): (() => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  readonly get = (): Open | null => this.open;
  /** The chain open now: the explanation of a thing or a word on the page, then those opened inside it, in order. */
  readonly chain = (): readonly Open[] => this.chainNow;
  /** The way an explanation goes to the wiki (app/App.tsx sets it to the wiki's own open, wiki/store.ts). */
  setWiki(open: WikiOpener): void {
    this.wikiOpener = open;
  }
  /** How a slow press learns whether the action under it puts a card down and can be taken back (`TipLayer` hands in the store's own answer). */
  setPutsDown(f: (key: string) => boolean): void {
    this.putsDown = f;
  }
  /** How a finger's tap learns what the word under it means (`TipLayer` hands in the game's terms). */
  setMeaning(f: (word: Element) => Meaning | null): void {
    this.meaning = f;
  }
  /**
   * Opens the wiki at `page`, where the build holds it or may (wiki/pages.ts `opensPage`); the chain closes as the panel opens. False, and
   * nothing done, for a page it does not hold: a click on a thing with no page does nothing.
   *
   * Nor while a card goes with the mouse (ui/drag.ts `carry`): every click is the card's then, whatever it falls on, and what
   * explains itself lets it go on to the hand. Regression (a player's look, 2026-12-24): with a card carried a click on
   * "Money: 20" opened its page over the fight.
   */
  wiki(page: string | null | undefined): boolean {
    if (dragging() || !opensPage(page) || this.wikiOpener === null) return false;
    // The keyboard in the chain goes back to the thing it explains, so closing the page gives it back there.
    const root = this.open;
    const at = typeof document === "undefined" ? null : document.activeElement;
    if (root !== null && at?.closest(EXPLANATION) != null) focusQuietly(root.from ?? root.el);
    this.clear();
    this.wikiOpener(page);
    return true;
  }
  /**
   * Holds an explanation (a right click, the hold key): the one open stays as it is, held, where it is the same anchor's;
   * else this one opens held. Held, it stays as the pointer leaves, and the next press outside the chain closes it.
   */
  hold(h: Held, by: InputKind): void {
    wantPages();
    this.disarm();
    this.show(h.id, h.words, h.el, true, h.from, { page: h.page, by });
  }
  /**
   * Opens `o` inside the held chain at `depth` (2 or 3), beside the word `o.el` in the one at `depth - 1`: a sibling's
   * there gives way to it, and any deeper closes. Nothing opens past `EXPLAIN_DEPTH`, nor outside a held chain.
   */
  goIn(depth: number, h: Held, by: InputKind): void {
    if (this.open === null || !this.open.pinned || depth < 2 || depth > EXPLAIN_DEPTH || depth > this.inner.length + 2) return;
    const was = this.inner[depth - 2];
    if (was?.id === h.id && was.el === h.el && this.inner.length === depth - 1) return;
    this.inner = [...this.inner.slice(0, depth - 2), { id: h.id, words: h.words, el: h.el, from: h.from, pinned: true, page: h.page, by, depth }];
    if (this.open.id !== h.id) looked(tipLook(h.words.title));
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
    if (this.inner.length === 0) return;
    this.inner = this.inner.slice(0, -1);
    this.emit();
  }
  /** Whether the explanation at `depth` was opened by this word (its element). */
  opener(depth: number, el: Element): boolean {
    return this.inner[depth - 2]?.el === el;
  }
  /**
   * The mouse came over a word inside the held explanation of `depth`: where it opened the next one already, the mouse is
   * in that one now; else that one opens after the rest's wait, in place of a sibling's (rule 3). A word in the deepest
   * opens nothing.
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
  /** The mouse came over the box of the explanation at `depth`. */
  overBox(depth: number): void {
    this.at(depth);
  }
  /**
   * The mouse left the box of an explanation: it is over none until it comes over another (the browser sends the leave
   * before the enter), and past the grace every one inside the held one closes, unless it has come over one by then.
   */
  outBox(): void {
    this.at(1);
  }
  /** Where the mouse is in the chain now: past the grace, every explanation deeper than that closes. */
  private at(depth: number): void {
    this.mouseAt = Math.max(1, depth);
    if (this.graceTimer !== null) clearTimeout(this.graceTimer);
    this.graceTimer = setTimeout(() => {
      this.graceTimer = null;
      if (this.inner.length + 1 > this.mouseAt) {
        this.inner = this.inner.slice(0, Math.max(0, this.mouseAt - 1));
        this.emit();
      }
    }, IN_GRACE_MS);
  }
  private stopIn(): void {
    if (this.inTimer !== null) clearTimeout(this.inTimer);
    this.inTimer = null;
    this.inWaiting = null;
  }
  /**
   * A key: Escape closes a held chain and goes no further (no aim is cancelled by it); the hold key on the thing the
   * keyboard is on holds its explanation, and the keyboard goes into it.
   */
  private key(e: globalThis.KeyboardEvent): void {
    const o = this.open;
    if (e.key === "Escape" && o?.pinned === true) {
      e.preventDefault();
      e.stopImmediatePropagation();
      const inChain = elementOf(e.target)?.closest(EXPLANATION) != null;
      const back = o.by === "keys" || inChain ? (o.from ?? o.el) : null;
      this.clear();
      if (back !== null) focusQuietly(back);
      return;
    }
    if (e.key === "Tab" && o?.pinned === true && !e.altKey && !e.ctrlKey && !e.metaKey && this.tabInChain(o, elementOf(e.target), e.shiftKey)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if (!isHoldKey(e) || e.repeat) return;
    const t = elementOf(e.target);
    if (t === null || t.matches("input, textarea, select, [contenteditable=true]") || t.closest(EXPLANATION) !== null) return;
    if (o?.pinned === true && (o.from === t || o.el === t)) return;
    // The explanation the keyboard's focus opened, held as it is; else the focused anchor's, from its words on the page.
    const own = o !== null && (o.from === t || o.el === t) ? o : null;
    const title = t.getAttribute("data-tip");
    if (own === null && title === null) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const el = t as HTMLElement;
    this.hold(own !== null ? { id: own.id, words: own.words, el: own.el, from: own.from ?? own.el, page: own.page ?? null } : { id: this.id(), words: { title: title ?? "", line: t.getAttribute("data-tip-line") ?? "" }, el, from: el, page: null }, "keys");
  }
  /**
   * Tab with a chain held (rule 3 by the keys): the chain stands in the page's tab order just after the thing it explains.
   * From the thing, Tab goes into it, to its first word (whose focus opens that word's own), else its first control;
   * Shift+Tab from its first stop goes back to the thing; Tab from its last goes on to the page's next stop after the
   * thing. True where the focus was moved. Regression (the kit's shell-things verify r1, 2026-12-20): the chain is drawn
   * last on the page, and Tab from the held trophy went on through ten of the page's controls before reaching it.
   */
  private tabInChain(o: Open, t: Element | null, back: boolean): boolean {
    const doc = this.on.doc as Document | null;
    if (t === null || doc === null || typeof doc.querySelectorAll !== "function") return false;
    const anchor = o.from ?? o.el;
    const stops = [...doc.querySelectorAll<HTMLElement>(EXPLANATION)].flatMap(tabStops);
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
    if (!back && t === stops.at(-1)) {
      const next = nextStop(doc, anchor);
      if (next === null) return false;
      next.focus();
      return true;
    }
    return false;
  }
  id(): number {
    return this.nextId++;
  }
  /**
   * Opens `words` beside `el`. `pinned`: a finger opened it, so it stays until the next tap anywhere but on it, and a
   * replay playing does not stop it (a hold reads a chip during the foe's turn).
   */
  show(id: number, words: TipWords, el: HTMLElement, pinned: boolean, from?: HTMLElement, opts: { readonly page?: string | null; readonly by?: InputKind } = {}): void {
    if ((pinned && this.pressTaken) || (this.hushed && !pinned)) return;
    // A held explanation stays (rule 2): a focus or a hover elsewhere opens nothing in its place.
    if (!pinned && this.open?.pinned === true && this.open.id !== id) return;
    this.clearPin();
    const same = this.open?.id === id;
    if (!same) looked(tipLook(words.title));
    // The same anchor's again (its words changed, or it is held now): its page, its input and what is open inside it stay.
    // A page not given is read from the anchor when drawn (`pageOfOpen`).
    const page = opts.page ?? (same ? this.open?.page : undefined) ?? null;
    const by = opts.by ?? (same ? this.open?.by : undefined) ?? (pinned ? "touch" : undefined);
    if (!same || !pinned) this.inner = [];
    if (pinned) wantPages();
    if (pinned && this.fingerDown !== null) this.heldPress = this.fingerDown;
    this.open = { id, words, el, pinned, ...(from === undefined ? {} : { from }), page, ...(by === undefined ? {} : { by }), depth: 1 };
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
   * scroll). Anywhere else it closes the popout, and what more it does goes by where it is:
   * - On open ground nothing: it is swallowed, its click too (touch rule 1).
   * - On another anchor that only explains it opens that one's words: reading the statuses of a row is a tap each.
   * - On a button it is the button's, and so is a hold (UNDO's opens its list).
   * - On a thing that a press takes, buys or enters (`THING`, `offeredAt`) it opens that one's words, and the next one takes it:
   *   nothing is taken unread. One with no words of its own it leaves alone, and so it does the thing whose word was open: nothing is
   *   taken by the tap that shuts an explanation (asked.ts). One whose press can be taken back a page marks `data-tip-through` (a
   *   card of the hand, which a tap only picks up), and it is pressed at once; so is one whose own words these were.
   * - On an underlined word of something on offer it opens that word's; a second one on the same word ends there.
   *
   * Regression (players of five games by finger, 2026-12-26 to 28): a tap on any control only closed the words, so END TURN, a
   * ware and a stop of the map seemed dead. It was the answer to a popout that let a press through to what lay under it, so
   * that closing a status chip's words pressed END TURN beneath them (DESIGN 1.1); since then it takes its presses itself.
   *
   * A mouse's held chain (rule 5): a press on any explanation of the chain is the chain's; any other closes the whole
   * chain and presses nothing, wherever it lands. A right press closes it and goes on, to hold what it lands on or open
   * the browser's menu there (rule 2). Held down on a thing marked `data-tip-through` and moved, it lifts it: only its
   * click is swallowed. Regression (a player's look, 2026-12-22): with one card's explanation open, a drag of another did
   * nothing at all, by the mouse and by a finger.
   */
  private tapWhilePinned(id: number, e: Event): void {
    const t = elementOf(e.target);
    if (t?.closest(EXPLANATION) != null || t?.closest(`#${TIP_ID}`) != null) return;
    const open = this.open;
    this.hide(id);
    const mouse = (e as Partial<globalThis.PointerEvent>).pointerType === "mouse";
    if (mouse && (e as Partial<globalThis.PointerEvent>).button === 2) return;
    const asked = mouse ? null : (this.asked(e as unknown as PointerAt)?.word ?? null);
    // Its lift opens what it means (`asksWord`).
    if (asked !== null && asked !== open?.from) return;
    if (!mouse && (asked !== null || this.readOn(open, t))) return this.shuts(e);
    const anchor = t?.closest("[data-tip]") ?? null;
    const again = anchor !== null && (anchor === open?.from || anchor === open?.el);
    // A finger's second tap on what a tap only explains ends there: it would open the same words anew.
    if (t?.closest("[data-tip-through]") != null && (mouse || !again || actsOf(anchor))) {
      if (mouse && this.on.win !== null) swallowReleaseClick(this.on.win);
      return;
    }
    if (!mouse && anchor !== null && !again && !actsOf(anchor)) return;
    // The words of the very control under the finger: it has read what the control does, and presses it.
    if (!mouse && again && actsOf(anchor)) return;
    const control = mouse || again ? null : (t?.closest(ACTING) ?? null), thing = control !== null && (isThing(control) || offeredAt(control) !== null);
    if (control !== null && !thing && actsOf(control)) return;
    e.preventDefault();
    e.stopPropagation();
    // A press beside what has the focus takes it away, and this one is swallowed: the control whose words are closed gives it up here.
    // Regression (by finger, 2026-12-24): LAND held to read it, its words closed by a tap beside them, and the page went on
    // showing what that landing would do.
    const has = (this.on.doc as Partial<Document> | null)?.activeElement as HTMLElement | null | undefined;
    if (has != null && open?.from?.closest?.(ACTING)?.contains(has) === true) has.blur();
    if (this.on.win !== null) swallowReleaseClick(this.on.win);
    if (!mouse && !again) this.onlyReads(thing && anchor !== null && control!.contains(anchor));
    // A finger's second tap on a word whose explanation is open: its page (rule 4 by finger), where it stands in nothing
    // that acts and the build holds one.
    if (!mouse && again && open !== null && anchor.hasAttribute("data-term") && anchor.parentElement?.closest(PRESSED_BY) == null) this.wiki(pageOfOpen(open));
  }
  /** The press under way has shut an explanation, and that was all of it: held, it still reads what is under it. */
  private shuts(e: Event): void {
    e.preventDefault();
    e.stopPropagation();
    if (this.on.win !== null) swallowReleaseClick(this.on.win);
    this.onlyReads();
    this.holdOnly();
  }
  /** Whether what `open` explained was a word of the thing on offer that `t` stands in. */
  private readOn(open: Open | null, t: Element | null): boolean {
    const word = open?.from;
    return t !== null && word?.getAttribute?.("data-term") != null && offeredAt(word)?.contains(t) === true;
  }
  /** The word of something on offer that a finger at `at` asks for, and what it means (asked.ts). */
  private asked(at: Pick<PointerAt, "clientX" | "clientY" | "target">): { readonly word: HTMLElement; readonly says: Meaning } | null {
    // Some browsers send a disabled button's press to what it stands in.
    const under = (this.on.doc as Partial<Document> | null)?.elementFromPoint?.(at.clientX, at.clientY) ?? elementOf(at.target ?? null);
    const word = wordAsked(under, at.clientX, at.clientY), says = word === null ? null : this.meaning(word);
    return word === null || says === null ? null : { word, says };
  }
  /** A finger's tap on such a word opens what it means, and is no press on the thing. True where it was one: a hold there is the thing's. */
  private asksWord(e: TouchAt): boolean {
    const { down } = this;
    if (down === null || down.pointerId !== e.pointerId || !this.tapsOpen || this.pressTaken) return false;
    const at = down.timeStamp ?? eventNow();
    if ((e.timeStamp ?? eventNow()) - at >= TIP_PRESS_MS || Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > TIP_SLOP || isGuarded({ x: down.clientX, y: down.clientY, at })) return false;
    const asked = this.asked(down);
    if (asked === null) return false;
    this.down = null;
    this.dropPress();
    // Its click goes nowhere (`released`).
    this.show(this.id(), asked.says.words, asked.word, true, asked.word, { page: asked.says.page, by: "touch" });
    return true;
  }
  /**
   * Whether a hold on `p` opens nothing and its lift is the control's press: the control puts something down in a fight,
   * UNDO can take that back, and its words are its name alone, which says no more than the control itself. Any other hold
   * asks, and its lift does nothing: at a stop, on the map, on what costs something, on the end of a turn.
   *
   * 2026-12-23, as asked. Regression (a run played by finger, 2026-12-23): a card picked up and put down on a place with a
   * slow press was not put down. The place's name opened instead, and the next tap only closed that. Regression (another
   * game by finger, 2026-12-24): since UNDO goes back over a stop's choices too, a finger held on one to ask took it, and its coin
   * was spent. Regression (2026-12-24): a control round a card says what the card says too, and a card laid in a slot, held to
   * read it, was taken back unread.
   */
  private slowPress(p: Press): boolean {
    const key = p.acts && p.only !== true ? (p.from.getAttribute?.("data-action-key") ?? null) : null;
    return key !== null && isNameOnly(p.words()) && cardFaceOf(p.from) === null && this.putsDown(key);
  }
  /** A finger comes to an anchor, which the browser tells from the outermost in and before the press (`onlyReads`). */
  fingerOver(p: Press, pointerId: number): void {
    this.under = { press: p, pointerId };
  }
  /**
   * The finger's press under way presses nothing, for it only shut other words, or came down on a control that had just come up
   * under it (ui/settle.ts): no anchor hears it, and held it reads what is under it all the same; `tapped` too. Regressions
   * (by finger, 2026-12-24): with one sign's words open the hold on another only shut them, and a card laid on a carriage and
   * held at once said nothing, however long the finger stayed.
   */
  onlyReads(tapped = false): void {
    const { down, under } = this;
    if (down === null || under === null || under.pointerId !== down.pointerId || down.target === null || !under.press.from.contains(down.target as Node)) return;
    this.touchDown({ ...under.press, only: true, acts: under.press.acts && !tapped }, down);
    if (!tapped) this.holdOnly();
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
    this.told = this.mute = null;
    // The hold is timed from the press itself, not from when a busy page got round to it (`touchUp` decides by it too).
    // Regression (delve-phone's second player, 2026-12-20): timed from the handler, a finger held 400 ms on a page busy
    // as it landed lifted before the timer ran, read as a tap, and the control under it acted.
    const at = e.timeStamp ?? eventNow();
    const off = whenHeld(at, TIP_PRESS_MS, () => {
      // Nothing opens: the press goes on, and its lift presses the control (`touchUp`).
      if (this.slowPress(p)) return;
      this.pressing = null;
      // The page took the anchor away while the finger held it: it opens none.
      if (!p.from.isConnected) return;
      this.take(p, e.pointerId);
      this.show(p.id, p.words(), p.el, true, p.from);
      if (p.acts && p.untook !== undefined && this.open?.id === p.id) this.told = { id: p.id, pointerId: e.pointerId, at, x: e.clientX, y: e.clientY, untook: p.untook };
    });
    this.pressing = { press: p, ev, pointerId: e.pointerId, x: e.clientX, y: e.clientY, at, off };
  }
  /**
   * The hold told already was none, by the press's own time: its words close. True where it was so.
   *
   * Regression (a new player on a phone, twice, 2026-12-27): on a page busy as the finger set off, a swipe over a list opened the words of the card it began on.
   */
  private untell(e: TouchAt): boolean {
    const { told } = this;
    if (told === null || told.pointerId !== e.pointerId || e.timeStamp === undefined || e.timeStamp - told.at >= TIP_PRESS_MS) return false;
    this.told = null;
    told.untook();
    this.taken = this.heldPress = null;
    this.hide(told.id);
    return true;
  }
  /** A finger moved: past the slop, the press under way is no hold and no tap (touch rule 2). */
  touchMove(e: TouchAt): void {
    const p = this.pressing, m = this.mute, told = this.told;
    if (told !== null && Math.hypot(e.clientX - told.x, e.clientY - told.y) > TIP_SLOP) this.untell(e);
    if (p !== null && p.pointerId === e.pointerId && Math.hypot(e.clientX - p.x, e.clientY - p.y) > TIP_SLOP) this.dropPress();
    if (m !== null && m.pointerId === e.pointerId && Math.hypot(e.clientX - m.x, e.clientY - m.y) > TIP_SLOP) this.mute = null;
  }
  /**
   * A finger lifted: before the hold, on an anchor that only explains, a tap opens its words (touch rule 1); at or past
   * the hold's time from the press, its words open, whether or not its timer has run (a page busy through the hold).
   * The second of two quick taps, once the first put another page under the finger, opens none (ui/click.ts).
   *
   * Where the hold was told already, the lift's own time still decides: a control's tap is its own however late the page
   * hears of it. Its words close and its click goes to it. Regression (a film by finger on a slow machine, 2026-12-23): the
   * lift of a tap on a title's button came later than the `HEAR_MS` the timer waits for it, so the tap opened the button's
   * words and began no run.
   */
  touchUp(e: TouchAt): void {
    const untold = this.untell(e);
    if (this.asksWord(e) || untold) return;
    if (this.told?.pointerId === e.pointerId) this.told = null;
    const p = this.pressing;
    if (p === null || p.pointerId !== e.pointerId) return;
    this.dropPress();
    const held = (e.timeStamp ?? eventNow()) - p.at >= TIP_PRESS_MS;
    if ((p.press.acts || !this.tapsOpen || isGuarded(p)) && !held) return;
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > TIP_SLOP || !p.press.from.isConnected) return;
    if (this.slowPress(p.press)) {
      if (this.on.win !== null) pressAtLift(p.press.from, e, this.on.win);
      return;
    }
    this.take(p.press, e.pointerId);
    this.show(p.press.id, p.press.words(), p.press.el, true, p.press.from);
  }
  /** The press of `pointerId` opened `p`'s words: its anchor takes the release click, until that press is a drag. */
  private take(p: Press, pointerId: number): void {
    p.took();
    this.taken = p.untook === undefined ? null : { pointerId, untook: p.untook };
  }
  /** The press of `pointerId` is over, or a drag: its anchor stops waiting for its click. True where one was. */
  private untake(pointerId: number): boolean {
    const { taken } = this;
    if (taken === null || taken.pointerId !== pointerId) return false;
    taken.untook();
    this.taken = null;
    return true;
  }
  /** The browser took the finger (a scroll, a gesture of its own): the press is over. */
  touchCancel(e: TouchAt): void {
    if (this.down?.pointerId === e.pointerId) this.down = null;
    if (this.pressing?.pointerId === e.pointerId) this.dropPress();
    this.untell(e);
    if (this.told?.pointerId === e.pointerId) this.told = null;
    this.untake(e.pointerId);
    if (this.fingerDown === e.pointerId) this.fingerDown = this.heldPress = this.mute = null;
  }
  /**
   * A finger lifted. Where its press opened the explanation open now, its release's click goes nowhere, wherever it lands:
   * on the anchor, or on the explanation standing under the finger. Regression (the kit's shell-things build,
   * 2026-12-20): a held card's explanation, its upgrades with it, stood over the finger at 800 by 360, and the hold's
   * release pressed its Wiki control.
   *
   * The anchor waits for that click no longer than the touch: a browser sends none after a long one, and what comes next on
   * the anchor is another press. The window's guard takes the click where one does come, and ends at the next press or key.
   * Regression (played by finger and mouse, 2026-12-23): a control held for its words lost the next mouse click on it, and
   * the next Enter or Space.
   *
   * A control with no words has none to open, and is held to ask all the same: some browsers send a long touch's click
   * and some none, and it goes nowhere in any of them (2026-12-24).
   */
  private released(e: TouchAt & { readonly pointerType: string }): void {
    if (e.pointerType === "mouse") return;
    const took = this.untake(e.pointerId), m = this.mute;
    const long = m !== null && m.pointerId === e.pointerId && (e.timeStamp ?? eventNow()) - m.at >= LONG_TOUCH_MS;
    if ((took || long || (this.heldPress !== null && this.heldPress === e.pointerId)) && this.on.win !== null) swallowReleaseClick(this.on.win);
    this.fingerDown = this.heldPress = this.mute = null;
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
    if (this.down?.pointerId === pointerId) this.down = null;
    if (this.pressing?.pointerId === pointerId) this.dropPress();
    if (this.told?.pointerId === pointerId) this.told = null;
    // Its release click goes to no anchor now (ui/drag.ts swallows a lifted press's click). Regression (shell-touch
    // verify, 2026-12-19): a hold that opened a card's words and then dragged it left the card taking the next click, so
    // on a device with a finger and a mouse the card's next mouse click or Enter was lost.
    this.untake(pointerId);
    this.taken = null;
    // Nor does the mouse that carries it open its words on the way.
    this.disarm();
    this.waiting = null;
    this.clear();
  }
  /** Whether a press is under way that may still open words. For tests. */
  get holding(): boolean {
    return this.pressing !== null;
  }
  private dropPress(): void {
    this.pressing?.off();
    this.pressing = null;
  }
  hide(id: number): void {
    if (this.open?.id !== id) return;
    this.clearPin();
    this.open = null;
    this.inner = [];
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
   * What the mouse has just been heard to enter came under it as the page's answer to the mouse's own move (a card of a
   * hand that comes up where its place was pointed at): it waits for no further move. Regression (a look at a hand of
   * sixteen, 2026-12-23): the pointer went at once to the place of a card that stood aside for another; the card came up
   * under it, and its words stayed shut until the mouse moved again.
   */
  cameUp(): void {
    const h = this.waiting === null ? undefined : this.hovered.find((x) => x.id === this.waiting && x.el.isConnected);
    this.waiting = null;
    if (h !== undefined) this.arm(h);
  }
  /**
   * The mouse moves over an anchor it was never heard to enter: the page changed under it while it stood still, and the
   * enter was lost with the element the page took away (React answers the browser's enter only through a leave from the
   * element before, which a removed element never sends). It is entered now, as `hover` does, and its wait starts on the
   * mouse's next move. Regression (the map's fixture, gfx:input tip-open at 1024 by 768): a fight opened under a still
   * pointer, and the Energy tooltip never opened however the mouse moved on it. Another's wait under way gives way to it:
   * only the innermost says that the mouse moves on it. Regression (the kit's look at a train game, 2026-12-23): a card came up
   * under the mouse with one of its words there, and the word said nothing, for the card's own words were waited for.
   */
  movedOn(h: Hover): void {
    if (this.waiting === h.id || this.armed?.id === h.id || this.open?.id === h.id) return;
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
    this.dropLeft(elementOf(e.target ?? null));
    const h = this.waiting === null ? undefined : this.hovered.find((x) => x.id === this.waiting && x.el.isConnected);
    this.waiting = null;
    if (h !== undefined) this.arm(h);
  }
  /**
   * A press: a mouse's closes what is open and what waits to open, until the mouse moves again. Regression (ask
   * T7-tip-press, the second game's slice, 2026-12-11): Work's tooltip stayed open through the whole replay of a Work
   * pressed with a still mouse, over the foes' statuses and the forecast, after 56 of 66 Works at 1024 by 768. On a
   * control that does nothing now, whose words say why (a card that costs more energy than is left), they stay open, or
   * open at once: the press asked. Regression (the kit's look at a train game, 2026-12-22): a click on such a card took
   * its words away and did nothing else. So it is where the press falls on a word of such a card: the card's own words open
   * in place of the word's (a lead's look, 2026-12-23: there it said nothing). What says why where it is pressed
   * (ui/refused.ts) has said it: nothing opens for it, and what is open stays.
   */
  pressed(e: PointerAt & Partial<TouchAt>): void {
    // Every press starts with its tap free to open words (`holdOnly` takes that from it).
    this.tapsOpen = true;
    this.down = e.pointerType === "mouse" || e.pointerId === undefined ? null : { pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY, target: e.target ?? null, ...(e.timeStamp === undefined ? {} : { timeStamp: e.timeStamp }) };
    if (e.pointerType !== "mouse") {
      this.fingerDown = e.pointerId ?? null;
      this.heldPress = null;
      // An anchor under the finger claims the press next (`touchDown`); a card's own presses are its game's.
      const on = elementOf(e.target ?? null)?.closest(CONTROL_ALONE) ?? null;
      this.mute = e.pointerId === undefined || on === null || on.closest("[data-card-uid]") !== null ? null : { pointerId: e.pointerId, x: e.clientX, y: e.clientY, at: e.timeStamp ?? eventNow() };
      return;
    }
    this.last = { x: e.clientX, y: e.clientY };
    this.disarm();
    const on = this.innermost();
    const shut = on !== undefined && (refuses(on.el) || !actsOf(on.el)) ? this.hovered.filter((x) => x.el.isConnected && refuses(x.el)).at(-1) : undefined;
    if (shut !== undefined && !this.hushed) {
      if (saysWhy(shut.el)) this.waiting = this.open === null ? shut.id : null;
      else if (this.open?.id !== shut.id && this.open?.pinned !== true) this.show(shut.id, shut.words(), shut.anchor(), false, shut.el);
      return;
    }
    if (this.open !== null && !this.open.pinned) this.clear();
    this.waiting = on?.id ?? null;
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
    const was = this.hovered.some((x) => x.id === id);
    this.hovered = this.hovered.filter((x) => x.id !== id && x.el.isConnected);
    if (this.open?.pinned !== true) this.hide(id);
    // One that never counted as pointed at leaves the wait of another alone. Regression (a lead's look at a hand,
    // 2026-12-24): the mouse went straight onto a card and stood; the card's face went from under it as the card came up,
    // and what that left took the wait of the card's own words, which stayed shut until the mouse moved again.
    if (!was) return;
    this.disarm();
    const outer = this.hovered.at(-1);
    this.waiting = this.open === null && outer !== undefined ? outer.id : null;
  }
  private arm(h: Hover): void {
    this.disarm();
    // A held explanation stays as it is while the mouse rests elsewhere (rule 2): a hover opens nothing in its place.
    // Nor over a card being dragged.
    if (this.hushed || this.open?.pinned === true || dragging()) return;
    if (h.reduced) this.show(h.id, h.words(), h.anchor(), false, h.el);
    else {
      const timer = setTimeout(() => {
        this.armed = null;
        // The page took the element away while its tooltip waited: it opens none.
        if (h.el.isConnected && this.open?.pinned !== true && !dragging()) this.show(h.id, h.words(), h.anchor(), false, h.el);
      }, h.rests ?? TIP_HOVER_MS);
      this.armed = { id: h.id, timer };
    }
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
   * The mouse moves on `on`: an anchor that holds it neither in itself nor in what it stands its words by (a hand's raised
   * card, drawn elsewhere on the page) has been left, whether or not its leave was heard. The browser sends none where the
   * part of the anchor under the mouse was taken from the page and the mouse then went straight off it. Regression (a lead's
   * look at a hand, 2026-12-23): such an anchor counted as pointed at for good, and its tooltip opened later, when the mouse
   * left another anchor far from it.
   */
  private dropLeft(on: Element | null): void {
    if (on === null) return;
    const holds = (h: Hover): boolean => {
      if (h.el.contains(on)) return true;
      const by = h.anchor();
      return !by.contains(h.el) && by.contains(on);
    };
    const left = this.hovered.filter((h) => h.el.isConnected && !holds(h)).map((h) => h.id);
    if (left.length === 0) return;
    this.hovered = this.hovered.filter((h) => h.el.isConnected && !left.includes(h.id));
    const gone = (id: number | null | undefined): boolean => id != null && left.includes(id);
    if (!gone(this.waiting) && !gone(this.armed?.id) && (this.open?.pinned === true || !gone(this.open?.id))) return;
    // As a leave that was heard (`unhover`): what it opened closes, and an outer one the mouse is still over opens again.
    this.disarm();
    if (this.open?.pinned !== true && gone(this.open?.id)) this.clear();
    this.waiting = this.open === null ? (this.innermost()?.id ?? null) : null;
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
    if (this.armed !== null) clearTimeout(this.armed.timer);
    this.armed = null;
  }
  /**
   * The part of the page that holds the open explanation's anchor scrolled (`over`: whether `el` is in what scrolled).
   * One only shown closes: its anchor went from under the mouse (peek look: one stayed put over Study's grid after the
   * grid scrolled). A held one stays, as rule 2 says, and is laid out again beside its anchor. Regression (the kit,
   * 2026-12-22): the wheel over a deck closed the card held there, and so did the last of a finger's own scroll, which
   * reaches the page after the hold that ended it.
   */
  scrolled(over: (el: HTMLElement) => boolean): void {
    const o = this.open;
    if (o === null || !over(o.el)) return;
    if (!o.pinned) {
      this.clear();
      return;
    }
    this.open = { ...o };
    this.emit();
  }
  /** Closes whatever is open, as a screen change or a press does. */
  clear(): void {
    if (this.open === null) return;
    this.clearPin();
    this.open = null;
    this.inner = [];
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
    if (this.open === null) {
      this.inner = [];
      this.stopIn();
    }
    this.chainNow = this.open === null ? [] : [this.open, ...this.inner];
    for (const l of this.listeners) l();
  }
}

export const tips = new Tips();

/**
 * The wiki page of what an explanation explains: the one it was opened with, else its anchor's: the thing's
 * `data-thing`, the word's term (`data-term`, a status chip's `data-term-of`), the card it is or holds (wiki/pages.ts
 * `cardPage`), else the term its title names whole ("Cracks 2"), else what the game says of that title (game.ts
 * `WikiParts.thingPage`). Null where none is known; whether a press opens it is wiki/pages.ts `opensPage`.
 */
export function pageOfOpen(o: Pick<Open, "page" | "el" | "from" | "words">): string | null {
  if (o.page != null) return o.page;
  const a = o.from ?? o.el;
  const attr = (n: string) => (typeof a.getAttribute === "function" ? a.getAttribute(n) : null);
  const thing = attr("data-thing");
  if (thing !== null) return thing;
  const term = attr("data-term") ?? attr("data-term-of");
  if (term !== null) return `t:${term}`;
  const card = cardFaceOf(a);
  if (card !== null) return cardPage(card.face);
  return thingPageNamed(o.words.title);
}

/** What Tab stops on: links, controls that are not disabled, and anything given a tab index of 0 or more. */
const TABBABLE = "a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), summary, [tabindex]";

/** Whether Tab stops on `el`: it is drawn, not inert, and its tab index is not below 0. */
const tabStop = (el: HTMLElement): boolean => el.tabIndex >= 0 && el.closest("[inert]") === null && el.getClientRects().length > 0;

/** The stops inside `root`, in the page's order. */
const tabStops = (root: Element): HTMLElement[] => [...root.querySelectorAll<HTMLElement>(TABBABLE)].filter(tabStop);

/** The page's first stop after `el`, outside any explanation, or null where it is the last. */
function nextStop(doc: Document, el: Element): HTMLElement | null {
  for (const s of doc.querySelectorAll<HTMLElement>(TABBABLE)) if ((el.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0 && s.closest(EXPLANATION) === null && tabStop(s)) return s;
  return null;
}

/** The element being given focus back by a closing layer (`focusQuietly`), whose focus opens no tooltip. */
let quietFocus: Element | null = null;

/**
 * Gives `el` focus back without opening its tooltip: a closing drawer or panel hands the focus to the control that
 * opened it, and a tooltip opened by that focus would stand over the page the player went back to (ask G2-tip-escape:
 * after Escape closed the settings, the Settings button's tooltip stayed over the third foe's intent).
 */
export function focusQuietly(el: HTMLElement | null, how?: FocusOptions): void {
  if (el === null || typeof el.focus !== "function") return;
  quietFocus = el;
  try {
    el.focus(how);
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
  /**
   * A press that opened the tooltip (a hold, or a tap on words alone) is not also a tap: its click goes nowhere. A mouse's
   * click on an anchor that does nothing else opens its page (rule 6).
   */
  readonly onClickCapture: (e: MouseEvent<HTMLElement>) => void;
  /** The thing's wiki page, where the anchor names it (`useTip`'s `page`; `useThing`). */
  readonly "data-thing"?: string;
  /** A right click holds its explanation (rule 2), and the browser's menu does not open over it. */
  readonly onContextMenu: (e: MouseEvent<HTMLElement>) => void;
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
    onContextMenu: mouse.onContextMenu,
  };
}

/** How an anchor's tooltip opens (`useTip`). */
export type TipOpts = {
  readonly reduced?: boolean;
  readonly focusable?: boolean;
  readonly focusOpens?: boolean;
  /** False: neither the pointer nor the keyboard passing over it opens it, and it is still held open by a right click or a finger. */
  readonly hovers?: boolean;
  /** How long the mouse is on it before it opens, in ms, where that is longer than `TIP_HOVER_MS`: for what is said beside something that is read first. */
  readonly rests?: number;
  readonly anchor?: () => HTMLElement | null;
  /**
   * Whether the anchor acts when tapped (touch rule 2): its words open on a hold, and its tap is its own. False: it only
   * explains, and a tap opens its words (rule 1). Absent: true for a control that is not disabled (a button, a link,
   * `[data-control]`, `[role=button]`), else false (`actsOf`).
   */
  readonly acts?: boolean;
  /**
   * The wiki page of what it explains (`t:<term>`, `c:<card>`, `r:<trophy>`, `e:<foe>`, `u:<rule>`): the anchor carries
   * it as `data-thing`. Absent: an anchor's own `data-thing`, its term or card, or the term its title names (`pageOfOpen`).
   */
  readonly page?: string | null;
};

/** The contextmenu events an anchor inside another has taken already: the innermost under the pointer holds its own. */
const heldBy = new WeakSet<Event>();

/**
 * A right click on an anchor (`el`, the innermost under the pointer that claims the event): its explanation held, and the
 * browser's menu kept shut there. A drag under way keeps its right click (a game that puts a picked-up card down by
 * it); a finger's long press, which also sends one on some phones, holds by the finger's own rule (touch rule 2).
 */
export function holdOnRightClick(e: MouseEvent<HTMLElement>, h: () => Held): void {
  const ne = e.nativeEvent;
  // Taken already: by an anchor inside this one, or by a game's own right click (delve's and beast's peeks, until
  // `GameClient.upgradesOf` stands in for them).
  if (heldBy.has(ne) || e.defaultPrevented || dragging()) return;
  heldBy.add(ne);
  e.preventDefault();
  // Inside an explanation a right click holds nothing more (it is held already), and opens no menu over it.
  if (e.target instanceof Element && e.target.closest(EXPLANATION) !== null) return;
  if (inputKind() === "touch" || (ne as Partial<globalThis.PointerEvent>).pointerType === "touch") return;
  tips.hold(h(), (ne as Partial<globalThis.PointerEvent>).pointerType === "mouse" || (e.detail ?? 0) > 0 || e.button === 2 ? "mouse" : "keys");
}

/** Whether a card is being dragged now (ui/drag.ts hands its store in: this file does not import the drag's). */
let dragging: () => boolean = () => false;
export function setDragging(f: () => boolean): void {
  dragging = f;
}

/** What a click in an anchor lands in that acts: a card, a control. */
const PRESSED_BY = `[data-card], ${ACTING}`;

/**
 * Whether a mouse's click on an anchor goes to its page (rule 6): the anchor is the innermost under the click, acts on
 * no click itself, and stands in nothing that does (a word inside a hand card is the card's to pick up; LN503, the owner
 * could not play a card picked up by a click), nor in what has just said why it takes no press (ui/refused.ts): a click on
 * a thing in a shop that is too dear opened the rules at one of its words (a player's film, 2026-12-23).
 */
export function clickGoesToPage(el: HTMLElement, target: Element, acts?: boolean): boolean {
  if (target.closest("[data-tip]") !== el || saysWhy(target)) return false;
  if (actsOf(el, acts) || el.parentElement?.closest(PRESSED_BY) != null) return false;
  const actor = target.closest(PRESSED_BY);
  return actor === null || actor === el || !el.contains(actor);
}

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
    if (o?.id === id.current && (o.words.title !== words.title || o.words.line !== words.line || o.words.math !== words.math || o.words.extra?.key !== words.extra?.key || o.words.beside?.key !== words.beside?.key || o.words.more?.label !== words.more?.label || o.words.goes?.label !== words.goes?.label || o.words.opens !== words.opens || (o.words.large === undefined) !== (words.large === undefined))) tips.show(o.id, words, o.el, o.pinned, o.from);
  });
  // Its anchor leaves the page: so does its tooltip (ask beast T7-tip-orphan).
  useEffect(() => () => tips.gone(id.current), []);
  const touch = (e: PointerEvent<HTMLElement>): TouchAt => ({ pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY, timeStamp: e.timeStamp });
  // The pointer of the press under way: a mouse's click on an anchor that does nothing else opens its page.
  const by = useRef("");
  const pressOf = (from: HTMLElement): Press => ({ id: id.current, el: opts.anchor?.() ?? from, from, words: () => wordsRef.current, acts: actsOf(from, opts.acts), took: () => void (pressed.current = true), untook: () => void (pressed.current = false) });
  const held = (from: HTMLElement): Held => ({ id: id.current, words: wordsRef.current, el: opts.anchor?.() ?? from, from, page: opts.page ?? null });
  // One with no words of its own to say when it is pointed at still says which of the player's cards it works with.
  const silent = (el: HTMLElement): boolean => opts.hovers === false && worksOn(el) === null;
  return {
    tabIndex: opts.focusable === false ? -1 : 0,
    "data-tip": words.title,
    "data-tip-line": words.line,
    ...(opts.acts === undefined ? {} : { "data-tip-acts": opts.acts ? "true" : "false" }),
    ...(opts.page == null ? {} : { "data-thing": opts.page }),
    ...(open?.id === id.current ? { "aria-describedby": TIP_ID } : {}),
    onPointerEnter: (e) => {
      const el = e.currentTarget;
      if (e.pointerType !== "mouse") return el.closest(EXPLANATION) === null ? tips.fingerOver(pressOf(el), e.pointerId) : undefined;
      if (silent(el)) return;
      tips.hover({ id: id.current, el, words: () => wordsRef.current, anchor: () => opts.anchor?.() ?? el, reduced: opts.reduced === true, ...(opts.rests === undefined ? {} : { rests: opts.rests }) });
    },
    onPointerLeave: (e) => {
      if (e.pointerType !== "mouse") return;
      // A press that goes off it is no click on it, wherever it is let go. Regression (a game's line pulled at and put back,
      // 2026-12-24): the wiki opened over the fight.
      by.current = "";
      tips.unhover(id.current);
    },
    onPointerMove: (e) => {
      if (e.pointerType !== "mouse") return tips.touchMove(touch(e));
      // The innermost anchor under the mouse only: an anchor inside another hears the move first.
      if ((e.target as Element).closest("[data-tip]") !== e.currentTarget) return;
      const el = e.currentTarget;
      if (silent(el)) return;
      tips.movedOn({ id: id.current, el, words: () => wordsRef.current, anchor: () => opts.anchor?.() ?? el, reduced: opts.reduced === true, ...(opts.rests === undefined ? {} : { rests: opts.rests }) });
    },
    onPointerDown: (e) => {
      by.current = e.pointerType;
      // A press inside an explanation is the explanation's (a part of an upgrade's face drawn there claims none).
      if (e.pointerType === "mouse" || e.currentTarget.closest(EXPLANATION) !== null) return;
      pressed.current = false;
      // The innermost anchor on the press's path claims it first; an outer one's claim is refused (Tips.touchDown).
      tips.touchDown(pressOf(e.currentTarget), touch(e), e.nativeEvent);
    },
    onPointerUp: (e) => {
      if (e.pointerType !== "mouse") tips.touchUp(touch(e));
    },
    onPointerCancel: (e) => tips.touchCancel(touch(e)),
    onFocus: (e) => {
      // Focus from the keyboard opens it at once; a click's focus leaves it to the pointer, and focus given back by a
      // closing layer opens nothing (`focusQuietly`).
      if (quietFocus === e.currentTarget) return;
      const el = e.currentTarget;
      if (opts.focusOpens !== false && !silent(el) && el.matches(":focus-visible")) tips.show(id.current, wordsRef.current, opts.anchor?.() ?? el, false, el, { by: "keys" });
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
      // A mouse's click on a thing or a word that does nothing else opens its page (rule 6; the owner, 2026-12-19, LN496:
      // "hovering over something should bring up a tooltip and clicking should bring up the wiki"), where the build
      // holds it; a thing with no page takes the click for nothing.
      if (by.current !== "mouse" || !(e.target instanceof Element) || !clickGoesToPage(e.currentTarget, e.target, opts.acts)) return;
      if (!tips.wiki(pageOfOpen({ page: opts.page ?? null, el: e.currentTarget, from: e.currentTarget, words: wordsRef.current }))) return;
      e.stopPropagation();
      e.preventDefault();
    },
    onContextMenu: (e) => holdOnRightClick(e, () => held(e.currentTarget)),
  };
}

/**
 * A thing on the page with a wiki page (`page`, its id there) and its explanation (`words`): the anchor's handlers, and
 * `data-thing` on it (the kit's contract for things: that is all a game draws for one; GRAMMAR.md).
 */
export const useThing = (page: string | null, words: TipWords, opts: Omit<TipOpts, "page"> = {}): TipProps => useTip(words, { ...opts, page });

/** The term an anchor is (ui/Words.tsx `[data-term]`), whose own popout marks it no more. */
const termOf = (el: HTMLElement | undefined): string | undefined => (typeof el?.getAttribute === "function" ? (el.getAttribute("data-term") ?? undefined) : undefined);

/** The gap between a tooltip and its anchor, and its widest. */
const GAP = 8;
/** The widest a sentence stands, in px at the shell's own size of a tip's letters (`SENTENCE`): larger letters take as much more (`asWide`). */
const WIDTH = 300, SENTENCE = 14;
/** How far from its anchor a tooltip may move to keep off a part of the page: farther, it would not read as its anchor's. */
const ASIDE = 160;
/** The farthest from its anchor it stands where nowhere nearer is clear, so much on from beside it; past that it stands by its anchor, over what is kept clear. */
const FAR = GAP + 2 * ASIDE;
/** The least side of a control in a finger's popout (DESIGN 1.1 sizes: 44 CSS px, a design px on the phone form). */
const TOUCH_MIN = 44;

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
const meets = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/** How much of a part a box lies over, in px². */
const over = (at: Box, c: Box): number => (meets(at, c) ? (Math.min(at.x + at.w, c.x + c.w) - Math.max(at.x, c.x)) * (Math.min(at.y + at.h, c.y + c.h) - Math.max(at.y, c.y)) : 0);
/** What a box hides of parts that are about as large as each other, in px². */
const hides = (at: Box, parts: readonly Box[]): number => parts.reduce((n, c) => n + over(at, c), 0);
/** What it hides of parts of any size: a number wholly under it is lost, a strip off the end of a long row is not. As much as this many px² for the whole of one. */
const WHOLE = 10_000;
const hidesWhole = (at: Box, parts: readonly Box[]): number => parts.reduce((n, c) => n + (WHOLE * over(at, c)) / Math.max(1, c.w * c.h), 0);

/**
 * Where a tooltip `tip` big stands for its anchor in a box `room` big: above it, centred, when there is room, else below;
 * held inside the box. Where that covers a part the game keeps clear (`clear`, `data-tip-clear`: the numbers a hovered
 * card's own forecast changes), it leans to the anchor's left or right, above or below, at the first place that covers
 * none (ask T7-tip-clear: the hand's end cards' tooltips stood over the pen's count and the draw pile they change); beside
 * it before the other of above and below; and where every such place covers one, it moves past that part by the least that
 * shows it, no farther than `ASIDE` from its anchor (a player's notes, 2026-12-22: the tooltip over delve's first two blocks
 * stood on the hero's health and what the foes would leave of it, as she chose where to lay). Where it fits neither above
 * nor below, or is asked to (`beside`), it stands beside the anchor where a side has room.
 *
 * Where no place within reach is clear, it hides the least of those parts (a game's lead, 2026-12-23: on a phone a tip of
 * 300 px lay over the life of whoever plays, with half as much hidden a little to its side).
 *
 * Never on its own anchor for the sake of what is kept clear. Regression (the Beast's first player, shot 0100, 2026-12-22):
 * with the plates kept clear over the hand, the tooltip that says how to play a card stood on that card's words.
 */
export function placeTip(anchor: Box, tip: { readonly w: number; readonly h: number }, room: { readonly w: number; readonly h: number }, clear: readonly Box[] = [], beside = false): { readonly x: number; readonly y: number } {
  const inX = (x: number) => Math.max(GAP, Math.min(room.w - tip.w - GAP, x));
  const inY = (y: number) => Math.max(GAP, Math.min(room.h - tip.h - GAP, y));
  const above = anchor.y - GAP - tip.h;
  const below = anchor.y + anchor.h + GAP;
  // Fitting neither above nor below (a held card's explanation, its upgrades with it, on a phone's short box): beside it,
  // where a side has the room, so the anchor and the finger on it stay in sight.
  if (beside || (above < GAP && below + tip.h > room.h - GAP)) {
    const right = anchor.x + anchor.w + GAP;
    const left = anchor.x - GAP - tip.w;
    const x = right + tip.w <= room.w - GAP ? right : left >= GAP ? left : null;
    if (x !== null) return { x, y: inY(anchor.y + anchor.h / 2 - tip.h / 2) };
  }
  const ys = above >= GAP ? [above, below] : [below, above];
  const xs = [anchor.x + anchor.w / 2 - tip.w / 2, anchor.x + anchor.w - tip.w, anchor.x, anchor.x - tip.w - GAP, anchor.x + anchor.w + GAP];
  const first = { x: inX(xs[0]!), y: inY(ys[0]!) };
  if (clear.length === 0) return first;
  type At = { readonly x: number; readonly y: number };
  const kept = [anchor, ...clear];
  const free = (at: At): boolean => !kept.some((c) => meets({ ...at, w: tip.w, h: tip.h }, c));
  /** The places on those rows and columns that cover neither the anchor nor a part kept clear, in order. */
  const open = (rows: readonly number[], cols: readonly number[]): readonly At[] => rows.flatMap((y) => cols.map((x) => ({ x: inX(x), y: inY(y) }))).filter(free);
  const away = (at: At): number => Math.hypot(Math.max(0, anchor.x - at.x - tip.w, at.x - anchor.x - anchor.w), Math.max(0, anchor.y - at.y - tip.h, at.y - anchor.y - anchor.h));
  const fits = (y: number): boolean => inY(y) === y;
  // Beside the anchor, where a side has the room, before the other of above and below, which would stand over what is
  // next to it: HIGHBALL's words stood over a foe's plate, whose number after the turn it was changing, or over END TURN.
  // Where the other is taken too, a side comes after the places past what is kept clear: beside a card of the hand or a
  // block of a course stands its neighbour.
  const side = [anchor.x - GAP - tip.w, anchor.x + anchor.w + GAP]
    .filter((x) => x >= GAP && x + tip.w <= room.w - GAP)
    .flatMap((x) => [anchor.y + anchor.h / 2 - tip.h / 2, anchor.y, anchor.y + anchor.h - tip.h].map((y) => ({ x, y: inY(y) })))
    .find(free);
  // A thing taller than its words, with no room over it, has them at its side before they lean out under it. Regression (a
  // first-time player, 2026-12-22): the Grey Man's lay over three cards of the hand while the stage beside him was empty.
  if (above < GAP && anchor.h >= tip.h && side !== undefined && !free(first)) return side;
  const near = open(ys.slice(0, 1).filter(fits), xs)[0];
  if (near !== undefined) return near;
  const other = open(ys.slice(1).filter(fits), xs)[0];
  if (other !== undefined) return side ?? other;
  // Past a part is farther than the anchor's own rows: a row between them lies over the anchor's neighbours (the hand).
  const pastRows = clear.flatMap((c) => [c.y - GAP - tip.h, c.y + c.h + GAP]).filter((y) => fits(y) && (y < above || y > below));
  const pastCols = clear.flatMap((c) => [c.x + c.w + GAP, c.x - GAP - tip.w]);
  const past = open([...ys.filter(fits), ...pastRows], [...xs, ...pastCols]).filter((at) => away(at) <= ASIDE);
  // Nowhere by the anchor is clear (a phone's short box, a tall explanation): against the box's edge, or along its top while
  // the anchor is still in the same look, before it stands over what is kept clear. Regression (a player's run,
  // 2026-12-22): a finger held on HIGHBALL opened its words over the foes' plates, whose health after a highball is what
  // the finger was asking. And where that covers one too, past its neighbours, else against the box's nearer side, level with the
  // anchor: a long explanation at 1024 by 768 lay over what the hovered thing would do next, and over the line that
  // opened the fight (a first-time player, 2026-12-22). None of them farther than `FAR`: the words of last-train's lever,
  // with a foe's plate at its left, opened in the far corner of the page (2026-12-23).
  const mid = anchor.y + anchor.h / 2;
  const level = [GAP, room.w - tip.w - GAP]
    .sort((a, b) => Math.abs(a + tip.w / 2 - anchor.x - anchor.w / 2) - Math.abs(b + tip.w / 2 - anchor.x - anchor.w / 2))
    .flatMap((x) => [mid - tip.h / 2, ...clear.flatMap((c) => [c.y + c.h + GAP, c.y - GAP - tip.h])].map((y) => ({ x, y })).sort((a, b) => Math.abs(a.y + tip.h / 2 - mid) - Math.abs(b.y + tip.h / 2 - mid)))
    .find((at) => fits(at.y) && at.y < anchor.y + anchor.h && at.y + tip.h > anchor.y && free(at));
  const farther = [...open([GAP], xs), pastNeighbours(anchor, tip, room, clear), level].find((at) => at != null && away(at) <= FAR);
  const found = [...past].sort((a, b) => away(a) - away(b))[0] ?? side ?? open(ys.filter((y) => !fits(y)), xs)[0] ?? farther;
  if (found != null) return found;
  const least = hidingLeast(anchor, tip, room, [], clear, hidesWhole);
  return least !== null && (meets({ ...first, ...tip }, anchor) || hidesWhole({ ...least, ...tip }, clear) < hidesWhole({ ...first, ...tip }, clear)) ? least : first;
}

/**
 * Where an explanation stands on while another opens from a word in it: where it was, as long as it is whole in the box
 * there; null for one that has no place yet. Regression (on film, 2026-12-23): the card it explained had sunk back
 * into the hand by then, so it was laid anew 30 px lower, the word went from under the pointer, and the one that had just
 * opened shut again though nobody moved.
 */
export const staysAt = (was: { readonly x: number; readonly y: number } | undefined, tip: { readonly w: number; readonly h: number }, room: { readonly w: number; readonly h: number }): { readonly x: number; readonly y: number } | null =>
  was === undefined || was.x < 0 || was.y < 0 || was.x + tip.w > room.w || was.y + tip.h > room.h ? null : { x: was.x, y: was.y };

/**
 * Beside the anchor past its neighbours that are kept clear, the nearer side first: one of several things offered in a row
 * has another on each side (delve's three keepsakes, 2026-12-22). Null where neither side has the room.
 */
function pastNeighbours(anchor: Box, tip: { readonly w: number; readonly h: number }, room: { readonly w: number; readonly h: number }, clear: readonly Box[]): { readonly x: number; readonly y: number } | null {
  const y = Math.max(GAP, Math.min(room.h - tip.h - GAP, anchor.y + anchor.h / 2 - tip.h / 2));
  const met = (x: number): readonly Box[] => clear.filter((c) => meets({ x, y, ...tip }, c));
  let left = anchor.x - GAP - tip.w, right = anchor.x + anchor.w + GAP;
  for (let hit = met(left); hit.length > 0; hit = met(left)) left = Math.min(...hit.map((c) => c.x)) - GAP - tip.w;
  for (let hit = met(right); hit.length > 0; hit = met(right)) right = Math.max(...hit.map((c) => c.x + c.w)) + GAP;
  const sides = [{ x: left, away: anchor.x - left - tip.w }, { x: right, away: right - anchor.x - anchor.w }].filter((s) => s.x >= GAP && s.x + tip.w <= room.w - GAP);
  const near = sides.sort((a, b) => a.away - b.away)[0];
  return near === undefined ? null : { x: near.x, y };
}

/**
 * Where a tooltip that draws a picture (`TipWords.beside`), `top` px down in it, stands: beside its anchor, the picture's
 * top level with the anchor's, at its left where that side has the room, else at its right; null where neither has.
 */
export function placeLevel(anchor: Box, tip: { readonly w: number; readonly h: number }, room: { readonly w: number; readonly h: number }, top: number): { readonly x: number; readonly y: number } | null {
  const x = [anchor.x - GAP - tip.w, anchor.x + anchor.w + GAP].find((at) => at >= GAP && at + tip.w <= room.w - GAP);
  return x === undefined ? null : { x, y: Math.max(GAP, Math.min(room.h - tip.h - GAP, anchor.y - top)) };
}

/**
 * Where the words of a term or a number on a card stand so that nothing of the card is covered (`Skin.tips.cardWord`):
 * beside it, on the side towards the page's middle where that has the room, their foot at `foot` (over the names of the
 * cards beside it) where they are no taller than that; null where neither side has the room. On the side where nothing at
 * all is under them (`clear`, `spare`), where there is one; else lower, by as much as leaves clear what is kept clear.
 */
export function placeOff(card: Box, tip: { readonly w: number; readonly h: number }, room: { readonly w: number; readonly h: number }, foot: number, clear: readonly Box[] = [], spare: readonly Box[] = []): { readonly x: number; readonly y: number } | null {
  const [left, right] = [card.x - GAP - tip.w, card.x + card.w + GAP], inY = (y: number): number => Math.max(GAP, Math.min(room.h - tip.h - GAP, y));
  const sides = (card.x + card.w / 2 > room.w / 2 ? [left, right] : [right, left]).filter((at) => at >= GAP && at + tip.w <= room.w - GAP).map((x) => ({ x, y: inY(foot - tip.h) }));
  const free = (p: { readonly x: number; readonly y: number }, of: readonly Box[]): boolean => !of.some((c) => meets({ ...p, ...tip }, c));
  const lower = sides.flatMap(({ x }) => clear.map((c) => ({ x, y: inY(c.y + c.h + GAP) })).filter((p) => p.y > foot - tip.h && free(p, clear)).sort((a, b) => a.y - b.y).slice(0, 1));
  return sides.find((p) => free(p, [...clear, ...spare])) ?? sides.find((p) => free(p, clear)) ?? lower[0] ?? sides[0] ?? null;
}

/**
 * The attribute of a part of the page a tooltip would rather not cover (`placeSparing`). Parts that carry one name in it
 * weigh alike (`data-tip-spare="stop"`: the stops of a map); one with no name stands alone.
 */
export const TIP_SPARE = "data-tip-spare";

/**
 * Where a tooltip stands on a page with parts it would rather not cover (`spare`, `TIP_SPARE`, those that weigh alike
 * together) beside those it must not (`clear`): clear of them all; else of all but the page's last, and so on; else where
 * `placeTip` has it. Of parts that weigh alike it hides as little as it can before it gives them up. A part its anchor
 * stands in is left out: a card's own words may lie over the hand. Regression (a first-time player, 2026-12-22): what a
 * thing pushes opened under its number, over two cards of the hand, with the stage above it empty.
 */
export function placeSparing(anchor: Box, tip: { readonly w: number; readonly h: number }, room: { readonly w: number; readonly h: number }, clear: readonly Box[], spare: readonly (readonly Box[])[], beside = false): { readonly x: number; readonly y: number } {
  const others = spare.map((alike) => alike.filter((s) => !meets(anchor, s))).filter((alike) => alike.length > 0);
  for (let n = others.length; n > 0; n--) {
    const before = [...clear, ...others.slice(0, n - 1).flat()];
    const last = others[n - 1]!;
    if (last.length > 1 && !beside) {
      const at = hidingLeast(anchor, tip, room, before, last);
      if (at !== null) return at;
      continue;
    }
    const kept = [...before, ...last];
    const at = placeTip(anchor, tip, room, kept, beside);
    if (!kept.some((c) => meets({ ...at, ...tip }, c))) return at;
  }
  return placeTip(anchor, tip, room, clear, beside);
}

/** What a px between a tooltip and its anchor weighs against the px² of spared parts it hides. */
const PER_PX = 26;
/** How far from its anchor a tooltip may stand to hide less of them: farther off it no longer reads as its anchor's. */
const SPARED = 220;

/**
 * Where a tooltip hides the least of many parts that weigh alike, nearer before farther: round its anchor, never on it or
 * on a part kept clear; null where no such place is. Regression (last-train's act map, 2026-12-23): a stop's words stood on
 * one to four of the stops it was being compared with, for every place by one of them is over another.
 */
function hidingLeast(anchor: Box, tip: { readonly w: number; readonly h: number }, room: { readonly w: number; readonly h: number }, clear: readonly Box[], spare: readonly Box[], hidden = hides, reach = SPARED): { readonly x: number; readonly y: number } | null {
  const kept = [anchor, ...clear];
  const cols = [anchor.x + anchor.w / 2 - tip.w / 2, anchor.x, anchor.x + anchor.w - tip.w];
  const rows = [anchor.y - GAP - tip.h, anchor.y + anchor.h + GAP, anchor.y + anchor.h / 2 - tip.h / 2, anchor.y, anchor.y + anchor.h - tip.h];
  for (const c of [...kept, ...spare]) {
    cols.push(c.x - GAP - tip.w, c.x + c.w + GAP);
    rows.push(c.y - GAP - tip.h, c.y + c.h + GAP);
  }
  const xs = [...new Set(cols)].filter((x) => x >= GAP && x + tip.w <= room.w - GAP);
  const ys = [...new Set(rows)].filter((y) => y >= GAP && y + tip.h <= room.h - GAP);
  let best: { readonly x: number; readonly y: number; readonly cost: number } | null = null;
  for (const x of xs)
    for (const y of ys) {
      const away = Math.hypot(Math.max(0, anchor.x - x - tip.w, x - anchor.x - anchor.w), Math.max(0, anchor.y - y - tip.h, y - anchor.y - anchor.h));
      const at = { x, y, w: tip.w, h: tip.h };
      if (away > reach || kept.some((c) => meets(at, c))) continue;
      const cost = hidden(at, spare) + PER_PX * away;
      if (best === null || cost < best.cost) best = { x, y, cost };
    }
  return best === null ? null : { x: best.x, y: best.y };
}

/**
 * One of several things offered beside each other, a card of a reward or a ware: every tooltip is kept clear of it, and
 * the one of anything in it takes the whole of it as its anchor, so none lies on what is being compared (as asked,
 * 2026-12-24: the words of a sign on one offered card lay over its picture and over the next card's).
 */
export const TIP_OFFER = { "data-tip-clear": "offer" } as const;

/** The thing offered that `el` is in, or is (`TIP_OFFER`); null where it is of none. */
const offerOf = (el: Element): Element | null => el.closest('[data-tip-clear="offer"]');

/**
 * Where the words of a thing offered (`anchor`) stand: over it or at the end of its row, as near as they can, on no
 * other one (`clear`) and on the least of what is spared; else under it; else at the nearest free place however far off, for
 * their title says whose they are.
 */
export function placeOffered(anchor: Box, tip: { readonly w: number; readonly h: number }, room: { readonly w: number; readonly h: number }, clear: readonly Box[], spare: readonly (readonly Box[])[]): { readonly x: number; readonly y: number } {
  const under = { x: 0, y: anchor.y + anchor.h, w: room.w, h: room.h };
  const by = (kept: readonly Box[], reach?: number) => hidingLeast(anchor, tip, room, kept, spare.flat(), hides, reach);
  return by([...clear, under]) ?? by(clear) ?? by(clear, Infinity) ?? placeTip(anchor, tip, room, clear);
}

/** The attribute of each of a few things weighed against each other whose words stand on the thing itself and not on the next of them (`placeOn`). */
export const TIP_ON = "data-tip-on";

/**
 * Where the tooltip of one that says `TIP_ON` stands: on it, moved aside by the least that leaves the others in sight, and
 * where it is wider than the room between them, as much over the one as over the other. Regression (played by thumb at 844 by
 * 390, 2026-12-24): what a held card would be upgraded lay over the whole of the next card, so no two could be compared.
 */
export function placeOn(anchor: Box, tip: { readonly w: number; readonly h: number }, room: { readonly w: number; readonly h: number }, others: readonly Box[]): { readonly x: number; readonly y: number } {
  const held = (x: number, lo: number, hi: number): number => (lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, x))), mid = anchor.x + anchor.w / 2;
  const level = others.filter((o) => o.y < anchor.y + anchor.h && anchor.y < o.y + o.h);
  const from = Math.max(GAP, ...level.filter((o) => o.x + o.w / 2 < mid).map((o) => o.x + o.w)), to = Math.min(room.w - GAP, ...level.filter((o) => o.x + o.w / 2 > mid).map((o) => o.x));
  return { x: held(held(mid - tip.w / 2, from, to - tip.w), GAP, room.w - tip.w - GAP), y: held(anchor.y + anchor.h / 2 - tip.h / 2, GAP, room.h - tip.h - GAP) };
}

/**
 * The attribute of a part of the page that says where the words of what is in it stand (`placeAt`): `"side"`, beside it at its
 * own top, left of it before right; `"foot 552"`, over what they explain with their foot at that height of the page, in design
 * px, for what lies under that, and `"foot 552 10 390"` between those two as well. Where that is taken they stand as any others do,
 * unless they would hide more of what is kept clear there than between those two, or at the page's foot (`placeLeast`).
 */
export const TIP_STANDS = "data-tip-stands";

/** Where the words of `anchor` stand in a part `part` that says it (`TIP_STANDS`): never on the anchor, nor on a part kept clear; null where that leaves no place, or it says none. */
export function placeAt(says: string | null, anchor: Box, part: Box, tip: { readonly w: number; readonly h: number }, room: { readonly w: number; readonly h: number }, clear: readonly Box[] = []): { readonly x: number; readonly y: number } | null {
  const [way, ...at] = (says ?? "").split(" "), n = at.map(Number), kept = [anchor, ...clear];
  const free = (p: { readonly x: number; readonly y: number }): boolean => p.x >= GAP && p.x + tip.w <= room.w - GAP && p.y >= GAP && p.y + tip.h <= room.h - GAP && !kept.some((c) => meets({ ...p, w: tip.w, h: tip.h }, c));
  if (way === "side") {
    // At its top, else as little lower as leaves clear what is beside it there.
    const inY = (y: number): number => Math.max(GAP, Math.min(room.h - tip.h - GAP, y)), ys = [part.y, ...clear.map((c) => c.y + c.h + GAP).filter((y) => y > part.y && y < part.y + Math.max(part.h, tip.h)).sort((a, b) => a - b)].map(inY);
    return [part.x - GAP - tip.w, part.x + part.w + GAP].flatMap((x) => ys.map((y) => ({ x, y }))).find((p) => free(p) && !meets({ ...p, ...tip }, part)) ?? null;
  }
  // Over what lies under that height; what stands higher has room round it.
  if (way !== "foot" || n[0] === undefined || n.some(Number.isNaN) || anchor.y < n[0] - GAP) return null;
  const from = n[1] ?? GAP, to = (n[2] ?? room.w - GAP) - tip.w, y = Math.max(GAP, n[0] - tip.h), mid = anchor.x + anchor.w / 2 - tip.w / 2;
  // Over it; else to a side by the least that leaves clear what is.
  const xs = [mid, ...kept.flatMap((c) => [c.x - GAP - tip.w, c.x + c.w + GAP])].map((x) => Math.max(from, Math.min(to, x))).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid));
  return xs.map((x) => ({ x, y })).find(free) ?? null;
}

/**
 * Of `other` and the best places between the two a part says (`"foot 552 10 390"`), the one that hides least of what is kept clear: words too
 * tall for the room over that height stand on what lies under it there, sooner than on what she weighs them against, and at the page's own foot
 * where that hides less by more than a tenth of a part. Regression (2026-12-24, on a phone, a finger held on RIDE ON): its explanation lay over
 * two of the three LANDs and the bars, and by a place's own thing over the price of landing on that.
 */
export function placeLeast(says: string | null, anchor: Box, tip: { readonly w: number; readonly h: number }, room: { readonly w: number; readonly h: number }, clear: readonly Box[], other: { readonly x: number; readonly y: number }): { readonly x: number; readonly y: number } {
  const [way, foot, from, to] = (says ?? "").split(" ").map((x, i) => (i === 0 ? x : Number(x))) as [string, number?, number?, number?];
  if (way !== "foot" || foot === undefined || from === undefined || to === undefined || anchor.y < foot - GAP) return other;
  const y = Math.max(GAP, Math.min(foot, room.h - GAP) - tip.h), low = Math.max(GAP, room.h - GAP - tip.h), mid = anchor.x + anchor.w / 2 - tip.w / 2;
  const weigh = (at: { readonly x: number; readonly y: number }): number => hidesWhole({ ...at, ...tip }, clear) + (meets({ ...at, ...tip }, anchor) ? WHOLE : 0) + (at.y === low && low !== y ? WHOLE / 10 : 0);
  const xs = [mid, ...[anchor, ...clear].flatMap((c) => [c.x - GAP - tip.w, c.x + c.w + GAP])].map((x) => Math.max(from, Math.min(to - tip.w, x))), near = [y, low].flatMap((top) => xs.map((x) => ({ x, y: top })));
  return near.reduce((a, b) => (weigh(b) < weigh(a) ? b : a), other);
}

/** The attribute of a page of things to choose from, each a control: what a finger holds open on it stands on none of the others (`placeAmong`). */
export const TIP_AMONG = "data-tip-among";

/**
 * Where an explanation stands on a page of choices (`TIP_AMONG`): where it would (`at`), while that is on none of the others
 * (`choices`); else by its anchor clear of them all, or on the anchor itself, which is the one she holds (`onto`: not on a
 * card, whose words are read with it); else where it hides the least of them. Regression (played by thumb, 2026-12-24): the
 * words of a Rest lay over the way to fix a card, and the tap that was meant for that one fell on the explanation's WIKI.
 */
export function placeAmong(anchor: Box, tip: { readonly w: number; readonly h: number }, room: { readonly w: number; readonly h: number }, clear: readonly Box[], choices: readonly Box[], at: { readonly x: number; readonly y: number }, onto = true): { readonly x: number; readonly y: number } {
  if (!choices.some((c) => meets({ ...at, ...tip }, c))) return at;
  const kept = [...clear, ...choices], held = (v: number, most: number): number => Math.max(GAP, Math.min(most - GAP, v));
  const past = [anchor, ...kept];
  const xs = [anchor.x + anchor.w / 2 - tip.w / 2, anchor.x, anchor.x + anchor.w - tip.w, ...past.flatMap((c) => [c.x - GAP - tip.w, c.x + c.w + GAP])].map((x) => held(x, room.w - tip.w));
  const ys = [anchor.y + anchor.h / 2 - tip.h / 2, anchor.y, anchor.y + anchor.h - tip.h, ...past.flatMap((c) => [c.y - GAP - tip.h, c.y + c.h + GAP])].map((y) => held(y, room.h - tip.h));
  const weigh = (p: { readonly x: number; readonly y: number }): number => {
    const box = { ...p, ...tip }, hidden = hidesWhole(box, kept);
    const away = Math.hypot(Math.max(0, anchor.x - p.x - tip.w, p.x - anchor.x - anchor.w), Math.max(0, anchor.y - p.y - tip.h, p.y - anchor.y - anchor.h));
    // All of the anchor weighs as much as standing 200 px off it, and the least of another choice more than either; farther than `FAR` it is no place by it.
    return away > FAR ? Infinity : (hidden === 0 ? 0 : 100 * WHOLE + 10 * hidden) + hidesWhole(box, [anchor]) * (onto ? 0.2 : 10) + 10 * away;
  };
  return xs.flatMap((x) => ys.map((y) => ({ x, y }))).reduce((a, b) => (weigh(b) < weigh(a) ? b : a), at);
}

/** The attribute of an anchor whose tooltip stands over it, clear of every part kept clear, or waits (`placeOver`). */
export const TIP_OVER = "data-tip-over";

/**
 * Where the tooltip of an anchor that says `TIP_OVER` stands: over it, past what is kept clear there, as near as it can;
 * else against the box's left or right edge, no lower than the anchor's foot; null where each of those would cover the
 * anchor or a part kept clear, so that the words wait. For a target while a card is held: what the player weighs then is
 * the numbers on the page. Regression (a first-time player, 2026-12-22): with a card held over a thing, its words stood on
 * what the card would do to it, on the next thing's numbers and on END TURN.
 */
export function placeOver(anchor: Box, tip: { readonly w: number; readonly h: number }, room: { readonly w: number; readonly h: number }, clear: readonly Box[] = []): { readonly x: number; readonly y: number } | null {
  type At = { readonly x: number; readonly y: number };
  const kept = [anchor, ...clear];
  const low = anchor.y + anchor.h - tip.h;
  const free = (at: At): boolean => at.x >= GAP && at.x + tip.w <= room.w - GAP && at.y >= GAP && at.y <= low && !kept.some((c) => meets({ ...at, w: tip.w, h: tip.h }, c));
  const inX = (x: number) => Math.max(GAP, Math.min(room.w - tip.w - GAP, x));
  const mid = anchor.x + anchor.w / 2;
  const rows = kept.map((c) => c.y - GAP - tip.h).filter((y) => y <= anchor.y - GAP - tip.h);
  const cols = [mid - tip.w / 2, ...kept.flatMap((c) => [c.x + c.w + GAP, c.x - GAP - tip.w])].map(inX);
  const off = (at: At): number => Math.hypot(at.x + tip.w / 2 - mid, anchor.y - at.y - tip.h);
  const near = (at: At): boolean => at.x - ASIDE < mid && mid < at.x + tip.w + ASIDE;
  const over = rows.flatMap((y) => cols.map((x) => ({ x, y }))).filter((at) => near(at) && free(at));
  if (over.length > 0) return over.sort((a, b) => off(a) - off(b))[0]!;
  const edges = [GAP, room.w - tip.w - GAP].sort((a, b) => Math.abs(a + tip.w / 2 - mid) - Math.abs(b + tip.w / 2 - mid));
  const heights = [...rows, GAP, ...kept.map((c) => c.y + c.h + GAP), low].sort((a, b) => a - b);
  return edges.flatMap((x) => heights.map((y) => ({ x, y }))).find(free) ?? null;
}

/**
 * Where an explanation opened inside another stands (rule 3): beside the one it opened from (`prev`), level with the word
 * that opened it (`word`), so neither covers the other where the box allows: right, then left, then below, then above;
 * held inside the box. Where every side covers one before it (`clear`), the first that leaves the word in sight.
 */
export function placeBeside(prev: Box, word: Box, tip: { readonly w: number; readonly h: number }, room: { readonly w: number; readonly h: number }, clear: readonly Box[] = []): { readonly x: number; readonly y: number } {
  const inX = (x: number) => Math.max(GAP, Math.min(room.w - tip.w - GAP, x));
  const inY = (y: number) => Math.max(GAP, Math.min(room.h - tip.h - GAP, y));
  const level = word.y - 7;
  const sides = [
    { x: prev.x + prev.w + GAP, y: level },
    { x: prev.x - GAP - tip.w, y: level },
    { x: word.x, y: prev.y + prev.h + GAP },
    { x: word.x, y: prev.y - GAP - tip.h },
  ].map((p) => ({ x: inX(p.x), y: inY(p.y) }));
  const box = (p: { readonly x: number; readonly y: number }): Box => ({ ...p, w: tip.w, h: tip.h });
  return sides.find((p) => !meets(box(p), word) && !clear.some((c) => meets(box(p), c))) ?? sides.find((p) => !meets(box(p), word)) ?? sides[0]!;
}

/** A held explanation's mark: a pin, so a player learns it stays (rule 2). */
function PinMark() {
  return (
    <svg data-held-mark="" role="img" aria-label="Held" viewBox="0 0 14 14" style={{ flex: "none", marginTop: 4, width: "var(--fs-sm)", height: "var(--fs-sm)" }}>
      <path d="M5 1h4l-.5 4 2.5 2.5H3L5.5 5zM7 7.5V13" style={{ fill: "currentColor", stroke: "currentColor", strokeWidth: 1.2, strokeLinejoin: "round" }} />
    </svg>
  );
}

/** The words an explanation says that are not its own sentence: a card's upgrade caption, the hold key's hint. */
export const EXPLAIN_WORDS = {
  wiki: "Wiki",
  noUpgrade: "No further upgrade.",
  once: "Once",
  upgraded: "upgraded",
  upgrades: "Upgrades",
  holdBefore: "Press",
  holdAfter: "to hold it.",
  holdMouse: "Right-click to keep this open.",
} as const;

/**
 * Whether the mouse has held an explanation on this device yet: until it has, a hover whose words are marked says how
 * to reach them, and after that no hover says it again. Regression (Beast's first player, 2026-12-22): he saw marked
 * words in a tooltip and moved to them, and it went away; nothing on the page said a right click holds it (LN536).
 */
const heldKey = (ns: Namespace): string => storageKey(ns, "held");
let heldHere = false;
function hasHeld(store: { deviceStore(): KeyValueStore | null; readonly game: { readonly ns: Namespace } } | null): boolean {
  const storage = store?.deviceStore() ?? null;
  // A frame, a test and a browser that keeps nothing: it could never be told for the last time.
  if (heldHere || store === null || storage === null) return true;
  try {
    return storage.getItem(heldKey(store.game.ns)) === "1";
  } catch {
    return false;
  }
}

/**
 * Whether a hover on `el` may say that a right click keeps it open: only where one does (`RIGHT_CLICK`), and not in the
 * run's bar, whose numbers are each said whole in a sentence or two (as asked, 2026-12-23). Regression (as asked,
 * 2026-12-24): it stood under the words on an offered card, whose right click opens the better card and closes them.
 */
const mayTeach = (el: Element): boolean =>
  puttingBack === 0 && el.getAttribute(RIGHT_CLICK) !== "outer" && el.closest(`[data-region="run-bar"], [${RIGHT_CLICK}="taken"]`) === null && el.querySelectorAll(`[${RIGHT_CLICK}="taken"]`).length === 0;

/** How many explanations a mouse opens on a page before how to hold one has been said often enough, though none was held. */
const SAID_ENOUGH = 12;

/**
 * Remembers the first explanation the mouse holds, as it is held, and one who has read a dozen and held none, as the last
 * of them closes (`TipLayer`, for its life). A store that refuses is remembered for this page alone.
 */
export function rememberHeld(store: { deviceStore(): KeyValueStore | null; readonly game: { readonly ns: Namespace } }): () => void {
  let [said, open]: [number, string | null] = [0, null];
  return tips.subscribe(() => {
    const first = tips.chain()[0];
    if (heldHere) return;
    const id = first === undefined ? null : String(first.id);
    if (id !== null && id !== open && first?.by === "mouse") said++;
    open = id;
    const holds = first?.pinned === true && first.by === "mouse";
    if (!holds && !(id === null && said >= SAID_ENOUGH)) return;
    heldHere = true;
    try {
      store.deviceStore()?.setItem(heldKey(store.game.ns), "1");
    } catch {
      // Kept for this page only.
    }
  });
}

type FaceSize = { readonly w: number; readonly h: number };
type FaceSizes = readonly [FaceSize, ...FaceSize[]];
/** The sizes an upgrade's face is drawn at in an explanation, the least first: it takes the first its words stand in at 12 px or more (`PHONE.rules`). */
const UPGRADE_FACE: { readonly desk: FaceSizes; readonly phone: FaceSizes } = {
  desk: [{ w: 120, h: 168 }, { w: 144, h: 202 }, { w: 168, h: 235 }, { w: 192, h: 269 }, { w: 216, h: 302 }],
  phone: [{ w: 96, h: 134 }, { w: 120, h: 168 }, { w: 144, h: 202 }],
};
/**
 * The sizes for this form. On a desk the game's own (`CardSlots.upgrade`), else from the card's own width there on
 * (`wide`, in px of the page's design), so the card and what it becomes are read at one size. Regression (LN528,
 * 2026-12-22): beside cards offered at 188 and 152 px two games' upgrades stood at 120, half of them in 11 px words.
 * `large`: a phone's hand draws the card itself large beside it, and the one it becomes is read with it: at its largest.
 */
export function faceSizes(phone: boolean, own: FaceSize | undefined, wide = 0, large = false): FaceSizes {
  if (phone) return large ? [UPGRADE_FACE.phone[2]!] : UPGRADE_FACE.phone;
  if (own !== undefined) return [own];
  const all = UPGRADE_FACE.desk;
  const w = Math.round(Math.max(all[0].w, Math.min(all[all.length - 1]!.w, wide)));
  return [{ w, h: Math.round(w * 1.4) }, ...all.filter((s) => s.w > w)];
}

/**
 * The size a held card's upgrades are laid out at, and what asks for the next larger one: undefined at the largest.
 * `drawn`: how much larger they are drawn from there, to stand as the card itself does (`CardSlots.upgrade`); null for a
 * game that leaves them to the shell.
 */
export type Faces = { readonly at: number; readonly size: FaceSize; readonly drawn: number | null; readonly larger: (() => void) | undefined; /** Each says its pluses alone (`CardSlots.upgradePlus`). */ readonly plus?: boolean };

/** How many times `own` a card `wide` screen px wide stands at, on a page drawn at `scale`: never less than once. */
export const drawnAs = (own: { readonly w: number }, wide: number, scale: number): number => (wide > 0 && scale > 0 ? Math.max(1, wide / scale / own.w) : 1);

/** The letters a card is printed in where it stands: a page's button lends its own to what is in it, and an explanation is in none. */
function lettersOf(card: Element): CSSProperties {
  if (typeof getComputedStyle !== "function") return {};
  const { fontFamily, letterSpacing } = getComputedStyle(card.querySelector("[data-words=rules]") ?? card);
  return { fontFamily, letterSpacing };
}

/** Upgrades in order, each against the card before it, so its face marks what is new on it, where the game has not said against what itself. */
export const against = (card: CardFace, ups: readonly CardFace[]): readonly CardFace[] =>
  ups.map((u, i) => {
    const before = ups[i - 1] ?? card;
    return u.was !== undefined ? u : { ...u, was: { text: before.text, cost: before.cost, ...(before.first === undefined ? {} : { first: before.first }), of: before } };
  });

/**
 * A card's upgrades in a row, all at the least size that holds every one's words whole; many tiers scroll inside the
 * explanation, sideways, and a swipe up or down on them scrolls the explanation itself. Regression (LN528, 2026-12-22):
 * on a phone each stood at 96 by 134 whatever it said, and the last lines of one game's longer cards, a third of them, were
 * cut off inside the face with no way to read them. Regression (a stranger's look by finger, 2026-12-24): the row, as wide as
 * the explanation, took a finger sideways alone, so a swipe begun on its lower half moved nothing, and what lay under its
 * foot was never seen. Nor does the row scroll up and down in itself (`hidden`): what a game's card hangs below its foot, a
 * wheel say, gave it a few px of that, and the swipe ended in them. The padding holds it.
 */
export function UpgradeFaces(props: { readonly ups: readonly CardFace[]; readonly faces: Faces; readonly letters: CSSProperties }) {
  const { size } = props.faces;
  const drawn = props.faces.drawn ?? 1;
  return (
    <div data-upgrade-faces="" style={{ display: "flex", gap: 8, overflow: "auto hidden", overscrollBehaviorX: "contain", touchAction: "pan-x pan-y", paddingBottom: 8, ...props.letters }}>
      {props.ups.map((u, i) => (
        <div key={i} data-upgrade={i + 1} style={{ flex: "none", ...(drawn === 1 ? {} : { width: size.w * drawn, height: size.h * drawn }) }}>
          <div style={drawn === 1 ? undefined : { width: size.w, height: size.h, transform: `scale(${drawn})`, transformOrigin: "0 0" }}>
            <Card face={u} w={size.w} h={size.h} tips kindWord={props.faces.drawn !== null} onCut={props.faces.larger} readAt={PHONE.rules} {...(props.faces.plus === true ? { reads: { title: "" } } : {})} />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * A card's part of its explanation: its own words (where the explanation is not already its words alone, and the face does not say them in words: `CardFace.first`) and, held, its
 * upgrades, each drawn as the card it becomes, in order, from the game's pack (`GameClient.upgradesOf`), or "No further
 * upgrade." for a card at its top (rule 7). One explanation a card: never a second beside it.
 */
function CardSection(props: { /** One part of it, where a slip has the two beside each other (`Skin.tips.slip`). */ readonly part?: "words" | "faces"; readonly face: CardFace; readonly ups: readonly CardFace[] | null; readonly words: boolean; readonly phone: boolean; readonly faces: Faces; readonly letters: CSSProperties }) {
  const { ups, part } = props, px = useTextPx();
  // Regression (newcomers to two games, by finger, 2026-12-27): beside the words of a card held on a phone stood a second one, better
  // and with a + to its name, and no word over it: "which one do I get?"
  const words = useContext(StoreContext)?.game.words;
  const upgrades = ups !== null && ups.length > 0 && (
    <div data-upgrades="" style={{ marginTop: part === "faces" ? 4 : 6 }}>
      <div className="small" style={{ fontSize: props.phone ? asText(PHONE.text) : HINT, lineHeight: 1.2, marginBottom: 4, textTransform: "uppercase", letterSpacing: "var(--track-display)" }}>
        {ups.length === 1 ? `${EXPLAIN_WORDS.once} ${words?.upgraded ?? EXPLAIN_WORDS.upgraded}` : EXPLAIN_WORDS.upgrades}
      </div>
      <UpgradeFaces key={props.faces.at} ups={ups} faces={props.faces} letters={props.letters} />
    </div>
  );
  if (part === "faces") return upgrades;
  return (
    <div data-explain-card={props.face.title} style={{ marginTop: 4 }}>
      {props.words && wordsOf(props.face) !== "" && (
        <div data-explain-words="" style={{ fontSize: props.phone ? asText(PHONE.rules + 1) : "var(--fs-sm)", lineHeight: "var(--lh-body)" }}>
          <RulesText text={wordsOf(props.face)} size={px(props.phone ? PHONE.rules + 1 : METRICS.deskSize.sm)} tips={true} names="after" />
        </div>
      )}
      {ups?.length === 0 && (
        <div data-upgrades="" data-upgrades-none="" style={{ marginTop: 6, fontSize: "var(--fs-sm)", fontStyle: "italic" }}>
          {EXPLAIN_WORDS.noUpgrade}
        </div>
      )}
      {part === undefined && upgrades}
    </div>
  );
}

/** An explanation's room inside its edge. */
const PAD = { y: 7, x: 10 } as const;
/** A slip's edge has none: its band and its body keep their own. */
const NO_PAD = { y: 0, x: 0 } as const;
/** What a note says of itself (that it can be held, that what follows are upgrades), smaller than what it is about. */
const HINT = `min(var(--fs-xs), ${asText(14)})`;
/**
 * How far past its foot a held explanation may reach with nothing to read there: a marked word on its last line is 14 px
 * deeper to a finger than its letters (Words.tsx, `.kw-in`), and `PAD.y` holds half of that. A line is 17 px at the least.
 */
const REACH = 10;
/**
 * Whether a held explanation has more below its foot than shows. Regression (on a phone, 2026-12-24): at 4 px a
 * marked word on the last line counted as more, so "Tap a card, then this block, to lay it" lay under the fade.
 */
export const moreUnder = (el: Pick<HTMLElement, "scrollHeight" | "scrollTop" | "clientHeight">): boolean => el.scrollHeight - el.scrollTop - el.clientHeight > REACH;

/** How tall the fade at a held explanation's foot is: its last line's height. */
const FADE_H = 26;
const FADE = `linear-gradient(to top, black ${PAD.y}px, transparent)`;

/**
 * The last line of a held explanation fades out where more is below it, and nothing else says so (2026-12-23, as asked);
 * so does the way back's list (ui/WayBack.tsx). It is the last thing in the box that scrolls, whose inner edge is `pad`.
 * Regression (a game's first act played by finger at 844 by 390, 2026-12-23): a foe's words ended at the window's foot on
 * a whole line, and read as all there was. The fade is the explanation's own ground, whatever a game's skin makes of it.
 */
export function FootFades({ pad = PAD }: { readonly pad?: { readonly x: number; readonly y: number } }): ReactNode {
  const foot = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  const read = () => {
    const box = foot.current?.parentElement;
    if (box != null) setMore(moreUnder(box));
  };
  // Any render may have changed what it says; a scroll changes only what shows.
  useLayoutEffect(read);
  useEffect(() => {
    const box = foot.current?.parentElement;
    box?.addEventListener("scroll", read, { passive: true });
    return () => box?.removeEventListener("scroll", read);
  }, []);
  return (
    <div ref={foot} aria-hidden="true" style={{ position: "sticky", bottom: -pad.y, height: 0, background: "inherit", pointerEvents: "none" }}>
      {more && <div data-tip-fades="" style={{ position: "absolute", left: -pad.x, right: -pad.x, bottom: 0, height: FADE_H, background: "inherit", WebkitMaskImage: FADE, maskImage: FADE }} />}
    </div>
  );
}

/** A held explanation's head: its title, and its controls at the far side. */
const HEAD: CSSProperties = { display: "flex", alignItems: "flex-start", gap: 6 };
/**
 * A finger's: it stays while the words scroll under it, so the way to the page and the way out are always in reach. What
 * sticks in a scroller rests inside the scroller's padding, so its top is as far above that: at 0 it lay on the first line.
 */
const FINGER_HEAD: CSSProperties = { ...HEAD, flexWrap: "wrap", position: "sticky", top: -PAD.y, zIndex: 1, margin: `-${PAD.y}px -${PAD.x}px 0`, padding: `${PAD.y}px ${PAD.x}px 0`, background: "inherit" };
/** Its title breaks between words only: as wide as its longest, and then all the room its controls leave. */
const FINGER_TITLE: CSSProperties = { flex: "1 0 min-content", maxWidth: "100%", paddingTop: 6 };

/** A width for words, `px` at a sentence of `SENTENCE`: it grows with the letters of the game's tips, so a line holds as many words. */
const asWide = (px: number): string => `calc(var(--fs-sm) * ${px} / ${SENTENCE})`;
/** The widest an explanation stands: a held card's shows its upgrades' faces side by side, up to three, at the size they are drawn; a list's as wide as it asks (`TipExtra`). */
const widthFor = (ups: number, faceW: number, wide = 0): string => {
  const words = asWide(Math.max(WIDTH, wide));
  return ups === 0 ? words : `max(${Math.min(ups, 3) * (faceW + 8) - 8 + 24}px, ${words})`;
};

/**
 * How wide a card's words stand on a phone with what the card becomes at their right, px at the shell's own size of a tip's
 * letters: the two are no wider than the page beside the middle one of three cards offered at 844.
 */
const WORDS_ASIDE = 220;
/** What is between the two, and the edge and room round them. */
const ASIDE_GAP = 12, ASIDE_EDGE = 24;

/** What the game says a card becomes, tier by tier; null where it cannot say, and with no game on the page. */
const upgradesOf = (store: ContextType<typeof StoreContext>, face: CardFace): readonly CardFace[] | null => store?.game.upgradesOf?.(face, store.getSnapshot().model) ?? null;

/**
 * One explanation of the chain: its words, its words' own words marked (inside a held one, each opens its own: rule 3),
 * a card's part (rule 7), and, held, its mark, its close mark, its way to the wiki (rule 4) and on a phone a way back.
 */
function Explanation(props: {
  readonly open: Open;
  readonly place: { readonly x: number; readonly y: number } | null;
  readonly box: (el: HTMLDivElement | null) => void;
  readonly phone: boolean;
  readonly input: InputKind;
  readonly back: boolean;
  readonly closes: boolean;
  /** The player has not yet held one by the mouse (`hasHeld`), and these words have some to go on to. */
  readonly teach: boolean;
  /** The widest it may be where it stands, in px: the room beside a card drawn large on a phone. */
  readonly within: number | null;
  /** As the game draws its own (`Skin.tips.slip`). */
  readonly slip: ReturnType<NonNullable<NonNullable<Skin["tips"]>["slip"]>> | null;
}) {
  const o = props.open, slip = props.slip;
  const depth = o.depth ?? 1;
  const held = o.pinned;
  // A finger's explanation is touchable, its controls a finger wide (on the phone form a design px is a CSS px).
  const finger = props.phone || props.input === "touch" || o.by === "touch";
  // A hover is the mouse's whatever was used last: after Escape it is not told the key that holds it (2026-12-22).
  const reads = props.input === "keys" && o.by !== "keys" ? "mouse" : props.input;
  const tap = finger ? TOUCH_MIN : 28;
  const page = pageOfOpen(o);
  const toWiki = held && opensPage(page);
  const anchor = o.from ?? o.el;
  const card = depth === 1 ? cardFaceOf(anchor) : null;
  // Of a thing on offer, which of his cards it works with (WorksWith.tsx).
  const works = depth === 1 ? worksOn(anchor) : null;
  // A card's own words are the explanation of the card itself; an anchor round a card shows them once held.
  const cardOwn = card !== null && card.el === anchor;
  // Beside a picture the anchor's card is the page's: its words stand there, and what it becomes is not the picture's.
  const cardShown = card !== null && o.words.beside === undefined && (held || cardOwn);
  // One drawn large by its explanation has said its words there. Regression (players by hand, 2026-12-27): held on a phone, a
  // card said them grown, again in the note that lay over half of it, and a third time on the better card in the note.
  const large = o.words.large !== undefined, saysOwn = cardShown && !large;
  const by = useRef("");
  // How large its upgrades' faces had to be drawn, for the card it is of: another card's start from the least size again.
  const of = card === null ? "" : `${card.face.title}|${card.face.text}`;
  const [grown, setGrown] = useState({ of: "", at: 0 });
  const at = grown.of === of ? grown.at : 0;
  const store = useContext(StoreContext);
  const own = store?.skin.card?.upgrade;
  const scale = useContext(BoxContext)?.scale ?? 1;
  const becomes = held && cardShown ? upgradesOf(store, card.face) : null;
  // A card offered says what it says on the page and nowhere else: what each upgrade changes is marked. A hand's says its
  // numbers as they are this turn, which its upgrade's, as printed, would be marked against for nothing.
  const ups = becomes !== null && card !== null && card.el.hasAttribute("data-pick") ? against(card.face, becomes) : becomes;
  const wide = props.phone || card === null || !held ? 0 : (card.el.getBoundingClientRect?.().width ?? 0);
  // On a phone the one upgrade of a card stands at the right of its words. Regression (by finger at 844 by 390, 2026-12-24):
  // under them its foot lay below the explanation's, half of what the card becomes, with the room at its right empty.
  const besideWords = slip === null && props.phone && cardShown && ups?.length === 1;
  const sizes = faceSizes(props.phone, own, wide / scale, besideWords && large);
  const drawn = props.phone || own === undefined || card === null || !held ? null : drawnAs(own, wide, scale);
  // The card itself is marked while its upgrade stands beside it, for the game's own style of the page round the two.
  const marked = drawn === null ? null : (card?.el ?? null);
  useLayoutEffect(() => {
    marked?.setAttribute("data-held-card", "");
    return () => marked?.removeAttribute("data-held-card");
  }, [marked]);
  const faces: Faces = { at, drawn, size: sizes[Math.min(at, sizes.length - 1)] ?? sizes[0], larger: at + 1 < sizes.length ? () => setGrown({ of, at: at + 1 }) : undefined, plus: props.phone && store?.skin.card?.upgradePlus === true };
  // A slip has a held card's upgrades at the right of its words, where it says how wide it is so.
  const aside = besideWords || (slip?.card !== undefined && cardShown && (ups?.length ?? 0) > 0);
  const widest = besideWords ? `calc(${faces.size.w + ASIDE_GAP + ASIDE_EDGE}px + ${asWide(WORDS_ASIDE)})` : aside ? `${slip!.card}px` : slip === null || (ups?.length ?? 0) > 0 || (o.words.extra?.wide ?? 0) > 0 ? widthFor(ups?.length ?? 0, faces.size.w * (drawn ?? 1), o.words.extra?.wide) : `${slip.wide}px`;
  const style: CSSProperties = {
    position: "absolute",
    left: props.place?.x ?? 0,
    top: props.place?.y ?? 0,
    visibility: props.place !== null ? "visible" : "hidden",
    maxWidth: `min(${widest}, ${props.within === null ? "" : `${props.within}px, `}calc(100% - ${2 * GAP}px))`,
    padding: `${PAD.y}px ${PAD.x}px`,
    zIndex: "var(--z-tip)",
    pointerEvents: "none",
    border: "var(--stroke) solid var(--line)",
    borderRadius: "var(--radius)",
    boxShadow: "var(--shadow-hard)",
    textAlign: "left",
    textTransform: "none",
    // Held: touchable and scrolling inside, never past the box's edges, with a firmer edge (rule 2: plain that it stays).
    ...(held
      ? { pointerEvents: "auto", maxHeight: `calc(100% - ${2 * GAP}px)`, overflowY: "auto", overscrollBehavior: "contain", touchAction: PAN_Y, outline: "2px solid var(--focus)", outlineOffset: 0 }
      : {}),
    // As wide as the picture it draws, its title on as many lines as that takes.
    ...(o.words.beside === undefined ? {} : { width: "min-content", maxWidth: `calc(100% - ${2 * GAP}px)` }),
    // A slip is as wide as every other, but for a name alone; its edge, its corners and what it is made of are the game's.
    ...(slip === null ? {} : { padding: 0, border: "none", borderRadius: 0, boxShadow: "none", outline: "none", ...(o.words.beside !== undefined || (isNameOnly(o.words) && !held) ? {} : { width: widest }), ...slip.style }),
  };
  const title = (
    <div className="display" style={{ ...(slip === null ? { fontSize: "var(--fs-lg)", letterSpacing: "var(--track-display)", lineHeight: 1.05, textTransform: "uppercase" } : {}), ...(held ? (finger ? FINGER_TITLE : { flex: 1, minWidth: 0, paddingTop: 2 }) : {}) }}>
      {struck(o.words.title)}
    </div>
  );
  // A finger's way to the wiki stands in the head, beside the way out. Regression (the kit, 2026-12-22): at the
  // foot it lay under the fold of every held card at 750 by 340, below what the card becomes.
  const wiki = (at: CSSProperties) =>
    toWiki && (
      <button type="button" data-tip-wiki={page} onClick={() => tips.wiki(page)} style={{ minHeight: tap, ...at }}>
        {EXPLAIN_WORDS.wiki.toUpperCase()}
      </button>
    );
  const close = props.closes && (
    <button type="button" data-tip-close="" aria-label="Close" onClick={() => tips.clear()} style={{ flex: "none", minWidth: tap, minHeight: tap, padding: 0, margin: "-3px -6px 0 0" }}>
      ✕
    </button>
  );
  // Regression (the kit, 2026-12-22): a finger's popout alone drew it, so a mouse could not ask why a card was
  // refused.
  const controls = held ? [o.words.goes, o.words.more].filter((x) => x !== undefined) : [];
  // The terms its sentence and its card's words say already, marked there: the rest of its anchor's are listed under.
  const line = held ? (o.words.held ?? o.words.line) : o.words.line;
  const said = `${line}\n${saysOwn ? wordsOf(card.face) : ""}`;
  const head = held ? (
    <div data-tip-head="" style={!finger ? HEAD : slip === null ? FINGER_HEAD : { ...HEAD, flexWrap: "wrap" }}>
      {props.back && (
        <button type="button" data-tip-back="" aria-label="Back" onClick={() => tips.back()} style={{ flex: "none", minWidth: tap, minHeight: tap, padding: 0, margin: "-3px 0 0 -6px" }}>
          ‹
        </button>
      )}
      {title}
      {finger ? (
        // A finger's explanation always stays: no pin says so. The two controls keep together, on a row of their own
        // where the title's longest word leaves them no room.
        <div style={{ ...HEAD, flex: "none", marginLeft: "auto" }}>
          {wiki({ flex: "none", padding: "0 10px", fontSize: "var(--fs-md)", marginTop: -3 })}
          {close}
        </div>
      ) : (
        <>
          <PinMark />
          {close}
        </>
      )}
    </div>
  ) : (
    title
  );
  // Said by the page's own line already, alone or with their terms explained under them. Regression (the kit, 2026-12-28):
  // the small cards of a shop on a phone said their words twice, before those terms and after.
  const told = card !== null && [card.face.text.trim(), wordsOf(card.face)].some((w) => w !== "" && `${line.trim()}\n`.startsWith(`${w}\n`));
  const section = (part?: "words" | "faces") =>
    cardShown && <CardSection {...(part === undefined ? {} : { part })} face={card.face} ups={ups} words={saysOwn && (cardOwn || (card.face.first === undefined && !told))} phone={props.phone} faces={faces} letters={ups === null ? {} : lettersOf(card.el)} />;
  const rest = (
    <>
      {/* A card's own explanation says its words as the card does, its glyphs and keywords drawn (`CardSection`). */}
      {o.words.beside !== undefined && (
        <div data-tip-beside="" style={{ marginTop: 4, ...(card === null ? {} : lettersOf(card.el)) }}>
          {o.words.beside.node}
        </div>
      )}
      {!cardOwn && o.words.beside === undefined && (line !== "" || o.words.key !== undefined) && (
        <div style={{ ...(slip === null ? { fontSize: "var(--fs-sm)", lineHeight: "var(--lh-body)" } : {}), whiteSpace: "pre-line" }}>
          <Words text={line} not={termOf(anchor)} />
          {o.words.key !== undefined && (
            <span className="keycap" data-tip-key={o.words.key} style={{ marginLeft: 6, verticalAlign: "middle" }}>
              {o.words.key}
            </span>
          )}
        </div>
      )}
      {o.words.math != null && <div style={{ fontSize: "var(--fs-xs)", lineHeight: "var(--lh-body)", fontStyle: "italic", marginTop: 2 }}>{o.words.math}</div>}
      {o.words.extra !== undefined && !cardOwn && <div style={{ marginTop: 4 }}>{o.words.extra.node}</div>}
      {section(aside ? "words" : undefined)}
      {/* A card's own explanation says its words in its part: what its hold adds (its rarity on a phone) stands under them. */}
      {o.words.extra !== undefined && cardOwn && <div style={{ marginTop: 4 }}>{o.words.extra.node}</div>}
      {works !== null && <WorksLine works={works} />}
    </>
  );
  const under = (
    <>
      {held && <PopoutTerms from={depth === 1 ? anchor : undefined} title={o.words.title} said={said} {...(cardShown && large ? { apart: wordsOf(card.face) } : {})} own={page} depth={depth} finger={finger} />}
      {!held && o.words.opens !== undefined && reads === "mouse" && <div style={{ marginTop: 4, fontSize: HINT, fontStyle: "italic" }}>{o.words.opens}</div>}
      {!held && o.words.opens === undefined && reads === "keys" && depth === 1 && (
        <div data-tip-hold-key="" style={{ marginTop: 4, fontSize: HINT }}>
          {EXPLAIN_WORDS.holdBefore}{" "}
          <span className="keycap" style={{ verticalAlign: "middle" }}>
            {HOLD_KEY}
          </span>{" "}
          {EXPLAIN_WORDS.holdAfter}
        </div>
      )}
      {!held && o.words.opens === undefined && props.teach && reads === "mouse" && depth === 1 && (
        <div data-tip-hold-mouse="" style={{ marginTop: 4, fontSize: HINT, fontStyle: "italic" }}>
          {EXPLAIN_WORDS.holdMouse}
        </div>
      )}
      {controls.length > 0 && (
        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
          {controls.map((c) => (
            <button
              key={c.label}
              type="button"
              {...{ [c === o.words.goes ? "data-tip-goes" : "data-tip-more"]: "" }}
              onClick={() => {
                tips.clear();
                c.go();
              }}
              style={{ flex: 1, minHeight: tap }}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}
      {!finger && wiki({ display: "block", width: "100%", marginTop: 8 })}
    </>
  );
  return (
    <div
      ref={props.box}
      id={depth === 1 ? TIP_ID : `${TIP_ID}-${depth}`}
      role="tooltip"
      className="tip"
      data-explain={depth}
      data-slip={slip === null ? undefined : ""}
      data-tip-open={o.words.title}
      data-pinned={held ? "true" : undefined}
      data-explain-page={toWiki ? page : undefined}
      style={style}
      onPointerEnter={(e) => e.pointerType === "mouse" && tips.overBox(depth)}
      onPointerLeave={(e) => e.pointerType === "mouse" && tips.outBox()}
      onPointerDown={(e) => {
        by.current = e.pointerType;
      }}
      onClick={(e) => {
        // A mouse's click anywhere in a held explanation but on a word or a control: the page of what it explains (rule
        // 4). The owner, 2026-12-19 (LN537): "a click once you're inside the menu takes you to the wiki".
        if (!held || by.current !== "mouse" || !(e.target instanceof Element)) return;
        if (e.target.closest("button, a[href], input, [data-in-word]") !== null) return;
        tips.wiki(page);
      }}
    >
      <ExplainContext.Provider value={{ depth, held }}>
        {slip === null ? (
          <>
            {head}
            {besideWords ? <div data-tip-aside="" style={{ display: "flex", alignItems: "flex-start", gap: ASIDE_GAP }}><div style={{ flex: 1, minWidth: 0 }}>{rest}{large && under}</div><div style={{ flex: "none", width: faces.size.w }}>{section("faces")}</div></div> : rest}
            {!(besideWords && large) && under}
          </>
        ) : (
          <>
            <div data-tip-band="" style={held && finger ? { position: "sticky", top: 0, zIndex: 1 } : undefined}>
              {head}
            </div>
            {(held || cardShown || !isNameOnly(o.words)) && <div data-tip-body="" style={aside ? { display: "flex", alignItems: "flex-start", gap: 12 } : undefined}>{aside ? <><div style={{ flex: 1, minWidth: 0 }}>{rest}{under}</div>{section("faces")}</> : <>{rest}{under}</>}</div>}
          </>
        )}
        {held && <FootFades {...(slip === null ? {} : { pad: NO_PAD })} />}
      </ExplainContext.Provider>
    </div>
  );
}

/** Where an element stands once what moves it has ended: a card drawn large grows out of its row. */
function standsAt(el: HTMLElement, rel: (r: DOMRect) => Box): Box {
  const up = el.offsetParent;
  if (up === null) return rel(el.getBoundingClientRect());
  const at = rel(up.getBoundingClientRect());
  return { x: at.x + el.offsetLeft, y: at.y + el.offsetTop, w: el.offsetWidth, h: el.offsetHeight };
}

/**
 * What moves `els` now, on them or on what they stand in up to `host`, and comes to an end. Regression (a lead's look at a
 * hand, 2026-12-23): on a page whose frames came late a card's words were placed by it while it still grew out of its row,
 * and stood up to 17 px from where they belong, on the cards beside it.
 */
function underWay(els: readonly Element[], host: Element): ReadonlySet<Animation> {
  const on = new Set<Element>();
  for (const el of els) for (let up: Element | null = el; up !== null && up !== host && !on.has(up); up = up.parentElement) on.add(up);
  return new Set([...on].flatMap((el) => el.getAnimations?.() ?? []).filter((a) => a.playState === "running" && Number.isFinite(a.effect?.getComputedTiming().endTime)));
}

/**
 * Draws the open explanation in its container's design pixels (the container is the screen's box, scaled as a whole):
 * above its anchor when there is room, else below, never past the box's edges; and those opened inside a held one,
 * each beside the one before (`placeBeside`), or on the phone form in its place with a way back (the kit's GRAMMAR.md
 * rule 3: at 800 by 360 three explanations 300 px wide do not stand side by side, and one beside its anchor's covers
 * the anchor).
 */
export function TipLayer() {
  const chain = useSyncExternalStore(tips.subscribe, tips.chain, tips.chain);
  // Drawn again when the wiki file comes in: a Wiki control appears for a page the build holds.
  useSyncExternalStore(subscribePages, pagesNow, pagesNow);
  const store = useContext(StoreContext);
  const page = useContext(BoxContext), phone = page?.form === "phone";
  const text = useTextFactor(), slip = page === null ? null : (store?.skin.tips?.slip?.(page, store.game.art.picture, text) ?? null);
  const input = useInputKind();
  useEffect(() => {
    setThingPages(store?.game.wiki?.thingPage);
    setFramed(store?.game.wiki?.frame !== undefined);
    setGameTerms(store?.game.words.terms, store?.game.words.title);
    return store === null ? undefined : followActs(store);
  }, [store]);
  useEffect(() => (store === null ? undefined : rememberHeld(store)), [store]);
  const settling = store?.settling ?? null;
  useEffect(() => settling?.whenRefused(() => tips.onlyReads()), [settling]);
  useEffect(() => tips.setPutsDown((key) => store?.putsDown(key) ?? false), [store]);
  const terms = useTerms();
  useEffect(() => tips.setMeaning((word) => {
    const term = terms?.byId.get(word.getAttribute("data-term") ?? "");
    return term === undefined ? null : { words: termWords(term, store?.skin.card), page: termPage(term.id) };
  }), [terms, store]);
  const boxes = useRef<(HTMLDivElement | null)[]>([]);
  const [at, setAt] = useState<readonly { readonly id: number; readonly x: number; readonly y: number }[]>([]);
  // An explanation whose size changes after it is placed (a font come in, an upgrade's face fitted) is placed again.
  const [, resized] = useState(0);
  const watched = useRef<{ readonly ro: ResizeObserver; readonly els: Set<Element> } | null>(null);
  // How wide it may be beside a card drawn large on a phone, where it came out wider than the room there.
  const [within, setWithin] = useState<{ readonly id: number; readonly w: number } | null>(null);
  // And one whose anchor was on its way as it was placed (`underWay`), once that stands.
  const awaited = useRef(new WeakSet<Animation>());
  useEffect(() => () => watched.current?.ro.disconnect(), []);
  // A scroll that moves the anchor (`Tips.scrolled`). A scroll elsewhere (a log running on, an explanation's own) leaves it.
  useEffect(() => {
    const scrolled = (e: Event) => tips.scrolled((el) => e.target === document || (e.target instanceof Node && e.target.contains(el)));
    window.addEventListener("scroll", scrolled, { capture: true, passive: true });
    return () => window.removeEventListener("scroll", scrolled, { capture: true });
  }, []);
  // On the phone form one explanation is drawn, the deepest, in the first's place; on a desk each beside the one before.
  const shown = phone ? chain.slice(-1) : chain;
  useLayoutEffect(() => {
    const root = chain[0];
    if (root === undefined) return;
    if (!root.el.isConnected) {
      // Its anchor is gone (an enemy fell, the screen changed): so is its tooltip.
      tips.clear();
      return;
    }
    // A word that opened one has left the page (the one it stood in changed): that one closes, and those after it.
    const lost = phone ? -1 : chain.findIndex((o, i) => i > 0 && !o.el.isConnected);
    if (lost > 0) {
      tips.trim(lost);
      return;
    }
    const first = boxes.current[0];
    const host = first?.offsetParent as HTMLElement | null | undefined;
    if (first == null || host == null) return;
    const b = host.getBoundingClientRect();
    const scale = host.offsetWidth === 0 ? 1 : b.width / host.offsetWidth;
    const rel = (r: DOMRect): Box => ({ x: (r.left - b.left) / scale, y: (r.top - b.top) / scale, w: r.width / scale, h: r.height / scale });
    const room = { w: host.offsetWidth, h: host.offsetHeight };
    // The parts of the page a game keeps every tooltip clear of (`data-tip-clear`), in the box's px. One that says "others"
    // is kept clear of every tooltip but its own, of an anchor in it or drawn on it: a thing offered, or a game's hand, whose
    // own words' tooltips may stand over it.
    const mine = rel(root.el.getBoundingClientRect());
    const on = (r: Box): boolean => meets({ x: mine.x + mine.w / 2, y: mine.y + mine.h / 2, w: 0, h: 0 }, r);
    // On a drawing that takes the page (ui/Drawer.tsx) only what stands on it counts, and the page's corner (ui/Corner.tsx),
    // which lies over it: what the drawing lies over is out of sight.
    const seen: Element = root.el.closest("[data-spread]") ?? host;
    const boxesOf = (attr: string): readonly Box[] =>
      [...seen.querySelectorAll(`[${attr}]`), ...(seen === host ? [] : host.querySelectorAll(`[data-region="corner"] [${attr}]`))].flatMap((el) => {
        const r = rel(el.getBoundingClientRect());
        return el.getAttribute(attr) === "others" && (el.contains(root.el) || on(r)) ? [] : [r];
      });
    // A word is explained while the sentence it stands in is being read, so nothing of that sentence is covered. Regression
    // (2026-12-23, a fresh player on Hard): a word on an offered card opened its tooltip over the card's own rule.
    const sentence = root.el.matches("[data-term]") ? root.el.parentElement?.closest("[data-words], p") : null;
    const clear = [...boxesOf("data-tip-clear"), ...(sentence == null ? [] : [rel(sentence.getBoundingClientRect())])];
    // And those it would rather not cover, in the page's order; the ones by one name together (`TIP_SPARE`).
    const spare = (): readonly (readonly Box[])[] => {
      const by = new Map<string, Box[]>();
      [...seen.querySelectorAll(`[${TIP_SPARE}]`)].forEach((el, i) => {
        const key = el.getAttribute(TIP_SPARE) || `${i}`;
        by.set(key, [...(by.get(key) ?? []), rel(el.getBoundingClientRect())]);
      });
      return [...by.values()];
    };
    const out: { readonly id: number; readonly x: number; readonly y: number; readonly box: Box }[] = [];
    for (let i = 0; i < shown.length; i++) {
      const o = shown[i]!;
      const el = boxes.current[i];
      if (el == null) return;
      const size = { w: el.offsetWidth, h: el.offsetHeight };
      if (i === 0) {
        // One he reads a word in stands where it does while that word's own opens and is open.
        const stands = shown.length > 1 ? staysAt(at.find((p) => p.id === o.id), size, room) : null;
        if (stands !== null) {
          out.push({ id: o.id, ...stands, box: { ...stands, ...size } });
          continue;
        }
        const card = !phone && root.pinned && store?.skin.card?.upgrade !== undefined ? cardFaceOf(root.from ?? root.el) : null;
        const offer = offerOf(root.el);
        // On a phone a card its hand draws large takes the page's height: its words stand at a side of it, as wide as the room there.
        const large = phone ? (root.words.large?.() ?? null) : null;
        const beside = large !== null || (card !== null && (upgradesOf(store, card.face)?.length ?? 0) > 0);
        const anchor = large !== null ? standsAt(large, rel) : rel((offer ?? root.el).getBoundingClientRect());
        const most = large === null ? Infinity : Math.floor(Math.max(anchor.x, room.w - anchor.x - anchor.w) - 2 * GAP);
        if (size.w > most && (within?.id !== o.id || within.w !== most)) {
          setWithin({ id: o.id, w: most });
          return;
        }
        const over = !root.pinned && root.el.closest(`[${TIP_OVER}]`) !== null;
        const picture = phone || root.words.beside === undefined ? null : el.querySelector("[data-tip-beside]");
        const level = picture === null ? null : placeLevel(anchor, size, room, (picture.getBoundingClientRect().top - el.getBoundingClientRect().top) / scale);
        const read = store?.skin.tips?.cardWord === "beside" ? (root.el.parentElement?.closest("[data-card]") ?? null) : null;
        const off = read === null ? null : placeOff(rel(read.getBoundingClientRect()), size, room, rel((read.querySelector("[data-card-name]") ?? root.el).getBoundingClientRect()).y - GAP, clear, spare().flat().filter((c) => !meets(c, anchor)));
        const weighed = root.el.matches("[data-term]") ? null : root.el.closest(`[${TIP_ON}]`);
        const onIt = weighed === null ? null : placeOn(rel(weighed.getBoundingClientRect()), size, room, [...seen.querySelectorAll(`[${TIP_ON}]`)].filter((x) => x !== weighed).map((x) => rel(x.getBoundingClientRect())));
        const says = root.el.closest(`[${TIP_STANDS}]`), its = says === null ? null : placeAt(says.getAttribute(TIP_STANDS), anchor, rel(says.getBoundingClientRect()), size, room, clear);
        const p = level ?? off ?? onIt ?? (over || offer !== null ? null : its) ?? (over ? placeOver(anchor, size, room, clear) : offer !== null ? placeOffered(anchor, size, room, clear, spare()) : placeLeast(says === null ? null : says.getAttribute(TIP_STANDS), anchor, size, room, clear, placeSparing(anchor, size, room, clear, spare(), beside)));
        if (p === null) break;
        const among = onIt === null && root.pinned && root.el.closest(`[${TIP_AMONG}]`) !== null;
        const choices = !among ? [] : [...seen.querySelectorAll("button:not(:disabled)")].filter((x) => !x.contains(root.el) && !root.el.contains(x) && x.closest("[role=tooltip], [inert]") === null).map((x) => rel(x.getBoundingClientRect()));
        const stand = among ? placeAmong(anchor, size, room, clear, choices, p, cardFaceOf(root.from ?? root.el) === null) : p;
        out.push({ id: o.id, ...stand, box: { ...stand, ...size } });
        continue;
      }
      // The word, inside the one before, where that one stands now.
      const prev = out[i - 1]!;
      const pr = rel(boxes.current[i - 1]!.getBoundingClientRect());
      const wr = rel(o.el.getBoundingClientRect());
      const word = { x: wr.x - pr.x + prev.box.x, y: wr.y - pr.y + prev.box.y, w: wr.w, h: wr.h };
      const p = placeBeside(prev.box, word, size, room, [...out.map((x) => x.box), ...(offerOf(root.el) === null ? [] : boxesOf("data-tip-clear"))]);
      out.push({ id: o.id, ...p, box: { ...p, ...size } });
    }
    const moved = out.length !== at.length || out.some((p, i) => at[i]?.id !== p.id || Math.abs(at[i]!.x - p.x) > 0.5 || Math.abs(at[i]!.y - p.y) > 0.5);
    if (moved) setAt(out.map((p) => ({ id: p.id, x: p.x, y: p.y })));
    for (const a of underWay([root.el, ...seen.querySelectorAll("[data-tip-clear]")], host)) {
      if (awaited.current.has(a)) continue;
      awaited.current.add(a);
      const stands = (): void => resized((n) => n + 1);
      a.finished.then(stands, stands);
    }
    if (typeof ResizeObserver === "function") {
      watched.current ??= { ro: new ResizeObserver(() => resized((n) => n + 1)), els: new Set() };
      const w = watched.current;
      for (const el of boxes.current.slice(0, shown.length))
        if (el != null && !w.els.has(el)) {
          w.els.add(el);
          w.ro.observe(el);
        }
      for (const el of [...w.els])
        if (!el.isConnected) {
          w.els.delete(el);
          w.ro.unobserve(el);
        }
    }
  });
  if (chain.length === 0) return null;
  return (
    <>
      {shown.map((o, i) => (
        <Explanation
          key={o.depth ?? 1}
          open={o}
          place={at[i]?.id === o.id ? { x: at[i]!.x, y: at[i]!.y } : null}
          box={(el) => void (boxes.current[i] = el)}
          phone={phone}
          input={input}
          slip={slip}
          within={within?.id === o.id ? within.w : null}
          teach={store?.skin.tips?.sayHold !== false && terms !== null && mayTeach(o.from ?? o.el) && findTerms(terms, o.words.line).length > 0 && !hasHeld(store)}
          back={phone && (o.depth ?? 1) > 1}
          closes={i === 0 && (phone || o.by === "touch" || input === "touch" || o.by === "mouse" || o.by === "keys")}
        />
      ))}
    </>
  );
}
