// A phone that does not turn, its rotation locked or the page open in another app's own browser, plays all the same: on a
// press of the upright page's button (Upright.tsx) the page lies sideways in its window, and he holds the phone to it.
//
// A browser that turns the window on a press does it itself (`byBrowser`). In every other the page is drawn turned, in a
// frame of its own as wide as the window is high, laid over the window by a quarter turn. In a frame, and not by turning the
// root: 50 files of the shell and the games ask where a finger or a thing is, by a dozen names, viewport units and media
// queries among them, and of what lies in a frame the browser gives every one of them turned back already.
//
// The frame holds the game's own page once more, whole, and the page round it starts none (`standSideways`, before all else:
// node/early.ts `scriptOf`). It stays there however the phone is turned then: held on its side the frame is the window.
// Its top is the phone's left side, as the page asks one to turn it (Upright.tsx `Turning`), and so that a card taken up from
// the foot of the page is no swipe from the left edge, which leaves the page on an iPhone.

import type { Namespace } from "../game.ts";
import { KEY, storageKey } from "../game.ts";
import type { Insets } from "../layout/screens.ts";
import { NO_INSETS, smallestFor } from "../layout/screens.ts";
import { TURNED, fingerCanTouch } from "../theme/touch.ts";
import { setsOut } from "./lost.ts";
import { hostFrame, readWindow, tellInsets } from "./window.ts";

export const SIDEWAYS = "play-sideways";

/** On a page that can lie sideways: the script that stands before the game's has asked for it. */
const CAN = "data-can-lie";
/** What the frame's address has besides the page's: a browser opens no page in a frame of itself. */
const IN_FRAME = "sideways";
/** How long a browser may take to turn its window, ms. */
const TURNS_MS = 2500;
/** A turn's size may come late on iOS: read again this long after it (viewport.ts). */
const SETTLE_MS = 300;

/** Whether the button is worth showing here. */
export const canLieSideways = (): boolean => typeof document === "undefined" || (hostFrame() === null && document.documentElement.hasAttribute(CAN));

/** Turns the window itself: Chrome on Android does, for a page that fills the screen. False where the window has not turned, whatever the browser says of it (Chromium says yes for a phone it only plays at). */
async function byBrowser(): Promise<boolean> {
  const turn = screen.orientation as (ScreenOrientation & { readonly lock?: (to: "landscape") => Promise<void> }) | undefined;
  if (document.fullscreenEnabled !== true || typeof turn?.lock !== "function") return false;
  const till = performance.now() + TURNS_MS;
  try {
    await document.documentElement.requestFullscreen({ navigationUI: "hide" });
    let no = false;
    turn.lock("landscape").catch(() => (no = true));
    while (!no && performance.now() < till) {
      if (innerWidth > innerHeight) return true;
      await new Promise((on) => setTimeout(on, 50));
    }
  } catch {
    // It fills no screen here.
  }
  if (document.fullscreenElement !== null) await document.exitFullscreen().catch(() => undefined);
  return false;
}

/** Plays sideways from this press on, and whenever the page is opened again on this device. */
export async function playSideways(ns: Namespace): Promise<void> {
  try {
    localStorage.setItem(storageKey(ns, KEY.sideways), "1");
  } catch {
    // A browser that keeps nothing: this once.
  }
  if (await byBrowser()) return;
  // This page's script may be at work already, with a run in its hands: the page opens anew, and starts none.
  const url = new URL(location.href);
  url.searchParams.set(IN_FRAME, "0");
  setsOut();
  location.replace(url.href);
}

/** Whether this page is to lie sideways: he has pressed for it just now, or on this device before. */
function asked(ns: Namespace): boolean {
  if (new URLSearchParams(location.search).has(IN_FRAME)) return true;
  try {
    return localStorage.getItem(storageKey(ns, KEY.sideways)) !== null;
  } catch {
    return false;
  }
}

/** What the device keeps for itself of a window whose page lies in it with its top at the left. */
const lying = (i: Insets): Insets => ({ top: i.left, right: i.top, bottom: i.right, left: i.bottom });

/** The frame's place in the window: a quarter turn where that is a phone's held upright (a tablet's shows a desk's page as it is), and smaller where the page would not fit it (an iPhone SE in another app's browser: 530 high). */
export function placeIn({ w, h, insets }: { readonly w: number; readonly h: number; readonly insets: Insets }): { readonly w: number; readonly h: number; readonly insets: Insets; readonly turned: boolean; readonly transform: string } {
  const lies = h > w && w < smallestFor(["desk"]).w, of = lies ? lying(insets) : insets, [long, short] = lies ? [h, w] : [w, h];
  const by = Math.min(1, (long - of.left - of.right) / smallestFor(["phone"]).w), px = (n: number) => n / by;
  return { w: px(long), h: px(short), insets: of === NO_INSETS ? of : { top: px(of.top), right: px(of.right), bottom: px(of.bottom), left: px(of.left) }, turned: lies, transform: `${lies ? `translateY(${h}px) rotate(-90deg)` : ""} scale(${by})`.trim() };
}

const same = (a: Insets, b: Insets): boolean => a.top === b.top && a.right === b.right && a.bottom === b.bottom && a.left === b.left;

/** Whether he writes in a field of the page in the frame: a keyboard that takes a part of the window turns nothing. */
const writes = (frame: HTMLIFrameElement): boolean => frame.contentDocument?.activeElement?.matches("input, textarea") === true;

/**
 * Lays the page sideways, where he has asked for it, and says so: nothing else is to start in this one. `under`: what
 * stands in `root` until the page in the frame has drawn itself.
 */
export function standSideways(ns: Namespace, root: HTMLElement, under: () => string | null): boolean {
  const mine = hostFrame();
  if (mine !== null) {
    const turns = () => document.documentElement.toggleAttribute(TURNED, mine.hasAttribute(TURNED));
    turns();
    addEventListener("resize", turns);
    return false;
  }
  document.documentElement.setAttribute(CAN, "");
  if (!fingerCanTouch() || !asked(ns)) return false;
  root.innerHTML = under() ?? root.innerHTML;
  const frame = document.createElement("iframe"), url = new URL(location.href);
  url.searchParams.set(IN_FRAME, "1");
  frame.src = url.href;
  // An address that is sent on opens as anybody's.
  url.searchParams.delete(IN_FRAME);
  history.replaceState(history.state, "", url);
  frame.title = document.title;
  frame.allow = "autoplay; fullscreen; clipboard-write";
  frame.style.cssText = "position:fixed;left:0;top:0;border:0;transform-origin:0 0;opacity:0";
  let was = { w: 0, h: 0, insets: NO_INSETS };
  const lay = () => {
    const now = readWindow(), { w, h, insets } = now;
    if (w === was.w && (h === was.h ? same(insets, was.insets) : h < was.h && writes(frame))) return;
    was = now;
    const at = placeIn(now);
    Object.assign(frame.style, { width: `${at.w}px`, height: `${at.h}px`, transform: at.transform });
    frame.toggleAttribute(TURNED, at.turned);
    tellInsets(frame, at.insets);
  };
  const turns = () => {
    lay();
    setTimeout(lay, SETTLE_MS);
  };
  addEventListener("resize", turns);
  visualViewport?.addEventListener("resize", turns);
  addEventListener("orientationchange", turns);
  lay();
  // The page round it neither moves nor scrolls, and what stood in it goes once the game's own page covers it.
  document.body.style.cssText = "position:fixed;inset:0;overflow:hidden";
  frame.addEventListener("load", () => {
    standsSideways(frame);
    setTimeout(() => root.replaceChildren(), SETTLE_MS);
    frame.contentWindow?.focus();
    // An iPhone moves the window to the field he writes in, and leaves it there.
    frame.contentWindow?.addEventListener("focusout", () => setTimeout(() => scrollTo(0, 0), SETTLE_MS));
  });
  document.body.append(frame);
  return true;
}

/** The page in the frame has drawn itself: it is seen from the next frame on. */
export function standsSideways(frame: HTMLIFrameElement | null = hostFrame()): void {
  if (frame !== null) requestAnimationFrame(() => requestAnimationFrame(() => (frame.style.opacity = "1")));
}
