// Which of the game's pictures have come to this page, and which the page waits for now. The owner's line brings 60 to
// 90 KB a second, and in one game the first scene and hand stood empty for 14 seconds (2026-12-22). So a frame draws its
// picture's stand-in until the picture is here (`useComing`, the stage's figures and its backdrop), a figure's other
// poses are asked for once nothing on the page is waited for (`quiet`), and what the player meets next is fetched only
// while the page waits for nothing (ahead.ts).

import type { Painted } from "./sent.ts";
export type { Painted };

/** The addresses that have landed on this page. */
const landed = new Set<string>();

/** The pictures the page asks for outside its own markup (the stage's, a page that loads its picture first), and how many ask for each: all of them, those who show it now, and of the page's stage those that draw with it now. */
const asked = new Map<string, { readonly all: number; readonly shown: number; readonly stage: number }>();

/** Whether markup is being made of a page none of whose pictures has come (`asIfNoneCame`), or no others than these. */
let noneCame = false;
let onlyCame: ReadonlySet<string> | null = null;

/** Whether a picture draws without a wait: it landed here before, or it is held in its address, as a drawing is. Always, where nothing loads (markup made outside a browser). */
export const hasCome = (url: string): boolean => url.startsWith("data:") || url.startsWith("blob:") || (typeof Image === "undefined" ? !noneCame || onlyCame?.has(url) === true : landed.has(url));

/** Draws markup as a page does before any of its pictures has come, `but` these: the title that stands before the script (app/early.ts), and a page of the story with its own (app/early-story.ts). */
export function asIfNoneCame<T>(draw: () => T, but: ReadonlySet<string> | null = null): T {
  [noneCame, onlyCame] = [true, but];
  try {
    return draw();
  } finally {
    [noneCame, onlyCame] = [false, null];
  }
}

/**
 * The title's own pictures, each written once more very small, by the address of the picture it is a copy of: the build
 * writes them into the page (node/early.ts), and one still on its way stands in its copy, not in a drawing of it.
 * Regression (2026-12-22, measured on a line of 80 KB a second): until the script had come and asked for them, for nine
 * seconds, one title showed a rough drawing of its hero and another half a page of plain blue.
 */
let stills: Readonly<Record<string, string>> = {};
export function keepStills(by: Readonly<Record<string, string>>): void {
  stills = by;
}

/** What a page's pictures and painted scenes tell of themselves while the build asks what its title shows (`asking`). */
export type Asks = { picture(url: string, across: number): void; painting(name: string, paint: () => Painted): void };
let asks: Asks | null = null;
export function asking<T>(who: Asks, draw: () => T): T {
  asks = who;
  try {
    return draw();
  } finally {
    asks = null;
  }
}

/** The small copy of a picture drawn `across` design px wide, or null for one with none. */
export function stillOf(url: string, across: number): string | null {
  asks?.picture(url, across);
  return stills[url] ?? null;
}

/** The small copy of a picture painted in code, or null in a page that paints it itself, as every page with its script does. */
export function paintedStill(name: string, paint: () => Painted): string | null {
  asks?.painting(name, paint);
  return stills[name] ?? null;
}

/** What waits for a picture that someone else fetches (`onceHere`), by its address. */
const wanting = new Map<string, Set<() => void>>();

/** When the last picture landed (`inTurn`). */
let lastLanded = -Infinity;

/** Says a picture has landed. */
export function hasLanded(url: string): void {
  landed.add(url);
  lastLanded = performance.now();
  const then = wanting.get(url);
  wanting.delete(url);
  for (const f of then ?? []) f();
}

/** Calls `then` once a picture is here, at once when it is. It asks for nothing: the picture comes in its turn (ahead.ts), or as a page draws it. */
export function onceHere(url: string, then: () => void): void {
  if (hasCome(url)) return then();
  const all = wanting.get(url) ?? new Set();
  wanting.set(url, all.add(then));
}

/** How long no picture at all has landed, in ms, when one that waits for its turn (`inTurn`) is asked for out of it: its turn may never come (a player's data saver, a line that was down as it did). */
export const TURN_MS = 20_000;

/** Calls `then` for a picture that a page stands without and its drawing fetches for itself: once it is here (`onceHere`), so that nothing the page needs shares the line with it, or once none has landed for `TURN_MS`. The call this returns gives it up. */
export function inTurn(url: string, then: () => void): () => void {
  if (hasCome(url)) {
    then();
    return () => {};
  }
  let open = true;
  let late: ReturnType<typeof setTimeout>;
  const go = (): void => {
    if (!open) return;
    open = false;
    clearTimeout(late);
    then();
  };
  const from = performance.now();
  const look = (): void => {
    const left = Math.max(from, lastLanded) + TURN_MS - performance.now();
    if (left <= 0) go();
    else late = setTimeout(look, left);
  };
  look();
  onceHere(url, go);
  return () => {
    open = false;
    clearTimeout(late);
  };
}

/** Says a picture asked for did not come: one that was here before is here no more. */
export function hasGone(url: string): void {
  landed.delete(url);
  kept.delete(url);
}

/** The pictures the page drew last, the newest last. */
const kept = new Map<string, HTMLImageElement>();
/** How many of them: a hand, a reward and a deck, some 5 MB in all. */
const KEPT = 64;

/**
 * Keeps a picture the page draws, a file's or one made in the page (a blob), in the browser's memory after no page shows
 * it. Regression (filmed, 2026-12-23): seconds after a hand was last seen the browser had let its pictures go, and the
 * next hand stood without them for some frames while they were read again.
 */
export function keep(url: string): void {
  if (typeof Image === "undefined" || url.startsWith("data:")) return;
  let img = kept.get(url);
  if (img === undefined) {
    img = new Image();
    img.src = url;
  }
  kept.delete(url);
  kept.set(url, img);
  if (kept.size > KEPT) kept.delete(kept.keys().next().value!);
}

/**
 * The page asks for a picture that is no `<img>` of its markup: waited for until the call this returns is made. Not `shown`:
 * it has the line before what comes ahead, but no page stands without it (`toCome`), as a part of the script or a later screen's picture.
 * "stage": its stage draws with it now, and the page shows it where that stage is seen.
 */
export function askFor(url: string, shown: boolean | "stage" = true): () => void {
  if (hasCome(url)) return () => {};
  const count = (by: 1 | -1): void => {
    const had = asked.get(url) ?? { all: 0, shown: 0, stage: 0 }, all = had.all + by;
    if (all > 0) asked.set(url, { all, shown: had.shown + (shown === true ? by : 0), stage: had.stage + (shown === "stage" ? by : 0) });
    else asked.delete(url);
  };
  count(1);
  let open = true;
  return () => {
    if (open) count(-1);
    open = false;
  };
}

/** The images a page drew whose pictures were still on their way when it did. */
const drawn = new Set<HTMLImageElement>();

/** Says an image was drawn before its picture came (art/use-coming.ts). */
export function drawnEarly(img: HTMLImageElement): void {
  for (const i of drawn) if (i.complete) drawn.delete(i);
  drawn.add(img);
}

/**
 * A picture with nothing in it, for an `<img>` whose own did not come or was let go. With no address at all Chrome still
 * draws its torn picture over the stand-in, and with the failed one Safari its question mark (seen in both, 2026-12-23).
 */
export const NOTHING = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

/**
 * Stops pictures still on their way, so that what the player waits for has the line: those of pages that are gone, which
 * the browser goes on fetching, and with `standing` those of the page he is leaving as well, which stands in its stand-ins.
 */
export function letGo(standing = false): void {
  for (const i of drawn) {
    if (i.isConnected && !standing) continue;
    if (!i.complete) {
      if (i.isConnected) i.src = NOTHING;
      else i.removeAttribute("src");
    }
    drawn.delete(i);
  }
}

/** The pictures the page waits for now: those asked for above, and every image of its markup still on its way. */
export function awaited(): readonly string[] {
  const images = typeof document === "undefined" ? [] : Array.from(document.images).filter((i) => !i.complete && i.src !== "");
  return [...asked.keys(), ...images.map((i) => i.src)];
}

/** The page's own box, or null before there is one. */
const pageBox = (): Element | null => document.querySelector('[data-region="app"]');

/** Whether something lies on the page, has a size there and is under nothing he reads first. By the page and not by the window: as one page gives way to the next it may be moved out of the window whole (app/turn.ts). What stood before the script and stands over the page still is no part of it (app/early.ts). */
function inSight(e: Element, page: DOMRect | undefined): boolean {
  if (e.closest("[inert], [data-early]") !== null) return false;
  if (page === undefined || page.width === 0 || page.height === 0) return true;
  const r = e.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && r.right > page.left && r.left < page.right && r.bottom > page.top && r.top < page.bottom;
}

/**
 * Whether a picture lies in something wholly clear that nothing brings in: a game draws it there for later, and it is not
 * waited for. (What comes in with a move has one, held at its first instant. The image itself may be clear while it comes.)
 */
function forLater(img: Element): boolean {
  for (let e = img.parentElement; e !== null; e = e.parentElement) if (getComputedStyle(e).opacity === "0" && (e.getAnimations?.() ?? []).length === 0) return true;
  return false;
}

/** The addresses in a style's value. A drawing in its address has come with it, and `url(#id)` is a part of the page. */
const addressesIn = (value: string | undefined): readonly string[] => (value?.includes("url(") === true ? [...value.matchAll(/url\("([^"]+)"\)/g)].flatMap(([, url]) => (/^(?:data:|blob:|#)/.test(url!) || url!.includes("#") ? [] : [url!])) : []);

/**
 * The pictures the page's sheets lay in it, a ground, a frame or a mask, which no image of its markup tells of. It reads
 * every element of the page, some milliseconds: for a page that is waited for, now and then, and not at every look.
 */
export function laidInPage(): readonly string[] {
  const page = typeof document === "undefined" ? null : pageBox();
  if (page === null || page === undefined) return [];
  const box = page.getBoundingClientRect(), found = new Set<string>();
  const read = (e: Element, part?: string): void => {
    const s = getComputedStyle(e, part);
    if (part !== undefined && (s.content === "none" || s.content === "normal")) return;
    const urls = [s.backgroundImage, s.maskImage, s.borderImageSource].flatMap(addressesIn);
    if (urls.length > 0 && inSight(e, box)) for (const url of urls) found.add(url);
  };
  // Nothing under what he reads first, and of a drawing in the markup only its frame.
  const all = document.createTreeWalker(page, NodeFilter.SHOW_ELEMENT, (n) => ((n as Element).hasAttribute("inert") || n.parentElement instanceof SVGElement ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT));
  for (let n: Node | null = page; n !== null; n = all.nextNode()) for (const part of [undefined, "::before", "::after"]) read(n as Element, part);
  return [...found];
}

/**
 * What the page shows is still on its way (app/whole.ts): what is asked for outside its markup, and each image that can be
 * seen and whose picture is not here, or not unpacked. The lower rows of a long list are not waited for, nor what its stage
 * draws with where nobody sees that (`staged` false).
 */
export function toCome(staged = true): readonly string[] {
  const names = new Set([...asked].flatMap(([url, { shown, stage }]) => (shown > 0 || (staged && stage > 0) ? [url] : [])));
  if (typeof document === "undefined") return [...names];
  const page = pageBox()?.getBoundingClientRect();
  for (const i of Array.from(document.images)) if (i.src !== "" && (!i.complete || i.dataset["artComing"] === "") && inSight(i, page) && !forLater(i)) names.add(i.src);
  return [...names];
}

/** How often a wait for a quiet page looks, and how often in a row it must find nothing on its way. */
export const LOOK_MS = 100;
export const QUIET_LOOKS = 2;

/** Resolves once the page has waited for no picture for `QUIET_LOOKS` looks in a row. */
export function quiet(waits: () => readonly string[] = awaited): Promise<void> {
  return new Promise((resolve) => {
    let calm = 0;
    const look = () => {
      calm = waits().length === 0 ? calm + 1 : 0;
      if (calm >= QUIET_LOOKS) resolve();
      else setTimeout(look, LOOK_MS);
    };
    look();
  });
}

/** Forgets what has landed, what is asked for and the small copies, for tests. */
export function forgetComing(): void {
  stills = {};
  landed.clear();
  asked.clear();
  kept.clear();
  wanting.clear();
  lastLanded = -Infinity;
}
