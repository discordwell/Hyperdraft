// What a page cannot be seen without: asked for as soon as it is known that the page comes, before all that is only fetched ahead, and each once
// (asked for so, 2026-12-23: numbers stood in the sky before the arms that carry them, and the first fight waited for every picture there is).
import { useEffect } from 'react';
import type { Fight } from '../client/fight/seam.ts';
import { idle } from '../client/her-layer.tsx';
import type { Observation } from '../rules/observe.ts';
import { drawingsOpen } from '../ship-painted/ahead.ts';
import { picture, url } from './art.ts';
import { gripIn, gripOf } from './grips.ts';
import { holds } from './holds.ts';
import { homeAt } from './home.ts';
import { partIn } from './parts.ts';
import { isPainted, picturesOf } from './ships.ts';
import { sentFor } from './there.ts';

const all = (what: readonly Promise<unknown>[]): Promise<void> => Promise.allSettled(what).then(() => undefined);
/** Settles when everything this page needs can be drawn. What does not come keeps nobody waiting. */
export function brings(obs: Observation): Promise<void> {
  const { page } = obs;
  if ('at' in page) {
    if (page.at === 'quiet') { const home = homeAt(obs); return home === null ? all([]) : all([sentFor(url(home.file))]); }
    if (page.at !== 'fight') return all([]); const { foes, arms } = page.fight as unknown as Pick<Fight, 'foes' | 'arms'>;
    return all([import('./high-arms.ts').then((m) => m.brings()), import('./corvettes.ts'), ...new Set(foes.filter((f) => isPainted(f.kind)).flatMap((f) => picturesOf(f.kind)))].map((q) => (typeof q === 'string' ? picture(q) : q)).concat(arms.filter((a) => gripOf(a.card) !== null).map((a) => gripIn(a.card))));
  }
  return page.ask !== 'wrecks' ? all([]) : all([holds(false), holds(true), ...page.wrecks.flatMap((w) => w.parts.flatMap((c) => partIn(c.id)?.src ?? []))].map((src) => sentFor(src)));
}
let opened = false;
/** `newest`: where the run is already, while the page before still plays its end. */
export function useNeeds(newest: Observation | null): void {
  const at = newest === null ? '' : 'at' in newest.page ? newest.page.at : newest.page.ask;
  useEffect(() => { if (newest !== null) void brings(newest); }, [at]);
  // While the chart is read, and once: what the card needs long for as a fight opens.
  useEffect(() => { if (at !== 'chart' || opened) return; const soon = setTimeout(() => idle(() => { opened = true; void drawingsOpen(); }), 900); return () => clearTimeout(soon); }, [at]);
}
