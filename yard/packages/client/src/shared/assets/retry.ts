// What did not come is asked for again. The site answers with errors for some seconds while a new version of the game is
// put up, and a page that asked in that moment never asked again: its cards stayed white boxes and its people black shapes
// for the rest of the run. What stands meanwhile is whatever the page shows before a picture has come.

/** How long after each failure a file is asked for again (ms). */
export const AGAIN_MS = [1000, 3000, 9000] as const;

const wait = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/** What `ask` brings, asked again after each wait while it fails; its last failure when it never comes. */
export async function again<T>(ask: () => Promise<T>): Promise<T> {
  for (const ms of AGAIN_MS) {
    try {
      return await ask();
    } catch {
      await wait(ms);
    }
  }
  return ask();
}

/** A file's bytes. An answer that is an error is no file. */
export const bytes = (url: string, how?: RequestInit): Promise<ArrayBuffer> => again(async () => {
  const r = await fetch(url, how);
  if (!r.ok) throw new Error(`${url}: HTTP ${r.status}`);
  return r.arrayBuffer();
});

/** What is set on an image before it asks. */
export type How = Partial<Pick<HTMLImageElement, "fetchPriority" | "decoding" | "crossOrigin">>;
const once = (url: string, how: How): Promise<HTMLImageElement> =>
  new Promise((here, lost) => {
    const img = Object.assign(new Image(), how);
    img.onload = () => here(img);
    img.onerror = () => lost(new Error(`failed to load ${url.startsWith("data:") ? "a drawing" : url}`));
    img.src = url;
  });

/** An image with its picture in it. A drawing made in code is asked for once. */
export const picture = (url: string, how: How = {}): Promise<HTMLImageElement> => (url.startsWith("data:") ? once(url, how) : again(() => once(url, how)));

const laid = new Map<string, Promise<boolean | null>>();

/** Whether a picture came only when it was asked for again, for a box that has it as its background (ui/Laid.tsx); null, it never came, and the next box asks anew. */
export function cameLate(url: string): Promise<boolean | null> {
  let p = laid.get(url);
  if (p === undefined) {
    let times = 0;
    p = again(() => (times++, once(url, {}))).then(() => times > 1, () => (laid.delete(url), null));
    laid.set(url, p);
  }
  return p;
}

/** An element of the page that shows a picture by its address. `lost`: it failed, and the page draws nothing in its place (theme/css.ts). */
type Shows = { src: string; readonly dataset: { lost?: string | undefined } };
const shows = (x: unknown): x is Shows => typeof HTMLImageElement !== "undefined" && x instanceof HTMLImageElement;

/** Every image element of the page asks again for a picture that failed, as long as it still shows that one. */
export function watchPictures(page: { addEventListener(type: "error" | "load", heard: (e: { readonly target: unknown }) => void, capture: true): void }, is: (x: unknown) => x is Shows = shows): void {
  const failed = new WeakMap<Shows, { readonly url: string; readonly times: number }>();
  page.addEventListener("load", ({ target }) => {
    if (is(target)) delete target.dataset.lost;
  }, true);
  page.addEventListener("error", ({ target }) => {
    if (!is(target) || target.src.startsWith("data:")) return;
    target.dataset.lost = "true";
    const url = target.src;
    const was = failed.get(target);
    const times = was?.url === url ? was.times : 0;
    const ms = AGAIN_MS[times];
    if (ms === undefined) return;
    failed.set(target, { url, times: times + 1 });
    void wait(ms).then(() => {
      if (target.src === url) target.src = url;
    });
  }, true);
}

const bare = (family: string): string => family.replaceAll(/["']/g, "");
const kindOf = (f: { readonly family: string; readonly style: string; readonly weight: string; readonly range: string }): string => [bare(f.family), f.style, f.weight, f.range.replaceAll(/\s/g, "").toLowerCase()].join("|");

/** Where the page's sheets have each typeface from, by its kind. */
function facesOf(page: Document): Map<string, string> {
  const of = new Map<string, string>();
  for (const sheet of page.styleSheets)
    for (const rule of sheet.cssRules) {
      if (!(rule instanceof CSSFontFaceRule)) continue;
      const has = (name: string): string => rule.style.getPropertyValue(name);
      of.set(kindOf({ family: has("font-family"), style: has("font-style"), weight: has("font-weight"), range: has("unicode-range") }), has("src").replaceAll(/url\("?([^")]+)"?\)/g, (_, u: string) => `url("${new URL(u, sheet.href ?? page.baseURI).href}")`));
    }
  return of;
}

/** Every typeface of the page is asked for again too. The browser never does that for one of a sheet, so a copy of it is asked for, and the page writes with the copy. */
export function watchFaces(page: Document): void {
  const times = new Map<string, number>();
  const failed = (faces: Iterable<FontFace>): void => {
    for (const face of faces) {
      const { family, style, weight, unicodeRange } = face;
      const kind = kindOf({ family, style, weight, range: unicodeRange });
      const src = facesOf(page).get(kind);
      const n = times.get(kind) ?? 0;
      const ms = AGAIN_MS[n];
      if (src === undefined || ms === undefined) continue;
      times.set(kind, n + 1);
      void wait(ms).then(() => {
        const copy = new FontFace(bare(family), src, { style, weight, unicodeRange, display: "swap" });
        page.fonts.add(copy);
        return copy.load().catch(() => {});
      });
    }
  };
  // The first of them is asked for by the page itself, before this script has come.
  failed([...page.fonts].filter((f) => f.status === "error"));
  page.fonts.addEventListener("loadingerror", (e) => failed(e.fontfaces));
}
