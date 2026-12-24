// A press shows at the button itself (the Mac, 2026-12-24, on a line of 130 KB a second: "A press shows at the button itself.
// The bar at the bottom edge is easy to miss. The pressed button fills from left to right as the files come in; their sizes
// are known."). The control he pressed is bright as far as what it leads to has come, and pale from there on. It is a mask on
// the control itself, whatever a game draws it as: nothing is laid over it, and no game says anything for it.
//
// Read before the script too (app/early.ts), so nothing else is read here.

/** On the control that fills, until the page he goes to stands: it says how far that page is, and nothing else on the page needs to. */
export const FILLS = "data-press-fills";

/** What a press is answered within shows no filling, ms: on a good line nobody sees one. */
export const FILLS_AFTER_MS = 250;
/** How long what is still to come takes to go pale, ms. */
const PALES_MS = 200;
/**
 * How much of the control's strength that keeps, in hundredths. More than the page before the script leaves its other controls
 * (node/early.ts `EARLY_CSS`), so that the one he pressed is told from them at once, and enough to read its name by before a
 * dark ground: at 40 a light button's pale part was all but black there (the makers of one game, 2026-12-24).
 */
export const PALE = 60;
/**
 * How much of it is bright from the first, before anything is here: until the first file landed, the one he pressed was the
 * darkest of its row, though it is the one that is lit (the makers of two games, 2026-12-24).
 */
export const FIRST = 0.15;
/** How quickly what is seen goes after what is known, ms: a file that lands moves it on, and no step is seen. */
const FOLLOWS_MS = 300;

export type FillWorld = { readonly now: () => number; readonly frame: (then: () => void) => void; readonly can: (on: HTMLElement) => boolean };
const BROWSER: FillWorld = {
  now: () => performance.now(),
  frame: (then) => void requestAnimationFrame(then),
  // A browser that would cut off what the control draws past its own edge keeps the bar alone, and so does a control a game has cut out itself.
  can: (on) => CSS.supports("mask-clip", "no-clip") && getComputedStyle(on).maskImage === "none",
};

/** The mask is five times the control each way, so that a glow round it stays; the control is its middle fifth. */
const laid = (share: number, pale: number): Partial<CSSStyleDeclaration> => {
  const at = 40 + 20 * share;
  return { maskImage: `linear-gradient(90deg, #000f ${at}%, color-mix(in srgb, #000f ${pale}%, #0000) ${at + 0.4}%)`, maskSize: "500% 500%", maskPosition: "50% 50%", maskOrigin: "border-box", maskClip: "no-clip", maskRepeat: "no-repeat" };
};

export type Filling = {
  /** What he waits for is here: the control is bright all over, as it was. */
  readonly whole: () => void;
  /** Nothing is waited for any more. */
  readonly ends: () => void;
};

/**
 * Fills the control just pressed. `control`: where it is now, for a page may be drawn anew; null for none. `done`: how much of
 * what he waits for is here, 0 to 1, as well as one can tell; what was here as he pressed is left out of it, and it never
 * goes back.
 */
export function fillPress(control: () => HTMLElement | null, done: () => number, world: FillWorld = BROWSER): Filling {
  const from = world.now(), had = Math.min(done(), 0.99);
  let [at, shown, over] = [from, 0, false];
  let on: { readonly it: HTMLElement; readonly can: boolean } | null = null;
  const bright = (): void => void (on?.can === true && on.it.style.removeProperty("mask"));
  const unmarked = (): void => {
    bright();
    if (on?.can === true) on.it.removeAttribute(FILLS);
  };
  const look = (): void => {
    if (over) return;
    world.frame(look);
    const now = world.now(), it = control(), is = (Math.min(done(), 1) - had) / (1 - had);
    shown += Math.max(0, is - shown) * (1 - Math.exp((at - now) / FOLLOWS_MS));
    at = now;
    if (it === null || now - from < FILLS_AFTER_MS) return;
    if (on?.it !== it) {
      unmarked();
      on = { it, can: world.can(it) };
      if (on.can) it.setAttribute(FILLS, "");
    }
    if (on.can) Object.assign(it.style, laid(FIRST + (1 - FIRST) * shown, Math.max(PALE, 100 - ((100 - PALE) * (now - from - FILLS_AFTER_MS)) / PALES_MS)));
  };
  world.frame(look);
  return { whole: () => ((over = true), bright()), ends: () => ((over = true), unmarked()) };
}

/** A file on its way: what it weighs on the line, KB, and when it was here, ms (null: not yet). */
export type Part = { readonly kb: number; at: number | null };

/**
 * How much is here of files asked for together at `from`, as a share of all they weigh. They share the line evenly: as one
 * lands, each of the others has come as far as that one is long. Between two landings it goes on as fast as it has so far,
 * and never past the next one, which has yet to land. `ms`: how long all of them are thought to take, before the first lands.
 */
export function shareHere(parts: readonly Part[], from: number, now: number, ms: number): number {
  const sum = (of: readonly number[]): number => of.reduce((a, b) => a + b, 0), all = sum(parts.map((p) => p.kb));
  const landed = parts.filter((p) => p.at !== null), left = parts.flatMap((p) => (p.at === null ? [p.kb] : []));
  if (left.length === 0 || all === 0) return left.length === 0 ? 1 : 0;
  const far = Math.max(0, ...landed.map((p) => p.kb)), last = Math.max(from, ...landed.map((p) => p.at!));
  const here = sum(landed.map((p) => p.kb)), sure = here + sum(left.map((kb) => Math.min(kb, far)));
  const pace = sure > 0 ? sure / Math.max(1, last - from) : all / Math.max(1, ms);
  return Math.max(sure, Math.min(sure + pace * (now - last), here + 0.97 * left.length * Math.min(...left))) / all;
}

/** How much of the way from his press to the page it leads to each part of it is, as it was on the owner's line: the script's files, the script's own start, and what the page is drawn with. */
const FILES = 0.7, STARTS = 0.1, PAGE = 0.2;
/** How long the last two take there, ms: within so long two thirds of each has gone by, where nothing else tells how far it is. */
const STARTS_MS = 400, PAGE_MS = 2500;

/** How far what a press before the script waits for has come. */
export type WayThere = {
  /** How much of the files he waits for is here, 0 to 1, from now on; `stands`: the script does, and its own files are here whatever could be told of them. */
  readonly files: (share: (stands: boolean) => number) => void;
  /** The script stands, and the page he goes to still waits for so many things. */
  readonly lacks: (things: number) => void;
  readonly done: () => number;
};
export function wayThere(now: () => number): WayThere {
  let files = (stands: boolean): number => (stands ? 1 : 0);
  let here: number | null = null, drawn: number | null = null;
  let [most, page] = [0, 0];
  const gone = (from: number | null, ms: number): number => (from === null ? 0 : 1 - Math.exp((from - now()) / ms));
  return {
    files: (share) => void (files = share),
    lacks: (things) => {
      drawn ??= now();
      most = Math.max(most, things);
      if (most > 0) page = Math.max(page, 1 - things / most);
    },
    done: () => {
      const come = files(drawn !== null);
      if (come === 1) here ??= now();
      return FILES * come + STARTS * (drawn === null ? gone(here, STARTS_MS) : 1) + PAGE * Math.max(page, gone(drawn, PAGE_MS));
    },
  };
}
