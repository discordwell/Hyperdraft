// A picture that did not come is asked for again for as long as the page wants it. The owner's line drops: its gateway
// refuses every new connection for some seconds, or some minutes. Regression (2026-12-23): a hand drawn at such a moment
// kept the browser's torn pictures for the rest of the fight, and a stage its empty place, for nothing asked again.

import { askFor } from "./coming.ts";

/** How long after each try that failed the next is made; the last of these after every one from then on. */
export const AGAIN_MS: readonly number[] = [1000, 2000, 4000, 8000, 15000];

/** A picture asked for again, for every part of the page that wants it. */
type Asking = { readonly who: Set<() => void>; stop: () => void };
const asking = new Map<string, Asking>();

/**
 * Asks again for a picture that did not come until it has: the browser then holds it, and `came` is called, once. The call
 * this returns gives it up. Nothing for a picture held in its own address, which comes no better a second time.
 */
export function again(url: string, came: () => void): () => void {
  if (typeof Image === "undefined" || url.startsWith("data:") || url.startsWith("blob:")) return () => {};
  const a = asking.get(url) ?? ask(url);
  a.who.add(came);
  return () => {
    a.who.delete(came);
    if (a.who.size > 0 || asking.get(url) !== a) return;
    a.stop();
    asking.delete(url);
  };
}

function ask(url: string): Asking {
  const a: Asking = { who: new Set(), stop: () => {} };
  let tries = 0;
  const wait = (): void => {
    const go = (): void => {
      a.stop();
      get();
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
      for (const came of [...a.who]) came();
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
