// A quick player knows where the next page has its control, and presses there while the page is still turning: the page on
// the glass takes no press by then (app/turn.ts "goes"), and the one that comes was not there yet, so the press was lost
// (a game's lead, 2026-12-23). It is kept, and is a press of the page that comes, once that page stands on the glass: until
// then the browser gives a press to neither, though the page is drawn (app/turn.ts "comes").
//
// Only a press that is sure to be meant for it:
// - He turned the page himself, just now (`byHand`). One that turned as a replay came to its end took him by surprise: of a
//   press made then only one on a sign that stands in one place on every page and opens something over it is kept.
// - It is not the second of two quick ones: made where he turned the page, it was meant for what stood there (again.ts).
// - It came down on no other control of the page that goes, which he had before his eyes. The same control on both is.
// - The page that comes does not begin with a replay that a press hurries on.
// A sign that opens something over any page and moves by a name of its own (app/turn.ts `view-transition-name`) is a picture
// over both pages until the turn is over, and the browser gives a press on it to what lies beneath. It is the sign's, and
// nothing beneath hears it. Regression (2026-12-24, walked): the map's sign did nothing for a third of a second as a won
// fight turned into its three cards, and the menu's, pressed as a drawer went, was the first press in the fight under it.
// So is a line of UNDO's list (ui/WayBack.tsx), which lies over the page that turns as he points along it. Regression
// (2026-12-27, in a browser): pressed as the page it shows was still coming, a line did nothing.
// But UNDO takes every press (app/App.tsx): one made on it while the page that goes is a picture is a press of the next
// page's UNDO, wherever that stands, whatever turned the page and whatever plays there that it can take back. Regressions
// (2026-12-24): pressed half a second after a card was taken, as the page turned, it took nothing back; and of six quick
// presses over one change of page five took a step back. They are counted, and each is given to the page the one before led to.
// Where the page has its UNDO elsewhere by then, he presses on where it stood: made soon after the last (`UNDO_AGAIN_MS`), that
// is UNDO's too, and nothing there hears it. Regressions: (2026-12-24, in a browser) of six quick presses, back from a reward
// into its fight, one took a step back; (2026-12-25, a player's look by finger) the UNDO on a held card's sheet went with the
// sheet, and a second tap there a third of a second later opened the map, whose sign had been under it.
//
// While the page that comes is made whole under the picture of the one that goes (app/turn.ts `holds`) that picture stands as
// if nothing had been pressed, and the browser does not say what of it a press came down on: only one made just after the
// press that turned the page (`SOON_MS`) is the next page's. Regression (2026-12-24, somebody who knew where the Shop stood on
// the map): with every picture here the wait is two or three frames long, and a press made in them went nowhere.
//
// A page may begin with something that plays, as a map does while what he was paid is told. A press made on that page ends it
// and goes on to what it is on (app/App.tsx `mouseGoesOn`), and so does one kept for it. Regression (2026-12-24, the same
// player's Shop, traced in a browser): the kept one was dropped there, and one a moment later worked. A fight's opening it
// does not end: he had not seen what would lie there.
//
// However long that page takes, the last press made is what he waits for. It is a click like any other from there on: what a
// page holds back from a press (ui/settle.ts) it holds back from this one.

import type { PressAt } from "./again.ts";
import { isAgain } from "./again.ts";
import { clickFor, isKept, keptClick, swallowReleaseClick } from "./click.ts";

/** The longest after a press that a page still turns by it: a card's flight goes before some (470 ms). */
const TURNS_MS = 600;
/** For how long after the press that turned the page one on the picture of it is meant for the next. */
const SOON_MS = 800;
/** For how long after a press on UNDO one where it stood is UNDO's: somebody who takes back step after step looks at the table and not at his finger, and taps slower than a double click. */
const UNDO_AGAIN_MS = 800;
/** How far a press moves, in the window's pixels, before it is a drag. */
const STEADY = 8;

/** What stands before him over any page, whichever comes under it: a sign that opens something there, and a line of UNDO's list. */
const OVER_ANY = "[data-opens-over], [data-way]";

/** The press that turns a page now, or null where the last one was too long ago to have. */
export const byHand = (last: PressAt | null, now: number): PressAt | null => (last !== null && now - last.at < TURNS_MS ? last : null);

/** What takes a press. */
const CONTROL = 'button:not(:disabled), a[href], [role=button]:not([aria-disabled=true]), [data-action-key], [data-card-uid]';
/** What a control is on every page alike (the deck's, the menu's): "" for one that is this page's alone, null for no control. */
const nameOf = (el: Element | null): string | null => {
  const on = el?.closest(CONTROL) ?? null;
  return on === null ? null : on.closest("[data-action-key], [data-card-uid]") !== null ? "" : (on.getAttribute("data-control") ?? "");
};

/** The control it is, by what it does where it says so: the page may draw it anew. */
const thingOf = (el: Element): unknown => ((on) => on?.getAttribute("data-action-key") ?? on?.getAttribute("data-control") ?? on)(el.closest(CONTROL));

const UNDO = "undo", UNDO_AT = `[data-control="${UNDO}"]`;

/** What it reads of the store (app/store.ts). */
export type Pages = {
  readonly turning: "goes" | "comes" | "came" | null;
  readonly turnedBy: PressAt | null;
  readonly waits: boolean;
  readonly page: { readonly follow: (fn: () => void) => () => void };
  interceptsInput(): boolean;
  /** Whether UNDO takes back what plays. */
  undoesNow(): boolean;
  /** Has what the page that came begins with at its end, for a press on a thing of that page; false where it plays on. */
  endsOpening(): boolean;
};
/** The page's part of it. */
export type PressWorld = {
  readonly under: (x: number, y: number) => Element | null;
  /** The sign that stands there as a picture of its own while the page turns, which `under` does not see. */
  readonly sign: (x: number, y: number) => Element | null;
  /** The UNDO of the page as it is now, which stands there under the picture too; none under what lies over the page. */
  readonly undo: () => Element | null;
  readonly next: (then: () => void) => void;
  /** Whether a press fell on no page: the browser gives it to the root while it draws none. */
  readonly fell: (on: EventTarget | null) => boolean;
};
/** Whether a press fell on no page, as one page gave way to the next. */
export const fellBetween = (on: EventTarget | null): boolean => on === document.documentElement;
/** Whether it, or what it is part of, moves by a name of its own: the page's root has one that is every page's. */
const named = (el: Element | null): boolean => el !== null && el !== document.documentElement && (!["", "none"].includes(getComputedStyle(el).getPropertyValue("view-transition-name")) || named(el.parentElement));
const signAt = (x: number, y: number): Element | null =>
  [...document.querySelectorAll("[data-opens-over]")].find((el) => {
    const r = el.getBoundingClientRect();
    return x >= r.left && x < r.right && y >= r.top && y < r.bottom && el.closest("[inert]") === null && named(el);
  }) ?? null;
const undoOf = (): Element | null => [...document.querySelectorAll(`${UNDO_AT}:not(:disabled)`)].find((el) => el.closest("[inert]") === null) ?? null;
const isOn = (el: Element | null, p: PressAt): boolean => ((r) => r !== undefined && p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom)(el?.getBoundingClientRect());
const BROWSER: PressWorld = { under: (x, y) => document.elementFromPoint(x, y), sign: signAt, undo: undoOf, next: (then) => void setTimeout(then, 0), fell: fellBetween };
/** Whether the page that comes is still to stand on the glass. */
const toCome = ({ turning }: Pages): boolean => turning === "goes" || turning === "comes";

/** Keeps the presses made while a page turns for the page that comes. Installed once the store's pages turn (`installTurns`). Returns the uninstall. */
export function keepPresses(store: Pages, win: Window = window, world: PressWorld = BROWSER): () => void {
  let kept: { readonly id: number; readonly at: PressAt; readonly on: string | null; /** Only for a sign that opens something over any page. */ readonly sign: boolean; /** How often it was made: more than once on UNDO alone. */ readonly times: number; up: boolean } | null = null;
  /** The last press, where that was UNDO's. */
  let undone: PressAt | null = null;
  const give = (): void => {
    const k = kept;
    if (k === null || !k.up || toCome(store)) return;
    kept = null;
    if (k.on === UNDO) {
      const undo = world.undo();
      if (undo === null || (store.interceptsInput() && !store.undoesNow())) return;
      if (k.times > 1) kept = { ...k, times: k.times - 1 };
      const { left, right, top, bottom } = undo.getBoundingClientRect();
      clickFor(undo, { clientX: (left + right) / 2, clientY: (top + bottom) / 2 }, keptClick);
      // Once the page has drawn what this one took back; where that turns the page, once the next stands (`follow`).
      if (kept !== null) world.next(give);
      return;
    }
    const el = (store.turning === null ? null : world.sign(k.at.x, k.at.y)) ?? world.under(k.at.x, k.at.y);
    const on = nameOf(el), opens = el?.closest(OVER_ANY) != null;
    if (el === null || on === null || (k.on !== null && (on === "" || k.on !== on)) || (k.sign && !opens)) return;
    const press = (it: Element): void => clickFor(it, { clientX: k.at.x, clientY: k.at.y }, keptClick);
    // What the page that comes begins with waits under what a sign opens (app/App.tsx `PageStands`).
    if (opens || !store.interceptsInput()) return press(el);
    if (!store.endsOpening()) return;
    const thing = thingOf(el);
    // Where it stands once the page is drawn with that at its end.
    world.next(() => {
      const now = world.under(k.at.x, k.at.y);
      if (now !== null && thingOf(now) === thing) press(now);
    });
  };
  const down = (e: PointerEvent): void => {
    const at = { x: e.clientX, y: e.clientY, at: e.timeStamp }, by = store.turnedBy;
    const last = kept, before = undone;
    kept = undone = null;
    if (e.button !== 0 || !e.isPrimary) return;
    const on = e.target instanceof Element ? e.target : null;
    const undo = (): void => {
      undone = at;
      kept = { id: e.pointerId, at, on: UNDO, sign: false, times: last?.on === UNDO && last.up ? last.times + 1 : 1, up: false };
    };
    if (on?.closest(UNDO_AT) != null) undone = at;
    else if (before !== null && isAgain(before, at, before.at, UNDO_AGAIN_MS) && !isOn(world.undo(), before)) {
      e.stopImmediatePropagation();
      swallowReleaseClick(win, isKept);
      return undo();
    }
    if (store.turning === null || (store.waits && (store.turning === "goes" || by === null || at.at - by.at >= SOON_MS))) return;
    const sign = store.turning === "goes" ? null : world.sign(at.x, at.y);
    if (sign !== null && !sign.contains(on)) {
      e.stopImmediatePropagation();
      swallowReleaseClick(win, isKept);
    } else if (store.turning === "came" || (store.turning === "comes" && !world.fell(on))) {
      // The page that comes takes it itself.
      return;
    }
    const seen = nameOf(sign ?? on);
    // On the page itself, which is no picture yet, UNDO has taken it.
    if (seen === UNDO) return;
    if (seen === null && isOn(world.undo(), at)) return undo();
    if (by !== null && isAgain(by, at, at.at)) return;
    // The second of two quick ones is the first's.
    if (last !== null && isAgain(last.at, at)) return void (kept = { ...last, id: e.pointerId, up: false });
    kept = { id: e.pointerId, at, on: seen, sign: by === null, times: 1, up: false };
  };
  const up = (e: PointerEvent): void => {
    if (kept === null || kept.id !== e.pointerId) return;
    if (Math.hypot(e.clientX - kept.at.x, e.clientY - kept.at.y) > STEADY) return void (kept = null);
    kept.up = true;
    // After the click the browser makes of it, which goes nowhere.
    world.next(give);
  };
  const gone = (e: PointerEvent): void => void (kept?.id === e.pointerId && (kept = null));
  const how = { capture: true, passive: true };
  win.addEventListener("pointerdown", down, how);
  win.addEventListener("pointerup", up, how);
  win.addEventListener("pointercancel", gone, how);
  const off = store.page.follow(give);
  return () => {
    off();
    win.removeEventListener("pointerdown", down, how);
    win.removeEventListener("pointerup", up, how);
    win.removeEventListener("pointercancel", gone, how);
  };
}
