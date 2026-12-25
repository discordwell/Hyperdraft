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
//
// A tap is over with its click, which is its finger's by the number it names, or by its place: Safari calls every tap's click a
// mouse's, and the second of two quick ones names the mouse's number too (read on an iPhone by others,
// github.com/pmndrs/react-three-fiber/pull/4085; WebKit in our tests does it for each). And it is over once the browser has had
// its time to make one and made none. Regression (a game by finger in WebKit, 2026-12-24): such a tap was pressed once more at
// the next touch elsewhere, on what stood in its place by then. Ten seconds after a tap on the lever that ended a run, a tap on
// a button of the ending began a new run as well.
//
// And whoever asks a click what pressed it is told that it was a finger, in Safari too. Regression (three games in WebKit,
// 2026-12-24): a card tapped in the hand was taken up as a mouse takes one up, which goes on with the mouse: it hung over the
// field at the finger's place, and neither its words nor where it goes were said.

import { clickFor, isMade } from "./click.ts";
import { TIP_SLOP, isTap } from "./hold.ts";

/** How far apart two taps are for two fingers' at least: nearer, they are one finger's quick two (again.ts), or a tap and its click. */
const APART = 24;
/** How long, in ms, a browser takes to make a tap's click on a page that has nothing else to do, and longer than that. */
const CLICK_MS = 150;

/** What a finger comes down on, that takes its tap. */
const CONTROL = 'button, a[href], [role="button"], [data-action-key], [data-card-uid]';
const controlOf = (el: unknown): Element | null => (el instanceof Element ? el.closest(CONTROL) : null);
/** What tells a control from the others, however often it is drawn anew. */
const NAMES = ["data-control", "data-action-key", "data-card-uid"];
const isSame = (a: Element, b: Element | null): boolean => b !== null && NAMES.some((n) => a.getAttribute(n) !== null) && NAMES.every((n) => a.getAttribute(n) === b.getAttribute(n));

type Place = { readonly clientX: number; readonly clientY: number };
type Finger = Place & { readonly id: number; readonly down: PointerEvent; readonly on: Element | null; /** Another lay on the glass with it. */ both: boolean; moved: boolean };

/** The page's part of it. `next`: once a release has done all it does; `over`: once a browser has made a tap's click, if it makes one; `soon`: once a click has been answered and drawn. */
export type FingerWorld = { readonly under: (x: number, y: number) => Element | null; readonly next: (then: () => void) => void; readonly over: (then: () => void) => void; readonly soon: (then: () => void) => void };
// `soon` calls the browser's own by its name: called as a part of this it throws, and the page never heard that a press had become a control's (2026-12-24).
const BROWSER: FingerWorld = { under: (x, y) => document.elementFromPoint(x, y), next: (then) => void setTimeout(then, 0), over: (then) => void setTimeout(then, CLICK_MS), soon: (then) => queueMicrotask(then) };

const far = (a: Place, b: Place): number => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);

/**
 * Gives each finger's tap its click where two are at it. Installed before the page hears a press. `acts`: told that the press
 * under way is a control's, and reads nothing (Tip.tsx `holdOnly`). Returns the uninstall.
 */
export function tapEach(acts: () => void, win: Window = window, world: FingerWorld = BROWSER): () => void {
  const down = new Map<number, Finger>();
  /** Taps that have lifted and whose click has not come. */
  let waiting: Finger[] = [];
  /** Taps given their click here, of which the browser may make one yet. */
  let given: Finger[] = [];
  /** Whether the last press was a finger's. */
  let finger = false;
  /** Once the browser has had its time to make a tap's click: a busy page gives it that when it has done what it does. */
  const late = (then: () => void): void => world.next(() => world.over(then));
  const done = (f: Finger): void => void (waiting = waiting.filter((w) => w !== f));

  /**
   * What a tap is on: the control it came down on, or that one drawn anew, and there the very word or sign under the finger,
   * as the browser's own click has it; where it came down on none, what stands there now. Regression (read in the code by a
   * game's lead, 2026-12-24): with a second finger resting on the glass the click was the whole button's, so a tap on a
   * marked word of a ware bought it, where one finger alone reads the word.
   */
  const onOf = (f: Finger): Element | null => {
    const there = world.under(f.clientX, f.clientY), at = controlOf(there);
    if (f.on?.isConnected === true) return at === f.on ? there : f.on;
    return f.on === null || isSame(f.on, at) ? there : null;
  };
  const give = (f: Finger): void => {
    done(f);
    const on = onOf(f);
    if (on === null) return;
    given.push(f);
    clickFor(on, f);
    late(() => void (given = given.filter((g) => g !== f)));
    // What it has brought under another finger is what that one taps: it came down where nothing took a tap, to read it.
    world.soon(() => {
      for (const o of down.values()) if (o.on === null && !o.moved && controlOf(world.under(o.clientX, o.clientY)) !== null) acts();
    });
  };
  const comes = (e: PointerEvent): void => {
    finger = e.pointerType === "touch";
    if (!finger) return void (waiting = []);
    const f: Finger = { id: e.pointerId, clientX: e.clientX, clientY: e.clientY, down: e, on: controlOf(e.target), both: down.size > 0, moved: false };
    for (const o of down.values()) o.both = true;
    down.set(f.id, f);
    // A browser may give a finger the number of one that has left the glass: from here on that is this one's.
    given = given.filter((g) => g.id !== f.id);
    const taps = waiting;
    waiting = [];
    for (const w of taps) if (far(w, f) > APART) give(w);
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
    else late(() => done(f));
  };
  const lost = (e: PointerEvent): void => void down.delete(e.pointerId);
  /** The tap a click of the browser's is of: its finger's by the number, or the nearest where it names no finger. */
  const tapOf = (e: MouseEvent): Finger | undefined => {
    const { pointerId, pointerType } = e as Partial<PointerEvent>;
    const taps = [...waiting, ...given];
    const own = taps.find((f) => f.id === pointerId);
    if (own !== undefined || pointerType === "touch") return own;
    return taps.filter((f) => far(e, f) <= APART).sort((a, b) => far(e, a) - far(e, b))[0];
  };
  const clicked = (e: MouseEvent): void => {
    const tap = isMade(e) ? undefined : tapOf(e);
    // A key's click has a detail of 0.
    if (finger && e.detail > 0 && (e as Partial<PointerEvent>).pointerType === "mouse") Object.defineProperty(e, "pointerType", { value: "touch" });
    if (tap === undefined) return;
    if (waiting.includes(tap)) return done(tap);
    given = given.filter((g) => g !== tap);
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  const how = { capture: true };
  const hears = [["pointerdown", comes], ["pointermove", moves], ["pointerup", lifts], ["pointercancel", lost], ["click", clicked]] as const;
  for (const [kind, on] of hears) win.addEventListener(kind, on as EventListener, how);
  return () => {
    for (const [kind, on] of hears) win.removeEventListener(kind, on as EventListener, how);
  };
}
