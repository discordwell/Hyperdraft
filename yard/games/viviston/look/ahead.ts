// What is fetched while nobody waits for it: the pictures of this look, those that a run meets first before the others; and while she is on the chart the hands of the docks she can go to next, each in its own skin
// (asked for so, 2026-12-23: at the first dock of a run the hands came seconds after their numbers).
import { useEffect } from 'react';
import type { Observation } from '../rules/observe.ts';
import { idle } from '../client/her-layer.tsx';
import { NAMES, url } from './art.ts';
import { holds } from './holds.ts';
import { pageStands } from './needs.ts';
import { SKINS, dressed, firstOf } from './skins.tsx';
import { sentFor } from './there.ts';

/** Hands and containers, then all that is held out at a dock or grown, then who stands there. */
const ORDER = [/^(hold|hand|box)-/, /^(part|arm)-/, /^who-/] as const;
const nth = (name: string): number => { const i = ORDER.findIndex((r) => r.test(name)); return i < 0 ? ORDER.length : i; };
/** All of them, a few at a time and behind everything else. */
export async function lookAhead(): Promise<void> {
  const left = [...NAMES].sort((a, b) => nth(a) - nth(b)), next = async (): Promise<void> => { for (let name = left.shift(); name !== undefined; name = left.shift()) { await pageStands(); await sentFor(url(name), true); } };
  await Promise.all([next(), next(), next()]);
}
export function useDocksAhead(obs: Observation | null): void {
  const act = obs?.act ?? 0, docks = obs !== null && 'at' in obs.page && obs.page.at === 'chart' ? obs.chart.stops.filter((s) => s.kind === 'port' && s.open).map((s) => s.id).join() : '';
  useEffect(() => {
    if (docks === '') return; let on = true;
    void (async () => {
      for (const at of docks.split(',')) for (let i = 0, first = firstOf(act, at); i < SKINS.length; i++) for (const src of [holds(false), holds(true)]) {
        await new Promise<void>((done) => idle(done)); if (!on) return; await dressed(src, SKINS[(first + i) % SKINS.length]!).catch(() => undefined);
      }
    })();
    return () => { on = false; };
  }, [act, docks]);
}
