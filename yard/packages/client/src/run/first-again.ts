// The page's first script and its sheet, asked for again when they fail. Nothing of the game is there yet to do it, so
// this stands in the page itself (vite.config.ts), before them; every other file has assets/retry.ts.

import { AGAIN_MS } from "../shared/assets/retry.ts";

/** Written into the page as its own text, so it names nothing from outside. */
function askAgain(waits: readonly number[]): void {
  const times: Record<string, number> = {};
  addEventListener("error", (e) => {
    const lost = e.target;
    const url = lost instanceof HTMLScriptElement ? lost.src : lost instanceof HTMLLinkElement && lost.rel === "stylesheet" ? lost.href : "";
    if (url === "" || !(lost instanceof Element)) return;
    const n = times[url] ?? 0;
    times[url] = n + 1;
    if (n >= waits.length) return;
    setTimeout(() => {
      // An element that has failed asks for nothing more, and neither does its clone.
      const next = document.createElement(lost.tagName);
      for (const a of lost.attributes) next.setAttribute(a.name, a.value);
      lost.replaceWith(next);
    }, waits[n]);
  }, true);
}

export const firstAgain = `(${askAgain.toString()})(${JSON.stringify(AGAIN_MS)})`;
