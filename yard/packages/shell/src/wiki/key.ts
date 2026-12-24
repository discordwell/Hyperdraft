// W, the wiki's key: it opens the wiki as its sign does, and on what the pointer is on, that thing's page. Held down it is
// only a look: let go, and the page is back as it was. The shell's pages take it in glance.ts, Harrow's in
// packages/client/src/shared/wiki/keys.ts: it takes nothing of either's stores.
//
// The owner's Mac, 2026-12-24: "W held down is only a glance"; "point at it and its short answer stands beside it, press it
// (with the book open, or W while pointing) and its page opens over the map."

/** The wiki's key, as a keycap says it. A question mark does the same. */
export const WIKI_KEY = "W";
export const isWikiKey = (key: string): boolean => key.toUpperCase() === WIKI_KEY || key === "?";

/** Held this long, ms, with the wiki in sight: letting the key go shuts it again. */
export const GLANCE_MS = 380;

let looking = false;
/** Whether the key that opened the wiki is still down: its repeats are no letters for the search. */
export const isLooking = (): boolean => looking;

/** What the pointer is on that may have a page, or null: nothing, or a sign of the corner. */
export function pointedEl(doc: Document = document): HTMLElement | null {
  const over = [...doc.querySelectorAll(":hover")].at(-1);
  const el = over?.closest<HTMLElement>("[data-term], [data-thing], [data-card-uid], [data-tip]") ?? null;
  return el === null || el.closest('[data-region="corner"]') !== null ? null : el;
}

/** The wiki as the key opens and shuts it. */
export type Opened = { open(page: string | null): void; close(): void; types(): void; readonly get: () => unknown };

/** The key went down with the wiki shut: it opens at `page`, and shuts again as the key comes up where it was held and only looked at. */
export function openByKey(wiki: Opened, page: string | null, e: { readonly key: string; readonly code?: string; readonly timeStamp?: number }): void {
  looking = true;
  wiki.open(page);
  const opened = wiki.get();
  // Not in sight before the page is drawn again.
  let seen = Infinity;
  requestAnimationFrame(() => (seen = performance.now()));
  const over = (): void => {
    looking = false;
    removeEventListener("keyup", up);
    removeEventListener("blur", over);
  };
  const up = (u: KeyboardEvent): void => {
    if (e.code !== undefined && u.code !== "" ? u.code !== e.code : !isWikiKey(u.key)) return;
    over();
    // Regression (2026-12-24): the key was held from the moment it was read, so on a page that took 380 ms to draw the
    // wiki a tap shut it again before it was seen.
    const held = Math.min(u.timeStamp - (e.timeStamp ?? 0), performance.now() - seen);
    // Whoever has gone on to another page meanwhile is reading.
    if (held >= GLANCE_MS && wiki.get() === opened) wiki.close();
    else wiki.types();
  };
  addEventListener("keyup", up);
  // A window left with the key down never hears it let go: the wiki stays.
  addEventListener("blur", over);
}
