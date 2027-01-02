/// <reference path="../../../../../packages/shell/node_modules/vite/client.d.ts" />
// The painted pictures by their names (art/painted/lay.py writes them): what is not there has not been painted yet.

const FILES = import.meta.glob<string>('../../../../../../art-runs/yard-only-skating/final/vigil/cutouts/*.webp', { query: '?url', import: 'default', eager: true });

/** She on the golden board, laid as she is on the other (art/painted/golden.py). */
const GOLDEN = import.meta.glob<string>('../../../../../../art-runs/yard-only-skating/final/vigil/cutouts/gold/*.webp', { query: '?url', import: 'default', eager: true });
/** Half as large, for a slow line (art/painted/lean.py), by the address of the whole picture. */
const LEAN = import.meta.glob<string>('../../../../../../art-runs/yard-only-skating/final/vigil/cutouts/lean/*.webp', { query: '?url', import: 'default', eager: true });
const LEAN_OF: ReadonlyMap<string, string> = new Map(Object.entries(FILES).flatMap(([path, url]) => { const lean = LEAN[path.replace('/cutouts/', '/cutouts/lean/')]; return lean === undefined ? [] : [[url, lean] as const]; }));
export const leanOf = (url: string): string | null => LEAN_OF.get(url) ?? null;
/** A place fills the page, and a phone shows nearly all there is of it. */
const PLACES: ReadonlySet<string> = new Set(Object.entries(FILES).flatMap(([path, url]) => (path.includes('/place.') ? [url] : [])));
export const isPlace = (url: string): boolean => PLACES.has(url);
export const golden = (name: string): string | null => GOLDEN[`../../../../../../art-runs/yard-only-skating/final/vigil/cutouts/gold/${name}.webp`] ?? null;

export const fileOf = (name: string): string | null => FILES[`../../../../../../art-runs/yard-only-skating/final/vigil/cutouts/${name}.webp`] ?? null;
/** One that is there. */
export function file(name: string): string {
  const url = fileOf(name);
  if (url === null) throw new Error(`no painted picture ${name}`);
  return url;
}
