/// <reference path="../../../../../packages/shell/node_modules/vite/client.d.ts" />
// The painted pictures by their names (art/painted/lay.py writes them): what is not there has not been painted yet.

const FILES = import.meta.glob<string>('../../../../../../art-runs/yard-only-skating/final/vigil/cutouts/*.webp', { query: '?url', import: 'default', eager: true });

/** The same pictures printed as a skateboard's graphic (art/painted/prints.py): what is seen of them at the last blow of the game. */
const PRINTS = import.meta.glob<string>('../../../../../../art-runs/yard-only-skating/final/vigil/cutouts/print/*.webp', { query: '?url', import: 'default', eager: true });
export const printsOf = (names: readonly string[]): readonly (readonly [url: string, print: string])[] => names.flatMap((name) => { const print = PRINTS[`../../../../../../art-runs/yard-only-skating/final/vigil/cutouts/print/${name}.webp`], url = fileOf(name); return print === undefined || url === null ? [] : [[url, print] as const]; });

export const fileOf = (name: string): string | null => FILES[`../../../../../../art-runs/yard-only-skating/final/vigil/cutouts/${name}.webp`] ?? null;
/** One that is there. */
export function file(name: string): string {
  const url = fileOf(name);
  if (url === null) throw new Error(`no painted picture ${name}`);
  return url;
}
