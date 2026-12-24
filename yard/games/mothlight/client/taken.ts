// What is bought, found or given away on a page with a picture of its own is seen to go: a card flies into the deck, a
// relic among the relics, and a card given to the fire goes into it. It was gone between one frame and the next (filmed
// 2026-12-23). What takes something in answers it.

import { play } from "./audio/hand.ts";
import { DEED } from "./road/skin/deeds.ts";
import { sew } from "./sewn.ts";
import { moved } from "./stall.ts";
import type { Sum } from "./sums.ts";
import { holds, saidOf } from "./sums.ts";
import { TURNS, copyOf, fly, middle } from "./turning.ts";

/** How long a thing takes to where it goes, and a number to answer, in ms at the plain speed. */
export const GOES_MS = 560;
const BUMP_MS = 300;

/** Where a page has a fire: that page may be gone, and another with it there, as the card gets to it. */
const FIRE = ".road-flare";

/** What has taken something in answers it: a number swells and is as it was, a lamp of the string flares up as it is hung and swings till it is still. */
export function bump(at: Element | null, pace: number): void {
  const item = at?.closest(".held-relic, button, [role=img], [data-region]") ?? at;
  if (pace === 0 || !(item instanceof HTMLElement) || typeof item.animate !== "function") return;
  if (!item.matches(".held-relic")) return void item.animate([{ scale: 1, filter: "brightness(1)" }, { scale: 1.28, filter: "brightness(1.5)", offset: 0.35 }, { scale: 1, filter: "brightness(1)" }], { duration: BUMP_MS * pace, easing: "ease-out" });
  item.querySelector(".lamp-flare")?.animate([{ opacity: 1, scale: 0.4 }, { opacity: 1, scale: 1, offset: 0.2, easing: "ease-out" }, { opacity: 0, scale: 1.1 }], { duration: 760 * pace });
  item.animate([0, 13, -9, 6, -3, 0].map((turn, i) => ({ rotate: `${turn}deg`, scale: i === 1 ? 1.3 : 1, transformOrigin: "50% 0", easing: "ease-in-out" })), { duration: 900 * pace });
}

/** Where the next relic will hang, and the last one that does. */
export const HOOK = '[data-region="run-bar"] [data-hook="next"]';
export const lastRelic = (): Element | null => document.querySelector('[data-region="run-bar"] [data-region="relics"]')?.lastElementChild ?? null;
/** How small a thing `wide` px across on the screen has to be to have the size of the lamp `at`; null where that is none. */
export function asLamp(at: Element | null, wide: number): number | null {
  const lamp = at?.closest(".held-relic, [data-hook]"), w = (lamp?.querySelector(".lamp-picture") ?? lamp)?.getBoundingClientRect().width ?? 0;
  return w > 0 && wide > 0 ? w / wide : null;
}

/** What of `pressed` goes, once its action is done: the card on it, or the relic. */
const thingOf = (pressed: Element): HTMLElement | null => {
  const thing = pressed.querySelector(".card") ?? pressed.querySelector('[data-art^="relic/"]');
  return thing instanceof HTMLElement ? thing : null;
};

/** Where the last card given on a dark page lay as it was pressed. An answer there is told by the page itself (road/deeds.tsx), and a phone's card is read in a sheet that is gone by then. */
let lay: DOMRect | null = null;
export const pickedAt = (): DOMRect | null => lay;

/**
 * `pressed`: the control of an action of the game's, as it is pressed. `page`: the page it stands on, which may be about to
 * go. `over`: what the thing flies over, where it does not lie on the page itself (a phone's sheet), and, where it is sewn
 * first, the card as it was.
 */
export function takeAway(pressed: Element, page: HTMLElement, pace: number, over?: { readonly home: HTMLElement; readonly sews: HTMLElement | null; /** See sewn.ts, `comesUp`. */ readonly clear: number | null }): void {
  const thing = thingOf(pressed), home = over?.home ?? page.parentElement;
  if (page.dataset["region"] === "dark") { lay = thing?.getBoundingClientRect() ?? null; return; }
  if (pace === 0 || thing === null || home === null || typeof thing.animate !== "function") return;
  // A phone's card is read over the page that burns it.
  const burns = (page.contains(pressed) ? pressed.closest('[data-zone="burn"]') : page.querySelector('[data-zone="burn"]')) !== null, card = thing.matches(".card");
  const at = burns ? page.querySelector(FIRE) : document.querySelector(card ? '[data-value-of="deck"]' : `${HOOK}, [data-value-of="deck"]`);
  const k = home.offsetWidth === 0 ? 1 : home.getBoundingClientRect().width / home.offsetWidth, r = thing.getBoundingClientRect(), from = middle(thing, home);
  const w = r.width / k, h = r.height / k, big = thing.offsetWidth === 0 ? 1 : w / thing.offsetWidth;
  /** A copy in its own px, drawn as large as the thing lies there. */
  const drawn = (el: HTMLElement): HTMLElement => {
    const copy = copyOf(el);
    Object.assign(copy.style, { position: "absolute", left: "0", top: "0", margin: "0", width: `${thing.offsetWidth}px`, height: `${thing.offsetHeight}px`, transform: `scale(${big})`, transformOrigin: "0 0" });
    return copy;
  };
  const held = document.createElement("div"), face = document.createElement("div"), was = over?.sews ?? null;
  held.setAttribute("aria-hidden", "true");
  held.className = burns ? "taken taken-burns" : "taken";
  Object.assign(held.style, { position: "absolute", left: `${from.x - w / 2}px`, top: `${from.y - h / 2}px`, width: `${w}px`, height: `${h}px`, zIndex: over === undefined ? "4" : "calc(var(--z-dialog) + 2)", pointerEvents: "none" });
  Object.assign(face.style, { position: "absolute", inset: "0" });
  face.append(drawn(thing));
  held.append(face);
  home.append(held);
  const to = at === null ? { x: from.x, y: from.y - 40 } : middle(at, home), sewn = was !== null && sew(face, drawn(was), pace, TURNS.sews, over!.clear).length > 0;
  const sum = card ? "deck" : "relics", lands = sewn ? () => {} : holds(sum, saidOf(sum));
  const lamp = card || burns ? null : asLamp(at, r.width);
  const way = fly(held, to.x - from.x, to.y - from.y, GOES_MS * pace, burns ? 0.3 : lamp ?? 0.1, sewn ? TURNS.sews * pace : 0, lamp !== null);
  void way.finished.then(() => { held.remove(); lands(); if (!burns) bump(card ? at : lastRelic() ?? at, pace); else if (at !== null) flare(at.isConnected ? at : document.querySelector(FIRE), pace); }, () => { held.remove(); lands(); });
}

/** The fire takes what it was given. */
function flare(at: Element | null, pace: number): void {
  if (at instanceof HTMLElement && typeof at.animate === "function") moved("flares", at.animate([{ opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1.15, offset: 0.25 }, { opacity: 0, scale: 1.4 }], { duration: 520 * pace, easing: "ease-out" }));
}

/** One button after another in a purse, no two that follow each other alike. */
const RATES = [1, 1.13, 0.92, 1.2, 1.05, 0.88, 1.16, 0.96] as const;

/** How many pour at most of what is not shown one by one, how long after one another, in ms at the plain speed, how long each is on its way, and how wide the least of them is as it sets out. */
const POURS = 6, NEXT_MS = 70, POUR_MS = 520, WIDE = 64;
/** How long its sum is still read once the last of it has landed. */
const READ_MS = 700;

/** What pours is a copy of what lies there, or, where that is a sign beside a price, a button. */
function coin(src: HTMLElement): HTMLElement {
  if (src.dataset["pays"] === undefined) return copyOf(src);
  const one = document.createElement("i");
  one.setAttribute("data-leaving", "");
  one.innerHTML = DEED.button;
  return one;
}

/**
 * What a fight paid, or a shop for a light, goes to its number in the boat, `value`: a few small ones leave `from`, or,
 * where it shows each (`data-one`), every one of them from where it lies. The number counts them as they come, from what
 * it `was` up by `n`, answers the first and the last, and each is heard as it gets there.
 */
export function pour(from: HTMLElement, value: string, paid: { readonly of: Sum; readonly was: number; readonly n: number }, pace: number, after: number, page = from.closest<HTMLElement>(".shore")): void {
  const home = page?.parentElement, at = document.querySelector(`[data-value-of="${value}"]`);
  if (pace === 0 || home == null || at === null || typeof from.animate !== "function") return;
  const each = [...from.querySelectorAll<HTMLElement>("[data-one]")], many = each.length || Math.min(POURS, paid.n);
  const to = middle(at, home), lands = holds(paid.of, paid.was), upTo = (i: number): number => Math.round((paid.n * i) / many);
  // The row slides in: what leaves it leaves the place it comes to.
  const row = from.closest(".paid-row"), slid = row === null ? 0 : Number.parseFloat(getComputedStyle(row).translate) || 0, a = middle(from, home), size = from.offsetWidth * 0.5;
  for (let i = 0; i < many; i++) {
    const own = each[i], src = own ?? from, m = own === undefined ? { x: a.x + (((i * 37) % 11) - 5) * size * 0.06, y: a.y + (((i * 53) % 9) - 4) * size * 0.06 } : middle(own, home);
    const one = coin(src), x = m.x - slid, y = m.y, big = own === undefined ? Math.max(1, WIDE / from.offsetWidth) : 1.7;
    one.setAttribute("aria-hidden", "true");
    Object.assign(one.style, { position: "absolute", left: `${x - src.offsetWidth / 2}px`, top: `${y - src.offsetHeight / 2}px`, width: `${src.offsetWidth}px`, height: `${src.offsetHeight}px`, zIndex: "4", pointerEvents: "none", margin: "0" });
    home.append(one);
    const bend = 40 + ((i * 29) % 7) * 12;
    const way = one.animate(
      [
        { translate: "0 0", scale: 0.4 * big, opacity: 0, easing: "ease-out" },
        { translate: `${((i % 3) - 1) * bend * 0.4}px ${-bend}px`, scale: 0.52 * big, opacity: 1, offset: 0.3, easing: "cubic-bezier(0.5, 0, 0.8, 0.5)" },
        { translate: `${to.x - x}px ${to.y - y}px`, scale: 0.26 * big, opacity: 1, offset: 0.96 },
        { translate: `${to.x - x}px ${to.y - y}px`, scale: 0.1, opacity: 0 },
      ],
      { duration: POUR_MS * pace, delay: (after + NEXT_MS * i) * pace, fill: "both" },
    );
    // What has gone into the purse no longer lies here (from film, 2026-12-24: the four buttons and their +4 lay on the page to
    // its end). The first stays by its number until both go: "+5" stood alone then, beside a heart (a stranger, 2026-12-24).
    if (i > 0) own?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90 * pace, delay: (after + NEXT_MS * i) * pace, fill: "forwards" });
    const come = (): void => {
      one.remove();
      play(paid.of === "gold" ? "gold.one" : "heart.one", { rate: RATES[i % RATES.length]!, gain: i === many - 1 ? 1 : -1.5 });
      if (i === many - 1) lands(); else lands(upTo(i + 1) - upTo(i));
    };
    void way.finished.then(() => { come(); if (i === 0 || i === many - 1) bump(at, pace); }, come);
  }
  row?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320 * pace, delay: (after + NEXT_MS * many + POUR_MS + READ_MS) * pace, easing: "ease-in", fill: "forwards" });
}
