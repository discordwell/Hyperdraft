// A picture that did not come is asked for again for as long as the page wants it. The owner's line drops: its gateway
// refuses every new connection for some seconds, or some minutes. Regression (2026-12-23): a hand drawn at such a moment
// kept the browser's torn pictures for the rest of the fight, and a stage its empty place, for nothing asked again.

import { NOTHING, askFor } from "./coming.ts";

/** How long after each try that failed the next is made; the last of these after every one from then on. */
export const AGAIN_MS: readonly number[] = [1000, 2000, 4000, 8000, 15000];

/** A part of the page that wants a picture: what is called once it is here, and whether it still wants it. */
type Wants = { readonly came: () => void; readonly still: () => boolean };
/** A picture asked for again, for every part of the page that wants it. */
type Asking = { readonly who: Set<Wants>; stop: () => void };
const asking = new Map<string, Asking>();

/**
 * Asks again for a picture that did not come until it has: the browser then holds it, and `came` is called, once. The call
 * this returns gives it up, and so does `still`, asked before each try, once it says no. Nothing for a picture held in its
 * own address, which comes no better a second time.
 */
export function again(url: string, came: () => void, still: () => boolean = () => true): () => void {
  if (typeof Image === "undefined" || held(url)) return () => {};
  const a = asking.get(url) ?? ask(url), wants: Wants = { came, still };
  a.who.add(wants);
  return () => {
    a.who.delete(wants);
    if (a.who.size > 0 || asking.get(url) !== a) return;
    a.stop();
    asking.delete(url);
  };
}

const held = (url: string): boolean => url.startsWith("data:") || url.startsWith("blob:");

/** A picture as a page draws one: an `<img>`, or an `<image>` in a drawing. */
type Picture = HTMLImageElement | SVGImageElement;
const isPicture = (x: EventTarget | null): x is Picture => x instanceof HTMLImageElement || (typeof SVGImageElement !== "undefined" && x instanceof SVGImageElement);
const addressOf = (p: Picture): string => (p instanceof HTMLImageElement ? p.src : p.href.baseVal);
const show = (p: Picture, url: string): void => void (p instanceof HTMLImageElement ? (p.src = url) : (p.href.baseVal = url));

/**
 * The same for every picture that a game's own page draws and no part of the shell's, once for the whole page. A picture's
 * error does not bubble, and is heard on its way down. Until it has come nothing stands in its place, not the browser's torn
 * one, and its page is not told that it is here. Regression (a run in one game, 2026-12-27): the cart that fetches a beaten beast
 * stood empty, and would have to the end, though the line was back.
 */
export function everyPicture(page: Document): void {
  /** What each picture that did not come is to show. */
  const lost = new WeakMap<Picture, string>();
  page.addEventListener("error", ({ target: p }) => {
    if (!isPicture(p)) return;
    const url = addressOf(p);
    if (url === "" || held(url)) return;
    lost.set(p, url);
    show(p, NOTHING);
    const waits = (): boolean => p.isConnected && lost.get(p) === url && addressOf(p) === NOTHING;
    again(url, () => waits() && show(p, url), waits);
  }, true);
  page.addEventListener("load", (e) => {
    if (isPicture(e.target) && lost.has(e.target) && addressOf(e.target) === NOTHING) e.stopPropagation();
  }, true);
}

function ask(url: string): Asking {
  const a: Asking = { who: new Set(), stop: () => {} };
  let tries = 0;
  const wait = (): void => {
    const go = (): void => {
      a.stop();
      for (const w of a.who) if (!w.still()) a.who.delete(w);
      if (a.who.size > 0) get();
      else asking.delete(url);
    };
    const timer = setTimeout(go, AGAIN_MS[Math.min(tries++, AGAIN_MS.length - 1)]);
    // The browser may know the line is back before the wait is over.
    globalThis.addEventListener?.("online", go);
    a.stop = () => {
      clearTimeout(timer);
      globalThis.removeEventListener?.("online", go);
    };
  };
  const get = (): void => {
    const img = new Image();
    // The page waits for it while it is on its way (coming.ts), and not between two tries.
    const over = askFor(url);
    a.stop = () => {
      over();
      img.onload = null;
      img.onerror = null;
    };
    img.onload = () => {
      a.stop();
      asking.delete(url);
      for (const { came } of [...a.who]) came();
    };
    img.onerror = () => {
      a.stop();
      wait();
    };
    img.src = url;
  };
  asking.set(url, a);
  wait();
  return a;
}
