// A page that is left alone is not still. Every so often light goes over it, slowly, from the left of the window to the right,
// as over a leaf that is held a little otherwise, and all the gold on the page takes it as it goes by: the whole field in the
// wood, the small flowers of the diaper in Hasp and at the King's, and the fillets of every border. Out of doors something
// falls of itself meanwhile (Falls.tsx). It waits while anything plays, while a card is held or read and while the hand moves,
// and a press or the reading of something sends it off. It is moved by the compositor alone.

import type { RefObject } from "react";
import { useEffect, useRef } from "react";
import { useSnap } from "../../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../../packages/shell/src/stage/level.ts";

/** ms: the first one after the game is opened, from one to the next, how long one is under way, and how long nothing has played and no hand moved before. */
const FIRST = 4000, EVERY = [9000, 14000] as const, GOES = 5600, RESTS = 2500, OFF = 260;
/** What is read: over any of it the gold is still. */
export const READ = "[data-card], [data-intent-of], [data-status], .plate, [data-tip], .tip, button, [data-region='run-bar']";
const WAITS = '[data-busy="true"], [data-page-over^="drawer"], [data-held-card], [data-drag-ghost], [data-selected="true"], .tip, .card:hover';

/** What it goes over: told as it sets out, it returns what ends it, at once or as it fades. */
type Hears = () => (now: boolean) => void;
const hearers = new Set<Hears>();
let timer: ReturnType<typeof setTimeout> | undefined, due = FIRST, /** When a hand last moved or something was last seen to play. */ touched = 0, under: ((now: boolean) => void)[] = [];

function ends(now: boolean): void {
  const all = under;
  under = [];
  for (const end of all) end(now);
}
function look(): void {
  const now = performance.now(), wait = Math.max(due - now, touched + RESTS - now);
  clearTimeout(timer);
  if (hearers.size === 0) return;
  if (wait > 0) timer = setTimeout(look, wait);
  else if (document.hidden || document.querySelector(WAITS) !== null) {
    touched = now;
    timer = setTimeout(look, RESTS);
  } else {
    ends(true);
    under = [...hearers].map((h) => h());
    due = now + EVERY[0] + Math.random() * (EVERY[1] - EVERY[0]);
    timer = setTimeout(look, due - now);
  }
}
function hand(e: Event): void {
  touched = performance.now();
  if (under.length > 0 && (e.type !== "pointermove" || (e.target as Element).closest?.(READ) != null)) ends(false);
}
const HAND = ["pointermove", "pointerdown", "keydown", "wheel"] as const;

/** Whoever hears it is told of every one that sets out, till it hears no more. */
export function leftAlone(h: Hears): () => void {
  if (hearers.size === 0) for (const type of HAND) window.addEventListener(type, hand, { capture: true, passive: true });
  hearers.add(h);
  look();
  return () => {
    hearers.delete(h);
    if (hearers.size > 0) return;
    for (const type of HAND) window.removeEventListener(type, hand, { capture: true });
    clearTimeout(timer);
    ends(true);
  };
}

export const useMoves = (): boolean => levelOf(useSnap().shell.settings.motion) !== "off";

/** Half as wide as it is, px of the window, and how far it leans (sheet.ts `.b-light`). */
const half = (): number => Math.min(190, Math.max(100, innerWidth * 0.11)), LEANS = 0.18;
/** What of the element these stand in is lit as the light goes over it: `window` goes with the light, and what is `lit` in it stands still. */
export function useLight(on: boolean): { readonly window: RefObject<HTMLDivElement | null>; readonly lit: RefObject<HTMLDivElement | null> } {
  const goes = useRef<HTMLDivElement>(null), lit = useRef<HTMLDivElement>(null), moves = useMoves();
  useEffect(() => {
    const el = goes.current, still = lit.current, over = el?.parentElement;
    if (!on || !moves || el === null || still === null || over == null) return;
    return leftAlone(() => {
      const at = over.getBoundingClientRect(), k = at.width / over.offsetWidth, r = half() / k;
      if (!(k > 0)) return () => undefined;
      const wide = 2.04 * r + LEANS * over.offsetHeight, from = (-at.left - half()) / k - wide / 2, to = (innerWidth - at.left + half()) / k - wide / 2, time = { duration: GOES, easing: "linear" } as const;
      el.style.cssText = `width: ${wide.toFixed(0)}px; --half: ${r.toFixed(0)}px`;
      still.style.width = `${over.offsetWidth}px`;
      el.dataset["goes"] = "";
      const both = [el.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }], time), still.animate([{ transform: `translateX(${-from}px)` }, { transform: `translateX(${-to}px)` }], time)];
      const gone = (): void => { delete el.dataset["goes"]; for (const a of both) a.cancel(); };
      both[0]!.onfinish = gone;
      return (now) => {
        if (now || both[0]!.playState !== "running") return gone();
        el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: OFF, fill: "forwards" }).onfinish = (e) => { gone(); (e.target as Animation).cancel(); };
      };
    });
  }, [on, moves]);
  return { window: goes, lit };
}
