// The page under a finger (the YARD kit's touch rules, DESIGN 1.1 rule 5): inside a game no page pans, zooms,
// rubber-bands or pulls to refresh, a long press selects no text and calls up no menu, and a tap flashes no highlight;
// a drawer or a list that scrolls still scrolls by touch (its own pan is the one touch-action leaves). A card a press
// drags takes no pan at all (Card.tsx). Hover styles hold only where a pointer can rest (`hover: hover`): on a finger a
// hover sticks after the tap. Included in the skin's stylesheet by theme/css.ts, where the button's hover rule stood.
// A card's place has none till its card has landed there (`data-flying`). Regression (filmed, 2026-12-23): under a pointer
// at rest an empty frame stood in the hand as it was dealt.
// What a desk would feel is left as it was: the overscroll rule holds only where a finger can touch the page (a
// trackpad's swipe back stays).
//
// No press selects a page's words, a mouse's no more than a finger's, but in a field and, by mouse, in the rules one reads
// (wiki/Layer.tsx). Regression (a player, 2026-12-23): a card dragged as the fight ended painted half of the page that came
// in the browser's blue.

import { INPUT_ATTR, inputKind } from "../app/input.ts";
import { ATTR } from "../page.ts";

/** The media query of a page a finger can touch: the overscroll rule's (`TOUCH_CSS`) and the pinch's (`installTouchPage`). */
export const FINGER_MEDIA = "(any-pointer: coarse)";

/**
 * What a list lets the browser do with a finger, in a sheet's words: go along it, down or across. A browser reads those as
 * the window's own down and across, whatever way the list is turned in it (Chromium and Safari, 2026-12-25), so on a page
 * that lies sideways in its window (app/sideways.ts, `TURNED` on its root) each is the other. The wiki's frame, which also stands
 * alone, writes them out (wiki/frame/css.ts).
 */
export const PAN_X = "var(--pan-x)", PAN_Y = "var(--pan-y)";
export const TURNED = "data-turned";

/** What one writes in, or draws along: every press on it is the browser's. */
const FIELD = ':is(input, textarea, [contenteditable="true"])';

/** The touch rules' stylesheet, part of every skin's (theme/css.ts `skinCss`). */
export const TOUCH_CSS = `:root { --pan-x: pan-x; --pan-y: pan-y; }
:root[${TURNED}] { --pan-x: pan-y; --pan-y: pan-x; }
html, body { touch-action: pan-x pan-y; -webkit-tap-highlight-color: transparent; -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
@media ${FINGER_MEDIA} { html, body { overscroll-behavior: none; } }
:root { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
:root:not([${INPUT_ATTR}="touch"]) [data-region="wiki"], ${FIELD} { -webkit-user-select: text; user-select: text; }
${FIELD} { -webkit-touch-callout: default; }
@media (hover: hover) { button:hover:not(:disabled, [${ATTR.outline}="own"], :has([${ATTR.outline}="here"])) { outline: 2px solid var(--focus); } }
@media (hover: hover) { button:hover:has([data-flying]), [data-hand][data-dragged=""] button:hover { outline: none; } }`;

/** Whether a finger can touch the page now (`FINGER_MEDIA`); false with no `matchMedia` (Node). */
export const fingerCanTouch = (): boolean => globalThis.window?.matchMedia?.(FINGER_MEDIA).matches === true;

/** How far a finger goes, in the window's px, and still taps. */
const TAPS = 8;

const elementOf = (e: Event): Element | null => (typeof Element !== "undefined" && e.target instanceof Element ? e.target : null);

/**
 * Whose a finger's way over this is: the browser's in a field and in a box that scrolls, with nothing nearer that takes no pan;
 * that of a thing which takes none, as a card a press drags does; or nobody's, on the empty room of a page.
 */
function whose(on: Element | null): "browser" | "thing" | null {
  if (on?.closest(FIELD) != null) return "browser";
  for (let el = on; el !== null; el = el.parentElement) {
    const { touchAction, overflowX, overflowY } = getComputedStyle(el);
    if (touchAction === "none") return "thing";
    if ((/auto|scroll/.test(overflowY) && el.scrollHeight > el.clientHeight) || (/auto|scroll/.test(overflowX) && el.scrollWidth > el.clientWidth)) return "browser";
  }
  return null;
}

/** What a list is read by, along the way it goes. */
const WAYS = {
  y: { client: "clientY", to: "top", holds: "scrollHeight", room: "clientHeight", overflow: "overflowY" },
  x: { client: "clientX", to: "left", holds: "scrollWidth", room: "clientWidth", overflow: "overflowX" },
} as const;
type Way = keyof typeof WAYS;

/** The list of the page that goes this way and lies nearest to a finger; none that lies under something opened over it. */
function listNear(doc: Document, { clientX: x, clientY: y }: Pick<Touch, "clientX" | "clientY">, way: Way): HTMLElement | null {
  const { holds, room, overflow } = WAYS[way];
  let near: HTMLElement | null = null, least = Infinity;
  for (const el of doc.body.querySelectorAll<HTMLElement>("*")) {
    if (el[holds] - el[room] <= 4 || !/auto|scroll/.test(getComputedStyle(el)[overflow]) || el.closest("[inert]") !== null) continue;
    const { left, right, top, bottom } = el.getBoundingClientRect(), far = Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom));
    if (right > left && bottom > top && far < least) [near, least] = [el, far];
  }
  return near;
}

/** A list carries this while a finger beside it takes it along: it comes to rest once that lets go (ui/ScrollMore.tsx). */
export const ROLLED = "data-rolled";

/**
 * A finger that begins on the empty room of a page, beside a list, over it or on the strip under it, takes the nearest list along
 * as one that begins on the list does. Regressions: a phone's shelf, pulled from the room over its panels, and a list of cards to be
 * made better, from the room beside them, did not move (new players of two games, 2026-12-28), nor did one from the lowest 90 px of
 * what looks like the list, where a thumb begins (the same day).
 */
function rollsLists(doc: Document): () => void {
  let from: Pick<Touch, "clientX" | "clientY"> | null = null;
  let goes: { readonly list: HTMLElement; readonly way: Way; readonly at: number; readonly when: number; readonly speed: number } | null = null;
  const begins = (e: TouchEvent) => {
    lets();
    const t = e.touches[0];
    from = t !== undefined && e.touches.length === 1 && whose(elementOf(e)) === null ? { clientX: t.clientX, clientY: t.clientY } : null;
  };
  const moves = (e: TouchEvent) => {
    const t = e.touches[0];
    if (from === null || t === undefined) return;
    if (goes === null) {
      const across = Math.abs(t.clientX - from.clientX), down = Math.abs(t.clientY - from.clientY), way: Way = across > down ? "x" : "y";
      if (Math.max(across, down) <= TAPS) return;
      const list = listNear(doc, from, way);
      // Its way is decided with its first move, as on a list.
      if (list === null) return void (from = null);
      list.setAttribute(ROLLED, "");
      goes = { list, way, at: from[WAYS[way].client], when: e.timeStamp, speed: 0 };
    }
    const { list, way, at, when, speed } = goes, now = t[WAYS[way].client];
    // Each of these would go on to the next whole piece of a list that rests at one.
    if (list.style.scrollSnapType !== "") list.style.scrollSnapType = "none";
    list.scrollBy({ [WAYS[way].to]: at - now, behavior: "instant" });
    goes = { list, way, at: now, when: e.timeStamp, speed: 0.7 * speed + 0.3 * ((at - now) / Math.max(8, e.timeStamp - when)) };
  };
  const lets = () => {
    if (goes !== null) {
      const { list, way, speed } = goes;
      list.removeAttribute(ROLLED);
      // Let go of in the middle of a swipe, it runs on a little.
      if (Math.abs(speed) > 0.2) list.scrollBy({ [WAYS[way].to]: speed * 200, behavior: "smooth" });
      list.dispatchEvent(new Event("scroll"));
    }
    from = goes = null;
  };
  const hears = [["touchstart", begins], ["touchmove", moves], ["touchend", lets], ["touchcancel", lets]] as const;
  for (const [type, hear] of hears) doc.addEventListener(type, hear as (e: Event) => void, { passive: true });
  return () => {
    for (const [type, hear] of hears) doc.removeEventListener(type, hear as (e: Event) => void);
  };
}

/**
 * A finger's moves over what does not scroll are the page's alone. `touch-action` is not enough: Chromium still reads a
 * throw in them, and the tap after a throw makes no click. What was touched hears them too, as it does to the end when its
 * page has gone and the document hears them no more. Regressions (test players, 2026-12-23): the tap after a card let go in
 * a flick was lost, and so was the first tap on a page that came while a finger was still moving on the one before.
 */
function keepMoves(doc: Document): () => void {
  let from: { readonly x: number; readonly y: number } | null = null;
  let on: Element | null = null;
  const keep = (e: Event) => {
    const t = (e as TouchEvent).touches[0];
    if (from !== null && t !== undefined && e.cancelable && Math.hypot(t.clientX - from.x, t.clientY - from.y) > TAPS) e.preventDefault();
  };
  const down = (e: TouchEvent) => {
    // A second finger changes nothing of what the first one's moves are.
    const t = e.touches[0];
    if (t === undefined || e.touches.length > 1) return;
    on?.removeEventListener("touchmove", keep);
    on = elementOf(e);
    from = whose(on) === "browser" ? null : { x: t.clientX, y: t.clientY };
    if (from !== null) on?.addEventListener("touchmove", keep, { passive: false });
  };
  doc.addEventListener("touchstart", down, { passive: true });
  doc.addEventListener("touchmove", keep, { passive: false });
  return () => {
    on?.removeEventListener("touchmove", keep);
    doc.removeEventListener("touchstart", down);
    doc.removeEventListener("touchmove", keep);
  };
}

/** A finger held calls up the page's own words and never the browser's menu, but in a field, where it pastes. A right click's menu is the browser's where the page has none (app/App.tsx). */
function noMenu(doc: Document): () => void {
  const shut = (e: Event) => {
    const by = (e as Partial<PointerEvent>).pointerType ?? inputKind();
    if (by === "touch" && elementOf(e)?.closest(FIELD) == null) e.preventDefault();
  };
  doc.addEventListener("contextmenu", shut);
  return () => doc.removeEventListener("contextmenu", shut);
}

/**
 * Stops the page's own pinch zoom where the browser zooms past `touch-action` (iOS Safari's gesture events, which no
 * other browser sends), only where a finger can touch the page (`touchable`, read at each event, as the overscroll rule
 * holds): a desk's trackpad pinch in Safari zooms as before.
 * Regression (shell-mend, 2026-12-20; shell-touch's verifier): the gesture events were cancelled on every device, a
 * Mac's trackpad pinch in Safari among them. Not measured on macOS: Linux WebKit sends no gesture events.
 */
function noPinch(doc: Document, touchable: () => boolean): () => void {
  const stop = (e: Event) => {
    if (touchable()) e.preventDefault();
  };
  for (const t of ["gesturestart", "gesturechange"]) doc.addEventListener(t, stop, { passive: false });
  return () => {
    for (const t of ["gesturestart", "gesturechange"]) doc.removeEventListener(t, stop);
  };
}

/**
 * A finger is heard to its end though what it came down on has left the page: a card drawn anew as it is lifted. A page of its
 * own needs nothing for it. To a page in a frame (app/sideways.ts) Chromium says no more of that finger, its release among it,
 * so it is held to the page itself as its element goes. Regression (2026-12-26): on a phone held upright a card dragged was
 * lifted, hung there and went nowhere.
 */
function keepFinger(doc: Document): () => void {
  const view = doc.defaultView ?? null;
  if (view === null || view === view.parent) return () => {};
  const on = new Map<number, Element>();
  const goes = new MutationObserver(() => {
    for (const [finger, el] of on) {
      if (el.isConnected) continue;
      on.delete(finger);
      try {
        doc.documentElement.setPointerCapture(finger);
      } catch {
        // It is up already.
      }
    }
  });
  const down = (e: PointerEvent) => {
    const el = elementOf(e);
    if (e.pointerType === "mouse" || el === null) return;
    on.set(e.pointerId, el);
    goes.observe(doc, { childList: true, subtree: true });
  };
  const up = (e: PointerEvent) => {
    on.delete(e.pointerId);
    if (on.size === 0) goes.disconnect();
  };
  const hears = [["pointerdown", down], ["gotpointercapture", down], ["pointerup", up], ["pointercancel", up]] as const;
  for (const [type, hear] of hears) view.addEventListener(type, hear, { capture: true });
  return () => {
    goes.disconnect();
    for (const [type, hear] of hears) view.removeEventListener(type, hear, { capture: true });
  };
}

/** What a finger does on the page beyond the stylesheet's rules: no pinch, no throw where nothing scrolls, the list beside it taken along, no menu, and heard to its end. Returns the uninstall. A no-op without a document (Node). */
export function installTouchPage(doc: Document | undefined = globalThis.document, touchable: () => boolean = () => fingerCanTouch()): () => void {
  if (doc === undefined) return () => {};
  const ends = [noPinch(doc, touchable), keepMoves(doc), rollsLists(doc), noMenu(doc), keepFinger(doc)];
  return () => {
    for (const end of ends) end();
  };
}
