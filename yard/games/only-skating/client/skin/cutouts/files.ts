/// <reference path="../../../../../packages/shell/node_modules/vite/client.d.ts" />
// The painted pictures by their names (art/painted/lay.py writes them): what is not there has not been painted yet.

const FILES = import.meta.glob<string>('../../../../../../art-runs/yard-only-skating/final/vigil/cutouts/*.webp', { query: '?url', import: 'default', eager: true });

export const fileOf = (name: string): string | null => FILES[`../../../../../../art-runs/yard-only-skating/final/vigil/cutouts/${name}.webp`] ?? null;
/** One that is there. */
export function file(name: string): string {
  const url = fileOf(name);
  if (url === null) throw new Error(`no painted picture ${name}`);
  return url;
}
