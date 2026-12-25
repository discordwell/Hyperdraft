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

/** What fills: the control, or the browser's picture of it (app/his-press.ts). */
export type Fills = { readonly style: { removeProperty(name: string): unknown }; setAttribute(name: string, value: string): void; removeAttribute(name: string): void };
export type FillWorld = { readonly now: () => number; readonly frame: (then: () => void) => void; readonly can: (on: Fills) => boolean };
const BROWSER: FillWorld = {
  now: () => performance.now(),
  frame: (then) => void requestAnimationFrame(then),
  // A browser that would cut off what the control draws past its own edge keeps the bar alone, and so does a control a game has cut out itself.
  can: (on) => CSS.supports("mask-clip", "no-clip") && (!(on instanceof Element) || getComputedStyle(on).maskImage === "none"),
};

/** The mask is five times the control each way, so that a glow round it stays; the control is its middle fifth. */
export const MASK = { maskSize: "500% 500%", maskPosition: "50% 50%", maskOrigin: "border-box", maskClip: "no-clip", maskRepeat: "no-repeat" } as const;
const laid = (share: number, pale: number): Partial<CSSStyleDeclaration> => {
  const at = 40 + 20 * share;
  return { ...MASK, maskImage: `linear-gradient(90deg, #000f ${at}%, color-mix(in srgb, #000f ${pale}%, #0000) ${at + 0.4}%)` };
};

export type Filling = {
  /** What he waits for is here: the control is bright all over, as it was. */
  readonly whole: () => void;
  /** It is bright and keeps its mark, and fills on where `control` is from now on: the browser takes its picture of it. */
  readonly leaves: () => void;
  /** Nothing is waited for any more. */
  readonly ends: () => void;
};

/**
 * Fills the control just pressed. `control`: where it is now, for a page may be drawn anew; null for none. `done`: how much of
 * what he waits for is here, 0 to 1, as well as one can tell; what was here as he pressed is left out of it, and it never
 * goes back.
 */
export function fillPress(control: () => Fills | null, done: () => number, world: FillWorld = BROWSER): Filling {
  const from = world.now(), had = Math.min(done(), 0.99);
  let [at, shown, over] = [from, 0, false];
  let on: { readonly it: Fills; readonly can: boolean } | null = null;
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
  return { whole: () => ((over = true), bright()), leaves: () => (bright(), (on = null)), ends: () => ((over = true), unmarked()) };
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

/**
 * How much of the way from his press to the page it leads to the script's files are, and the script's own start; the rest is
 * what that page is drawn with. That weighs 0.7 to 2.4 times what the script does (three games, 2026-12-25), and its scripts,
 * figures and pictures are asked for only once the script stands: counted from the press on, for the control is a promise of
 * how much is left.
 */
const FILES = 0.5, STARTS = 0.05;
/** How long the start takes, ms: within so long two thirds of it has gone by, where nothing else tells how far it is. */
const STARTS_MS = 400;

/** How far what a press waits for has come, as more of that is known. */
export type WayThere = {
  /** The page he goes to still waits for these, by name and by what each weighs, KB; `more`: about what it will ask for besides that nobody can name yet, or make itself. */
  readonly lacks: (things: ReadonlyMap<string, number>, more: number) => void;
  readonly done: () => number;
};
/**
 * `takes`: how long so many KB take on this line, ms. What is left of the control is shared by weight among what is still to
 * come, and shared anew whenever more of that is known. `before`: how far it has come until anything is. Regression (the
 * owner's line, 2026-12-25): the last part of it went by time, so it was full 6 to 10 s before a continued fight or the
 * tutorial stood there, and 2 s before a run whose stage was still on its way.
 */
export function wayThere(now: () => number, takes: (kb: number) => number, before: { readonly done: () => number; readonly all: number } = { done: () => 0, all: 0 }): WayThere {
  let page: { readonly from: number; readonly had: number; readonly more: number; readonly parts: ReadonlyMap<string, Part> } | null = null;
  const done = (): number => {
    if (page === null) return before.done();
    const { from, had, more } = page, parts = [...page.parts.values()], kb = parts.reduce((sum, p) => sum + p.kb, 0);
    return kb === 0 ? had : had + ((1 - had) * kb * shareHere(parts, from, now(), takes(kb))) / (kb + more);
  };
  return {
    lacks: (things, more) => {
      for (const [name, part] of page?.parts ?? []) if (!things.has(name)) part.at ??= now();
      if (page !== null && more === page.more && [...things.keys()].every((name) => page!.parts.get(name)?.at === null)) return;
      page = { from: now(), had: page === null ? before.all : done(), more, parts: new Map([...things].map(([name, kb]) => [name, { kb, at: null }])) };
    },
    done,
  };
}

/** The same for a press before the script. `files`: how much of the script's files is here, 0 to 1, from now on. */
export function wayByScript(now: () => number, takes: (kb: number) => number): WayThere & { readonly files: (share: () => number) => void } {
  let files = (): number => 0;
  let here: number | null = null;
  const done = (): number => {
    const come = files();
    if (come === 1) here ??= now();
    return FILES * come + STARTS * (here === null ? 0 : 1 - Math.exp((here - now()) / STARTS_MS));
  };
  return { ...wayThere(now, takes, { done, all: FILES + STARTS }), files: (share) => void (files = share) };
}
