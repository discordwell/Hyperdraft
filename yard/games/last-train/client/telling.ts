// The opening's pictures until they are here: whether they are what the player meets next, so that they are fetched
// first behind the title (next.ts), and before anything else while the opening stands (`fetchNow`); and a small copy of
// each, which is in the page's own script, for a page turned before its painting has come (opening.tsx).

import { sparing } from "../../../packages/shell/src/art/ahead.ts";
import { askFor, hasCome, hasLanded } from "../../../packages/shell/src/art/coming.ts";

const COPIES = import.meta.glob<string>("../../../../art-runs/yard-last-train/final/night-line/panel.{bbq,losertown,devil_rides_up}.webp", { eager: true, query: "?still", import: "default" });
/** By the painting's art key. */
export const STILLS: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(COPIES).map(([file, still]) => [file.replace(/^.*\/panel\.(\w+)\.webp$/, "panel/$1"), still]));

/** The painting every run's first page after it stands on: the engine's cab, where Buck deals (staged.tsx). */
export const AFTER = "panel/home_cab";

/** Daisy's jaw over the opening's first painting, where it stands to one side: at rest, and to the other side (opening.tsx `Jaw`). */
export const JAW = { rest: "panel/bbq_chew_2", other: "panel/bbq_chew_1" } as const;

/** Whether the next run opens with it (until a run is behind the player: the shell's `Store.story`). */
let expected = true;
export function expects(opening: boolean): void {
  expected = opening;
}
/** Whether the opening's paintings come before anything else behind the page. `begun`: a run is on the page. */
export const tells = (begun: boolean): boolean => expected && !begun;

/**
 * Fetches the paintings one after another, and has everything the shell fetches behind the page wait for all of them (its
 * sound, its wiki, the pictures of what comes next), until what this returns is called: the opening is left. One that
 * does not come its own page asks for again. Only the first is what the opening begins on: it is held back for that one
 * (the shell's app/whole.ts), and each page after it for its own as it is turned to.
 * Regression (2026-12-23, filmed on a slow line): START ended the fetching of the paintings, and a toy drawing stood in
 * their frame on every page but the first.
 */
export function fetchNow(urls: readonly string[]): () => void {
  if (sparing()) return () => {};
  const asked = urls.map((url, n) => ({ url, over: askFor(url, n === 0) }));
  const img = new Image();
  const fetch = (n: number): void => {
    const one = asked[n];
    if (one === undefined) return;
    const on = (): void => (one.over(), fetch(n + 1));
    if (hasCome(one.url)) return on();
    img.onload = () => (hasLanded(one.url), on());
    img.onerror = on;
    img.src = one.url;
  };
  fetch(0);
  return () => {
    [img.onload, img.onerror] = [null, null];
    if (!img.complete) img.removeAttribute("src");
    for (const one of asked) one.over();
  };
}
