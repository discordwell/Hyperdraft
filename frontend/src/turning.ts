/**
 * From page to page without a blink. What the next page needs is fetched while this one still stands (`needs`, from App.tsx);
 * then the next page is put up under a picture of this one, its pictures and letters are waited for there, and one fades
 * into the other (a view transition; without that, or for who wants no movement, it is simply there).
 */
import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { newer } from './anew';
import { restsUntilMoved } from './atRest';

type Need = (...of: string[]) => Promise<unknown>;
const NEEDS: [RegExp, Need][] = [];
/** What has to be here before a page at such an address can stand. */
export function needs(address: RegExp, need: Need): void {
  NEEDS.push([address, need]);
}

const FETCH_MS = 6000; // a page that takes longer than this waits on its own, and says so
const STAND_MS = 1500; // the page itself; its pictures get less
const HUNG_MS = 4000; // behind something of the game's own: that opens on a page that stands, also on a slow machine
const PICTURES_MS = 700;
const NEWER_MS = 400;

const sleep = (ms: number) => new Promise<void>((then) => setTimeout(then, ms));
const calm = (): boolean => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const fetching = new Map<string, Promise<unknown>>();
/** Fetches what the page at this address needs; asked again soon, it is the same errand. What fails, the page finds out for itself. */
export function ahead(to: string): Promise<unknown> {
  const { pathname } = new URL(to, location.href), had = fetching.get(pathname);
  if (had) return had;
  const found = NEEDS.flatMap(([address, need]) => {
    const is = address.exec(pathname);
    return is ? [need(...is.slice(1)).catch(() => undefined)] : [];
  });
  if (!found.length) return Promise.resolve();
  const errand = Promise.race([Promise.all(found), sleep(FETCH_MS)]);
  fetching.set(pathname, errand);
  void errand.then(() => setTimeout(() => fetching.delete(pathname), 3000));
  return errand;
}

const seen = (el: Element): boolean => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;
};
const drawn = new Set<string>(); // backgrounds that have been here once
let ready = new WeakMap<HTMLImageElement, string>(); // pictures of this turn that need not be asked twice

/** Until the page stands as it will be looked at: it is there, nothing of it says that it is still arriving (`data-arriving`), and
 * its pictures and letters are in place. Or until it has taken too long: nobody waits for a picture. `frozen`: nothing is drawn in
 * the meantime, so what a board draws by itself is not waited for yet, but for what comes all the same and says so
 * (`data-arriving="unseen"`: a worker paints it). `most`: how long its pictures may take, `page`: the page itself.
 * Only what gets there by itself, seen or not, may say that it is arriving. What waits for the page to be seen (`useCovered`) says `data-begins`: the
 * first hand waits for that, the page does not. Clankers' crane said the one for the other, and the two waited for each other for 1.5 s at every match. */
export async function stands(frozen = false, most = PICTURES_MS, page = STAND_MS): Promise<void> {
  const began = performance.now();
  while (document.querySelector(frozen ? ':is(.coming, .t-plain)[data-arriving], [data-arriving=unseen]' : '[data-arriving]') && performance.now() - began < page) await sleep(16);
  const pictures: Promise<unknown>[] = [];
  for (const img of document.querySelectorAll('img')) {
    const src = img.currentSrc || img.src;
    if (!src || ready.get(img) === src || !seen(img)) continue;
    img.loading = 'eager'; // the browser fetches a `lazy` one when it next draws, and under the picture of the old page it draws nothing
    pictures.push(Promise.resolve(img.decode?.()).then(() => void ready.set(img, src)));
  }
  for (const el of document.querySelectorAll('#root *')) {
    for (const [, url] of getComputedStyle(el).backgroundImage.matchAll(/url\("([^"]+)"\)/g)) {
      if (drawn.has(url) || url.startsWith('data:') || !seen(el)) continue;
      drawn.add(url);
      pictures.push(Object.assign(new Image(), { src: url }).decode?.() ?? Promise.resolve());
    }
  }
  await Promise.race([Promise.allSettled([...pictures, document.fonts?.ready]), sleep(most)]);
}

const FADE_MS = 170;
const OPENS_MS = 160; // a box of the shelf is most of a door by then, and the shelf may go
const frames = (n: number): Promise<void> => new Promise((then) => {
  const next = (k: number) => (k ? requestAnimationFrame(() => next(k - 1)) : then());
  next(n);
  setTimeout(then, 200); // a page in the background draws none
});

let turning = false;
const lookers = new Set<() => void>();
const turns = (on: boolean) => {
  turning = on;
  for (const look of [...lookers]) look();
};
/** A page that is put up under the picture of another needs no cover of its own. */
export const isTurning = (): boolean => turning;
/** Nobody sees the page yet: what comes into it now is simply there and does not fade in. */
export const isUnseen = (): boolean => turning || document.querySelector('.t-cover:not([data-goes])') !== null;
const looks = (look: () => void) => {
  lookers.add(look);
  return () => void lookers.delete(look);
};
/** Whether the page still lies under the picture of the one before. What is told, dealt or laid down as it opens waits until it can be seen.
 * It never holds the page back meanwhile: `data-begins` and not `data-arriving` (`stands`). The page that is left is none such: it took its cards off the table before the picture of it was made (2026-12-24). */
export function useCovered(): boolean {
  const on = useSyncExternalStore(looks, isTurning), under = useRef(on);
  if (!on) under.current = false;
  return on && under.current;
}

/** What of the old page becomes what of the new one: the box that was pressed on the shelf opens into the picture of its door. */
const SAME = 'page-picture';
const sameOn = (el: Element | null | undefined, name = SAME) => (el instanceof HTMLElement ? el : null)?.style.setProperty('view-transition-name', name);

/** What stands on both pages goes from where it was to where it is: `data-crosses` with the same word on either (the card of your deck on the door, and that deck on the
 * table; the one who won, and where it stands in the next match). What only the old page has fades where it stood. */
const crossing = (): Map<string, HTMLElement> => new Map([...document.querySelectorAll<HTMLElement>('[data-crosses]')].filter(seen).map((el) => [`crosses-${el.dataset.crosses}`, el]));
const CROSSES = { delay: 60, duration: 520, easing: 'cubic-bezier(.5, 0, .15, 1)', fill: 'both' } as const;

const isAs = (a: Element, b: Element): boolean => {
  const [p, q] = [a.getBoundingClientRect(), b.getBoundingClientRect()];
  return p.width > 0 && (['x', 'y', 'width', 'height'] as const).every((of) => Math.abs(p[of] - q[of]) < 1);
};

let hung: Promise<unknown> | null = null;
/** A game has something of its own over the whole page (a curtain), and `shut` is when it covers it: until that is taken away (`null`) a page is
 * turned behind it, without a picture of the one before. The board is `useCovered` until it stands; who hung it takes it away then. */
export function turnsBehind(shut: Promise<unknown> | null): void {
  hung = shut;
}
export const isHung = (): boolean => hung !== null;

let first: Promise<unknown> | null = null;
/** What is on its way out of the page that is left (`kit/clears.ts`) is gone before the page is turned: else a picture of it hangs there half way. */
export function goesFirst(gone: Promise<unknown>): void {
  first = gone;
  void gone.then(() => { if (first === gone) first = null; });
}

const ends = new Set<() => void>();
/** `end` is called as the next page is put up, wherever that leads. Gives back what forgets it. */
export function untilTurning(end: () => void): () => void {
  ends.add(end);
  return () => void ends.delete(end);
}

let last = 0;
/** Goes to another page. Who goes elsewhere in the meantime goes there and not here. */
export async function turnTo(to: string, go: () => void, from?: Element | null): Promise<void> {
  last += 1;
  const mine = last, address = location.pathname;
  from?.setAttribute('data-going', '');
  const goes = () => from?.removeAttribute('data-going');
  const old = await Promise.all([ahead(to), Promise.race([newer(), sleep(NEWER_MS)])]).then(([, is]) => is === true);
  if (first) await Promise.race([first, sleep(STAND_MS)]);
  if (mine !== last || location.pathname !== address) return goes();
  if (old) return location.assign(to);
  turnedTo = new URL(to, location.href).pathname;
  restsUntilMoved();
  for (const end of [...ends]) end();
  if (calm() || document.visibilityState === 'hidden' || (!hung && typeof document.startViewTransition !== 'function')) {
    goes();
    return flushSync(go);
  }
  ready = new WeakMap();
  if (hung) {
    goes();
    await hung;
    if (mine !== last || location.pathname !== address) return;
    turns(true);
    try {
      flushSync(go);
      await stands(true);
      await stands(false, PICTURES_MS / 2, HUNG_MS);
    } finally {
      if (mine === last) turns(false);
    }
    return;
  }
  turns(true);
  const picture = from?.closest('.shelf-box')?.querySelector('.shelf-picture'), named: Element[] = [];
  const opens = !!picture && seen(picture) && /^\/draft\/[^/]+$/.test(new URL(to, location.href).pathname);
  if (opens) sameOn(picture);
  const leaves = opens ? new Map<string, HTMLElement>() : crossing();
  for (const [name, el] of leaves) sameOn(el, name);
  const turn = document.startViewTransition(async () => {
    goes(); // the picture of the old page has it: that lies there until the new one stands
    flushSync(go);
    await stands(true);
    if (leaves.size) for (const [name, el] of crossing()) {
      if (!leaves.has(name)) continue;
      sameOn(el, name);
      named.push(el);
    }
    const door = opens && document.querySelector('.t-door');
    if (!door) return;
    // A door that is one picture from edge to edge opens as that, with all that is on it: its figures and boards stood over the other boxes of the shelf while the land still grew (critic 14i, 2026-12-25).
    const land = [...door.children].find((el) => el.matches('.t-door-picture'));
    if (land && isAs(land, door)) {
      sameOn(door);
      named.push(door);
      return;
    }
    // Its words lie over the picture while it opens. What has no size of its own, because all of it is placed on the page, is not taken along: each of its parts is.
    [...door.children].flatMap((el) => (el.clientHeight || !el.children.length ? [el] : [...el.children])).forEach((el, i) => {
      sameOn(el, el.matches('.t-door-picture') ? SAME : `page-words-${i}`);
      named.push(el);
    });
  });
  let fades: Animation | null = null;
  try {
    await turn.ready;
    // The old page lies over the new one (index.css) until that has drawn itself, and is gone then.
    await frames(2);
    const on = (a: Animation): string => (a.effect as KeyframeEffect | null)?.pseudoElement ?? '', opening = document.getAnimations?.().filter((a) => /page-(picture|words)|group\(crosses-/.test(on(a))) ?? [];
    for (const a of opening) if (on(a).includes('group(crosses-')) a.effect!.updateTiming(CROSSES);
    await Promise.all([stands(false, PICTURES_MS / 2), opening.length ? sleep(OPENS_MS) : null]);
    fades = document.documentElement.animate({ opacity: [1, 0] }, { duration: FADE_MS, easing: 'ease-out', fill: 'forwards', pseudoElement: '::view-transition-old(root)' });
    await Promise.allSettled([fades, ...opening].map((a) => a.finished)); // the picture is let go when it has opened, not on the way
  } catch { /* the browser gave the transition up, and the new page is there */ }
  turn.skipTransition();
  fades?.cancel(); // or it would lie on the next one's old page as well
  turns(false);
  for (const el of [...named, ...leaves.values()]) (el as HTMLElement).style.removeProperty('view-transition-name');
}

let turnedTo: string | null = null;
/** Whether the newest build was looked for already on the way to this page. */
export const isNewest = (path: string): boolean => turnedTo === path;

/** `useNavigate`, a page turned at a time. What it gives back is done once the page has turned, or somebody has gone elsewhere. */
export function useTurning(): (to: string) => Promise<void> {
  const go = useNavigate();
  return useCallback((to) => turnTo(to, () => go(to)), [go]);
}

/** Every link inside the site turns the page, and what it leads to is on its way as soon as it is pointed at. */
export function useTurningLinks(): void {
  const go = useNavigate();
  useEffect(() => {
    const linkOf = (e: Event): { a: HTMLAnchorElement; to: string } | null => {
      const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('a[href]') : null;
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return null;
      const url = new URL(a.href);
      return url.origin === location.origin && url.pathname !== location.pathname && NEEDS.some(([address]) => address.test(url.pathname)) ? { a, to: url.pathname + url.search + url.hash } : null;
    };
    const near = (e: Event) => {
      const link = linkOf(e);
      if (link) void ahead(link.to);
    };
    const press = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = linkOf(e);
      if (!link) return;
      e.preventDefault(); // the router's own link then leaves it to us
      void turnTo(link.to, () => go(link.to), link.a);
    };
    document.addEventListener('pointerover', near, { passive: true });
    document.addEventListener('pointerdown', near, { passive: true });
    document.addEventListener('focusin', near);
    document.addEventListener('click', press, true);
    return () => {
      document.removeEventListener('pointerover', near);
      document.removeEventListener('pointerdown', near);
      document.removeEventListener('focusin', near);
      document.removeEventListener('click', press, true);
    };
  }, [go]);
}
