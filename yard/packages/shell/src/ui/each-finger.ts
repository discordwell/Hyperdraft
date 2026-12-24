// Two thumbs play faster than one: the second comes down before the first has lifted. A browser makes no click of either of
// two touches that lie on the glass together, so both taps were lost; and a thumb that only rested on the glass took every
// tap of the other. And on a page that is busy a tap's click comes later than the next finger's press, which so was made on
// the page as it was before that tap. Regression (Delve and the Beast by finger, 2026-12-24): a card tapped and a block
// tapped 25 ms before the finger had left the card did nothing; one tapped a moment after it read the block's own words.
//
// So each finger's tap is a click of its own, as it lifts: the page makes the one the browser does not, and the one that is
// late before another finger's press is heard. It is a click like any other from there on (click.ts `clickFor`). A finger that
// moves, one that is held, and one whose press the page kept from what it lay on, tap nothing. One finger alone is the
// browser's.

import { clickFor } from "./click.ts";
import { TIP_SLOP, isTap } from "./hold.ts";

/** How far apart two taps are for two fingers' at least: nearer, they are one finger's quick two (again.ts). */
const APART = 24;

/** What a finger comes down on, that takes its tap. */
const CONTROL = 'button, a[href], [role="button"], [data-action-key], [data-card-uid]';
const controlOf = (el: unknown): Element | null => (el instanceof Element ? el.closest(CONTROL) : null);

type Place = { readonly clientX: number; readonly clientY: number };
type Finger = Place & { readonly id: number; readonly down: PointerEvent; readonly on: Element | null; /** Another lay on the glass with it. */ both: boolean; moved: boolean };

/** The page's part of it. `next`: once a release has done all it does; `soon`: once a click has been answered and drawn. */
export type FingerWorld = { readonly under: (x: number, y: number) => Element | null; readonly next: (then: () => void) => void; readonly soon: (then: () => void) => void };
// `soon` calls the browser's own by its name: called as a part of this it throws, and the page never heard that a press had become a control's (2026-12-24).
const BROWSER: FingerWorld = { under: (x, y) => document.elementFromPoint(x, y), next: (then) => void setTimeout(then, 0), soon: (then) => queueMicrotask(then) };

const far = (a: Place, b: Place): number => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);

/**
 * Gives each finger's tap its click where two are at it. Installed before the page hears a press. `acts`: told that the press
 * under way is a control's, and reads nothing (Tip.tsx `holdOnly`). Returns the uninstall.
 */
export function tapEach(acts: () => void, win: Window = window, world: FingerWorld = BROWSER): () => void {
  const down = new Map<number, Finger>();
  /** Taps that have lifted and whose click has not come. */
  let waiting: Finger[] = [];
  /** Taps given their click here, of which the browser may make one yet; `press`: how many presses there had been. */
  let given: { readonly of: Finger; readonly press: number }[] = [];
  let presses = 0;
  const ours = new WeakSet<Event>();

  /** `f`'s click, on what it came down on, or else on what stands there now. */
  const give = (f: Finger): void => {
    waiting = waiting.filter((w) => w !== f);
    given = [...given.slice(-7), { of: f, press: presses }];
    const on = f.on?.isConnected === true ? f.on : world.under(f.clientX, f.clientY);
    if (on === null) return;
    clickFor(on, f, (click) => ours.add(click));
    // What it has brought under another finger is what that one taps: it came down where nothing took a tap, to read it.
    world.soon(() => {
      for (const o of down.values()) if (o.on === null && !o.moved && controlOf(world.under(o.clientX, o.clientY)) !== null) acts();
    });
  };
  const comes = (e: PointerEvent): void => {
    presses++;
    if (e.pointerType !== "touch") return void (waiting = []);
    const f: Finger = { id: e.pointerId, clientX: e.clientX, clientY: e.clientY, down: e, on: controlOf(e.target), both: down.size > 0, moved: false };
    for (const o of down.values()) o.both = true;
    down.set(f.id, f);
    for (const w of waiting) if (far(w, f) > APART) give(w);
    waiting = [];
  };
  const moves = (e: PointerEvent): void => {
    const f = down.get(e.pointerId);
    if (f !== undefined && far(e, f) > TIP_SLOP) f.moved = true;
  };
  const lifts = (e: PointerEvent): void => {
    moves(e);
    const f = down.get(e.pointerId);
    down.delete(e.pointerId);
    if (f === undefined || f.moved || f.down.defaultPrevented || !isTap(f.down, e)) return;
    waiting.push(f);
    if (f.both) world.next(() => waiting.includes(f) && give(f));
  };
  const lost = (e: PointerEvent): void => void down.delete(e.pointerId);
  /** Whether a click is `f`'s: by the finger it names, or where it names none by its place. */
  const isOf = (e: MouseEvent, f: Finger): boolean => ((e as Partial<PointerEvent>).pointerId ?? 0) > 0 ? (e as PointerEvent).pointerId === f.id : far(e, f) <= TIP_SLOP;
  const clicked = (e: MouseEvent): void => {
    if (ours.has(e)) return;
    const late = given.find((g) => isOf(e, g.of) && (((e as Partial<PointerEvent>).pointerId ?? 0) > 0 || g.press === presses));
    if (late !== undefined) {
      given = given.filter((g) => g !== late);
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    waiting = waiting.filter((w) => !isOf(e, w));
  };
  const how = { capture: true };
  const hears = [["pointerdown", comes], ["pointermove", moves], ["pointerup", lifts], ["pointercancel", lost], ["click", clicked]] as const;
  for (const [kind, on] of hears) win.addEventListener(kind, on as EventListener, how);
  return () => {
    for (const [kind, on] of hears) win.removeEventListener(kind, on as EventListener, how);
  };
}
