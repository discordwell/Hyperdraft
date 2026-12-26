// The comic's paintings: what lies in `art/` under a picture's name is shown for it, and until then its stand-in. Nothing
// is shown before all of a page is here, so there is never a hole in one; and a page is only fetched, never shown, before
// its turn has come.

import type { Art } from "./draw.ts";
import type { Page } from "./page.ts";
import { stand } from "./stand/pictures.ts";

const FILES = import.meta.glob<string>("./art/*.webp", { eager: true, query: "?url", import: "default" });
const here = new Map<string, Art>(), coming = new Map<string, Promise<void>>();

function comes(name: string): Promise<void> {
  const url = FILES[`./art/${name}.webp`];
  if (url === undefined || here.has(name)) return Promise.resolve();
  const it = coming.get(name) ?? (async () => {
    for (let i = 0; i < 3; i++) {
      const img = new Image();
      img.src = url;
      try { await img.decode(); here.set(name, { url, w: img.naturalWidth, h: img.naturalHeight }); return; } catch { await new Promise((done) => setTimeout(done, 400 * (i + 1))); }
    }
    // It does not come: the stand-in stays.
    coming.delete(name);
  })();
  coming.set(name, it);
  return it;
}
/** Settles when all of a page can be shown. */
export const ready = (page: Page | undefined): Promise<unknown> => Promise.all([...new Set(page?.panels.map((p) => p.picture.of) ?? [])].map(comes));
export const isReady = (page: Page | undefined): boolean => page === undefined || page.panels.every(({ picture: { of } }) => FILES[`./art/${of}.webp`] === undefined || here.has(of));
export const artOf = (name: string): Art | null => here.get(name) ?? stand(name);
