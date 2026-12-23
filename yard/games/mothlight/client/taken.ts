// What is bought, found or given away on a page with a picture of its own is seen to go: a card flies into the deck, a
// relic among the relics, and a card given to the fire goes into it. It was gone between one frame and the next (filmed
// 2026-12-23). A number of the run bar that takes something in answers it.

import { copyOf, fly, middle } from "./turning.ts";

/** How long a thing takes to where it goes, and a number to answer, in ms at the plain speed. */
const GOES_MS = 560, BUMP_MS = 300;

/** A number that has taken something in swells, and is as it was. */
export function bump(at: Element | null, pace: number): void {
  const item = at?.closest("button, [role=img], [data-region]") ?? at;
  if (pace > 0 && item instanceof HTMLElement && typeof item.animate === "function") item.animate([{ scale: 1 }, { scale: 1.28, offset: 0.35 }, { scale: 1 }], { duration: BUMP_MS * pace, easing: "ease-out" });
}

/** What of `pressed` goes, once its action is done: the card on it, or the relic. */
const thingOf = (pressed: Element): HTMLElement | null => {
  const thing = pressed.querySelector(".card") ?? pressed.querySelector('[data-art^="relic/"]');
  return thing instanceof HTMLElement ? thing : null;
};

/** `pressed`: the control of an action of the game's, as it is pressed. `page`: the page it stands on, which may be about to go. */
export function takeAway(pressed: Element, page: HTMLElement, pace: number): void {
  const thing = thingOf(pressed), home = page.parentElement;
  if (pace === 0 || thing === null || home === null || typeof thing.animate !== "function") return;
  const burns = pressed.closest('[data-zone="burn"]') !== null;
  const at = burns ? page.querySelector("[data-fire]") : document.querySelector(thing.matches(".card") ? '[data-value-of="deck"]' : '[data-region="run-bar"] [data-region="relics"], [data-value-of="deck"]');
  const k = home.offsetWidth === 0 ? 1 : home.getBoundingClientRect().width / home.offsetWidth, r = thing.getBoundingClientRect(), from = middle(thing, home);
  const w = r.width / k, h = r.height / k, big = thing.offsetWidth === 0 ? 1 : w / thing.offsetWidth;
  const copy = copyOf(thing), held = document.createElement("div");
  held.setAttribute("aria-hidden", "true");
  held.className = burns ? "taken taken-burns" : "taken";
  Object.assign(held.style, { position: "absolute", left: `${from.x - w / 2}px`, top: `${from.y - h / 2}px`, width: `${w}px`, height: `${h}px`, zIndex: "4", pointerEvents: "none" });
  Object.assign(copy.style, { position: "absolute", left: "0", top: "0", margin: "0", width: `${thing.offsetWidth}px`, height: `${thing.offsetHeight}px`, transform: `scale(${big})`, transformOrigin: "0 0" });
  held.append(copy);
  home.append(held);
  const to = at === null ? { x: from.x, y: from.y - 40 } : middle(at, home);
  const way = fly(held, to.x - from.x, to.y - from.y, GOES_MS * pace, burns ? 0.3 : 0.1);
  void way.finished.then(() => { held.remove(); if (!burns) bump(at, pace); else if (at !== null) flare(at, pace); }, () => held.remove());
}

/** The fire takes what it was given. */
function flare(at: Element, pace: number): void {
  if (at instanceof HTMLElement && typeof at.animate === "function") at.animate([{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1.15, offset: 0.25 }, { opacity: 0, scale: 1.4 }], { duration: 520 * pace, easing: "ease-out" });
}
