// The opening's pictures until they are here: whether they are what the player meets next, so that they are fetched
// first behind the title (next.ts), and before anything else while the opening stands (`fetchNow`, which a fight has its
// first seconds by as well); and a small copy of each, which is in the page's own script, for a page turned before its
// painting has come (opening.tsx).

import { sparing } from "../../../packages/shell/src/art/ahead.ts";
import { LOOK_MS, askFor, hasCome, hasLanded } from "../../../packages/shell/src/art/coming.ts";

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

/** Whether the opening was left: its paintings have the line no more. */
let left = false;
export const openingLeft = (): void => void (left = true);
/** Resolves once these paintings of the opening are here, or it is not told or was left: what is heard under it comes after them (audio.ts). */
export async function paintingsHere(urls: readonly string[]): Promise<void> {
  while (expected && !left && !sparing() && urls.some((url) => !hasCome(url))) await new Promise((on) => setTimeout(on, LOOK_MS));
}

/**
 * Fetches these in their order, `lanes` at a time, and has everything the shell fetches behind the page wait for all of them
 * (its sound, its wiki, a figure's other poses, the pictures of what comes next), until what this returns is called: the
 * page is left. Told that the next page `wants` them, that lets those on their way come. One that does not come its own page asks for again. What the page begins on is only `shown`: it is held back
 * for those (the shell's app/whole.ts), and for none of the others.
 * Regression (2026-12-23, filmed on a slow line): START ended the fetching of the paintings, and a toy drawing stood in
 * their frame on every page but the first.
 */
export function fetchNow(shown: readonly string[], behind: readonly string[], lanes = 1): (wants?: boolean) => void {
  if (sparing() || typeof Image === "undefined") return () => {};
  const asked = [...shown, ...behind].map((url, n) => ({ url, over: askFor(url, n < shown.length) }));
  const waiting = [...asked];
  const stops = Array.from({ length: lanes }, () => {
    const img = new Image();
    const fetch = (): void => {
      const one = waiting.shift();
      if (one === undefined) return;
      const on = (): void => (one.over(), fetch());
      if (hasCome(one.url)) return on();
      img.onload = () => (hasLanded(one.url), on());
      img.onerror = on;
      img.src = one.url;
    };
    fetch();
    return () => {
      [img.onload, img.onerror] = [null, null];
      if (!img.complete) img.removeAttribute("src");
    };
  });
  return (wants = false) => {
    for (const one of wants ? waiting.splice(0) : asked) one.over();
    if (!wants) for (const stop of stops) stop();
  };
}
