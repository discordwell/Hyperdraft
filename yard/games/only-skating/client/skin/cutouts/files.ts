/// <reference path="../../../../../packages/shell/node_modules/vite/client.d.ts" />
// The painted pictures by their names (art/painted/lay.py writes them): what is not there has not been painted yet.

const FILES = import.meta.glob<string>('../../../../../../art-runs/yard-only-skating/final/vigil/cutouts/*.webp', { query: '?url', import: 'default', eager: true });

/** The same pictures in another hand, laid alike (art/painted/prints.py): printed as a skateboard's graphic, for the last blow of the game, and she on the golden board. */
const HANDS = import.meta.glob<string>('../../../../../../art-runs/yard-only-skating/final/vigil/cutouts/{print,gold}/*.webp', { query: '?url', import: 'default', eager: true });
/** Half as large, for a slow line (art/painted/lean.py), by the address of the whole picture. */
const LEAN = import.meta.glob<string>('../../../../../../art-runs/yard-only-skating/final/vigil/cutouts/lean/*.webp', { query: '?url', import: 'default', eager: true });
const LEAN_OF: ReadonlyMap<string, string> = new Map(Object.entries(FILES).flatMap(([path, url]) => { const lean = LEAN[path.replace('/cutouts/', '/cutouts/lean/')]; return lean === undefined ? [] : [[url, lean] as const]; }));
export const leanOf = (url: string): string | null => LEAN_OF.get(url) ?? null;
/** A place fills the page, and a phone shows nearly all there is of it. */
const PLACES: ReadonlySet<string> = new Set(Object.entries(FILES).flatMap(([path, url]) => (path.includes('/place.') ? [url] : [])));
export const isPlace = (url: string): boolean => PLACES.has(url);
export const inHand = (hand: 'print' | 'gold', name: string): string | null => HANDS[`../../../../../../art-runs/yard-only-skating/final/vigil/cutouts/${hand}/${name}.webp`] ?? null;
export const printsOf = (names: readonly string[]): readonly (readonly [url: string, print: string])[] => names.flatMap((name) => { const print = inHand('print', name), url = fileOf(name); return print === null || url === null ? [] : [[url, print] as const]; });

export const fileOf = (name: string): string | null => FILES[`../../../../../../art-runs/yard-only-skating/final/vigil/cutouts/${name}.webp`] ?? null;
/** One that is there. */
export function file(name: string): string {
  const url = fileOf(name);
  if (url === null) throw new Error(`no painted picture ${name}`);
  return url;
}
