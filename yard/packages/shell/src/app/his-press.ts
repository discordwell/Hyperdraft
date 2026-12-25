// The control he pressed, for as long as the page it leads to is on its way: marked on the page's root (`data-waits`), and
// filling (ui/press-fill.ts) on the page he is on while that is alive. Once the browser has its picture of that page
// (turn.ts) the control has one of its own, which lies on it and fills on. Regression (every press of two games filmed on a
// slow line, 2026-12-25): from then on nothing on the glass went on for up to five seconds, and HARD after an end stood grey.
//
// What he pressed is the one lit thing meanwhile: the other buttons step back (theme/css.ts, by `data-press-fills`).

import { ATTR } from "../page.ts";
import type { Filling, Fills } from "../ui/press-fill.ts";
import { FILLS, MASK, fillPress } from "../ui/press-fill.ts";
import { DOWN } from "../ui/pressed.ts";

/** On the page's root while the page that goes stands there for what the next one needs. */
export const WAITS = "data-waits";
/** What has a card in it is no button: pale it would look like one that cannot be played. */
const CARD = `[${ATTR.card}]`;

/** The control he pressed on the page that stands, for its filling; none that is a good part of the page itself. */
export function pressedNow(): HTMLElement | null {
  const it = document.querySelector(`[data-region="app"] [${DOWN}]`);
  if (!(it instanceof HTMLElement) || it.matches(CARD) || it.querySelector(CARD) !== null) return null;
  const { width, height } = it.getBoundingClientRect();
  return width * height > (innerWidth * innerHeight) / 4 ? null : it;
}

/** What a turn tells of the press that led to it, in this order. */
export type HisPress = {
  /** The page waits, or no longer does. `done`: how much of what it waits for is here, 0 to 1. */
  readonly waits: (on: boolean, done?: () => number) => void;
  /** The browser has been asked for its picture of the page that goes, which may stand a while where `long`. What this gives back is called as that page leaves the document. */
  readonly pictured: (long: boolean) => () => void;
  /** That picture begins to go. */
  readonly goes: () => void;
  /** The page he asked for stands there, and nothing lies on it. */
  readonly ends: () => void;
};

/** What the browser's picture of his control is called (`view-transition-name`). */
export const PRESSED = "yard-pressed";
const OF_IT = `::view-transition-old(${PRESSED})`, OF_PAGE = "::view-transition-old(root)";

/**
 * Once it fills it is the one lit thing until the page it leads to stands: every other button steps back, and at once where
 * the browser takes its picture of them so. As one game had it, whose lead asked for it in every game (2026-12-25); one that
 * dims them in its own way says `--steps-back: none` on its root. The picture of the control goes by `goAlong` alone.
 */
const PAGE = '[data-region="app"]:not([data-early], [data-early] *)';
export const HIS_PRESS_CSS = `:where([${FILLS}]):is([${DOWN}]) { filter: none; }
:where(${PAGE}:has([${FILLS}]) button:not([${FILLS}], :has([${FILLS}]), :disabled)) { filter: var(--steps-back, brightness(.6) saturate(.8)); transition: filter 200ms linear; }
:where(:root[data-goes-to] ${PAGE}:has([${FILLS}]) button) { transition: none !important; }
::view-transition-group(${PRESSED}), ::view-transition-old(${PRESSED}) { animation: none !important; }`;

/** The browser's picture of his control, as far as it fills. */
function itsPicture(): Fills {
  const root = document.documentElement;
  let mask: Animation | null = null;
  const lay = (maskImage: string): void => {
    const at = { ...MASK, maskImage };
    if (mask === null) (mask = root.animate([at, at], { pseudoElement: OF_IT, duration: 1 })).pause();
    else (mask.effect as KeyframeEffect).setKeyframes([at, at]);
  };
  return { style: { set maskImage(to: string) { lay(to); }, removeProperty: () => (mask?.cancel(), (mask = null)) }, setAttribute: (name, is) => root.setAttribute(name, is), removeAttribute: (name) => root.removeAttribute(name) } as Fills;
}

/** Has his control go as the page it stands on does, as far as it can by itself: a hole that opens in that page is where the page has it. */
function goAlong(): void {
  const its = document.getAnimations().filter(({ effect }) => effect instanceof KeyframeEffect && effect.pseudoElement === OF_PAGE).map(({ effect }) => effect as KeyframeEffect);
  for (const effect of its) {
    const keys = effect.getKeyframes().map(({ offset, easing, translate, opacity }) => ({ offset, easing, ...(translate === undefined ? {} : { translate }), ...(opacity === undefined ? {} : { opacity }) }) as Keyframe);
    const { duration, delay, easing } = effect.getTiming();
    document.documentElement.animate(keys.some((k) => "translate" in k || "opacity" in k) ? keys : [{ opacity: 1 }, { opacity: 0 }], { pseudoElement: OF_IT, fill: "both", duration: duration as number, delay: delay as number, easing: easing as string });
  }
}

/** The browser's part. */
export function hisPress(): HisPress {
  const root = document.documentElement;
  let [it, picture, filling]: [HTMLElement | null, Fills | null, Filling | null] = [null, null, null];
  /** Whether he waits now: between a page that waits and its picture nothing fills. */
  let on = false;
  return {
    waits: (is, done) => {
      root.toggleAttribute(WAITS, (on = is));
      if (!is) return filling?.leaves();
      if (done === undefined || filling !== null) return;
      if (picture === null) it = pressedNow();
      if (it !== null) filling = fillPress(() => (!on ? null : (picture ?? (it?.isConnected === true ? it : null))), done);
    },
    pictured: (long) => {
      const its = (it = long || it?.hasAttribute(FILLS) === true ? (it ?? pressedNow()) : null);
      if (its === null) return () => {};
      filling?.leaves();
      its.setAttribute(FILLS, "");
      // One that a game's sheet has as a piece of its own goes the game's way.
      if (getComputedStyle(its).viewTransitionName === "none") {
        its.style.setProperty("view-transition-name", PRESSED);
        picture = itsPicture();
      }
      return () => {
        its.removeAttribute(FILLS);
        its.style.removeProperty("view-transition-name");
      };
    },
    goes: () => {
      if (picture !== null) goAlong();
    },
    ends: () => {
      filling?.ends();
      for (const on of [it, picture]) on?.removeAttribute(FILLS);
      picture?.style.removeProperty("mask");
      [it, picture, filling] = [null, null, null];
    },
  };
}
