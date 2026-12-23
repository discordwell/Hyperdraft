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

const laid = new Map<string, Promise<boolean>>();

/** Whether a picture came only when it was asked for again, for a box that has it as its background (ui/Laid.tsx). */
export function cameLate(url: string): Promise<boolean> {
  let p = laid.get(url);
  if (p === undefined) {
    let times = 0;
    p = again(() => (times++, once(url, {}))).then(() => times > 1, () => false);
    laid.set(url, p);
  }
  return p;
}

/** An element of the page that shows a picture by its address. */
type Shows = { src: string };
const shows = (x: unknown): x is Shows => typeof HTMLImageElement !== "undefined" && x instanceof HTMLImageElement;

/** Every image element of the page asks again for a picture that failed, as long as it still shows that one. */
export function watchPictures(page: { addEventListener(type: "error", heard: (e: { readonly target: unknown }) => void, capture: true): void }, is: (x: unknown) => x is Shows = shows): void {
  const failed = new WeakMap<Shows, { readonly url: string; readonly times: number }>();
  page.addEventListener("error", ({ target }) => {
    if (!is(target) || target.src.startsWith("data:")) return;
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
