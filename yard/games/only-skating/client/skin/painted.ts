// The painted pictures a stage draws, by their addresses. They are fetched before the stage is built (sets.ts); one that
// comes later is seen on its pane from then on.

import * as T from 'three';
import { quiet } from '../../../../packages/shell/src/art/coming.ts';
import { slowLine } from '../../../../packages/shell/src/art/line.ts';
import { fingerCanTouch } from '../../../../packages/shell/src/theme/touch.ts';
import { isPlace, leanOf } from './cutouts/files.ts';

const held = new Map<string, { value: T.Texture | null }>();
/** A painting for a material of one's own: nothing until it is here, and it from then on. */
export const painted = (url: string): T.IUniform<T.Texture | null> => held.get(url) ?? held.set(url, { value: null }).get(url)!;

const coming = new Map<string, Promise<void>>(), lean = new Set<string>();
async function load(url: string, from = url): Promise<void> {
  const t = await new T.TextureLoader().loadAsync(from), had = painted(url).value;
  t.anisotropy = 4; painted(url).value = t; had?.dispose();
}
/**
 * A phone has the small copies of everybody, and no others: a figure stands a fifth as high on it as he is painted, and the whole ones held
 * 140 MB of a phone's memory in one fight and were eight times as much to fetch (2027-01-02, for a page opened in an app's own browser).
 */
const POCKET = 500;
const staysSmall = (url: string): boolean => !isPlace(url) && fingerCanTouch() && Math.min(screen.width, screen.height) < POCKET;
/** What nobody waits for comes one after another, each once nothing the page draws is on its way. */
let rest: Promise<unknown> = Promise.resolve();
const behind = (fetch: () => Promise<void>): void => void (rest = rest.then(() => quiet()).then(fetch).catch(() => undefined));
export const fetchBehind = (urls: readonly string[]): void => urls.forEach((url) => behind(() => fetchPainted(url)));
/** All of it, where a small copy of it is here. */
export async function fetchWhole(url: string): Promise<void> {
  await fetchPainted(url);
  if (!staysSmall(url) && lean.delete(url)) await load(url);
}
/**
 * Fetches a painting, once however many ask for it, and is done when it is here; on a slow line a small copy of it, whose place
 * the whole one takes later (130 KB a second, 2026-12-31: her sheet alone was fourteen seconds). Whoever is not here stands in no fight. One that
 * does not come throws, and is asked for again by the part that needs it (site.tsx). Regression (the public page, 2026-12-31):
 * after five seconds it counted as here, and the Collector's fight was photographed without him and his men.
 */
export async function fetchPainted(url: string): Promise<void> {
  // Where nothing is drawn (the tests) no picture comes.
  if (painted(url).value !== null || typeof createImageBitmap !== 'function') return;
  const small = staysSmall(url) || slowLine() ? leanOf(url) : null;
  const comes = coming.get(url) ?? (small === null ? load(url) : load(url, small).then(() => { lean.add(url); if (!staysSmall(url)) behind(() => fetchWhole(url)); })).finally(() => coming.delete(url));
  coming.set(url, comes);
  await comes;
}
/** Whether it is here. */
export const isHere = (url: string): boolean => painted(url).value !== null || typeof createImageBitmap !== 'function';

/** What the stage has to know of a figure drawn by these pictures (the shell's cinema/scene.tsx `Cast`): whoever takes a picture of it waits for them, and one who was built before they came is drawn again once they are here. */
export function comesBy(urls: readonly string[]): { readonly comes?: Promise<unknown>; stale(): boolean } {
  if (urls.every(isHere)) return { stale: () => false };
  let told = false;
  return { comes: Promise.all(urls.map(fetchPainted)).catch(() => undefined), stale: () => !told && urls.every(isHere) && (told = true) };
}

/** Some pictures are here in another hand as well, laid alike: each one's own, and the other. */
const prints = new Map<string, { readonly own: T.Texture; readonly print: T.Texture }>();
let printed = false;
/** Fetches those, by the picture each stands for: that has to be here before. */
export async function fetchPrints(all: readonly (readonly [url: string, print: string])[]): Promise<void> {
  if (typeof createImageBitmap !== 'function') return;
  await Promise.all(all.map(async ([url, print]) => {
    await fetchWhole(url); await fetchPainted(print);
    const own = painted(url).value, other = painted(print).value;
    if (own !== null && other !== null && !prints.has(url)) prints.set(url, { own, print: other });
  }));
}
/** Every picture that has one is seen in its other hand from now on, or in its own again. */
export function inPrint(on: boolean): void {
  if (on === printed) return;
  printed = on;
  for (const [url, both] of prints) painted(url).value = on ? both.print : both.own;
}

/** Whether they are just now: what stands far off is not in the shade there. */
export const isPrinted = (): boolean => printed;

/** Next to nothing to see, that has each of them drawn once as the stage is built: the first frame in the other hand does not wait for them. */
export function printsReady(): T.Object3D {
  const all = new T.Group();
  for (const { print } of prints.values()) { const m = new T.Mesh(new T.PlaneGeometry(.001, .001), new T.MeshBasicMaterial({ map: print, transparent: true, opacity: .01, depthWrite: false })); m.frustumCulled = false; m.position.z = -8; all.add(m); }
  return all;
}

