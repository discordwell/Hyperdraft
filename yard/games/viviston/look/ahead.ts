// What is made ahead while nobody waits for it, out of pictures that are here or are sent for with it: the skins of the hands at the docks she can go to next (asked for so, 2026-12-23: at the first dock of a run the hands came
// seconds after their numbers), the shapes of her own hands and what a fight needs long for as it opens. Which pictures come, and in which order, is said in `needs.ts`.
import { useEffect } from 'react';
import { quiet } from '../../../packages/shell/src/art/coming.ts';
import { idle } from '../client/her-layer.tsx';
import type { Observation } from '../rules/observe.ts';
import { drawingsOpen, outlines } from '../ship-painted/ahead.ts';
import { holds } from './holds.ts';
import { theArms } from './late.ts';
import { SKINS, dressed, firstOf } from './skins.tsx';

function useDocks(obs: Observation | null): void {
  const act = obs?.act ?? 0, docks = obs !== null && 'at' in obs.page && obs.page.at === 'chart' ? obs.chart.stops.filter((s) => s.kind === 'port' && s.open).map((s) => s.id).join() : '';
  useEffect(() => {
    if (docks === '') return; let on = true;
    void (async () => {
      for (const at of docks.split(',')) for (let i = 0, first = firstOf(act, at); i < SKINS.length; i++) for (const src of [holds(false), holds(true)]) {
        await quiet(); await new Promise<void>((done) => idle(done)); if (!on) return; await dressed(src, SKINS[(first + i) % SKINS.length]!).catch(() => undefined);
      }
    })();
    return () => { on = false; };
  }, [act, docks]);
}
let opened = false;
/** What her hands are drawn with, and the ships and the shields: made once, in pieces, each when `stands` settles. */
async function opens(stands: () => Promise<void>): Promise<void> { if (opened) return; opened = true; await stands(); await theArms().then((m) => m.shapes()).catch(() => undefined); await drawingsOpen(stands); }
/** Between the pieces of it for a fight that is gone on with: none while the page waits for that, nor until its ships have come out of the dark. Each piece holds the page up, and that was seen in their coming (measured 2026-12-24). */
const COME = 2500, busy = (): boolean => 'waits' in document.documentElement.dataset || document.body.dataset['dark'] !== undefined;
async function betweenTurns(): Promise<void> { while (busy()) { while (busy()) await new Promise((done) => setTimeout(done, 200)); await new Promise((done) => setTimeout(done, COME)); } await new Promise<void>((done) => idle(done)); }
const foesIn = (obs: Observation | null): string => (obs !== null && 'at' in obs.page && obs.page.at === 'fight' ? (obs.page.fight as { readonly foes: readonly { readonly kind: string }[] }).foes.map((f) => f.kind).join() : '');
/** `obs`: what the page shows; `newest`: where the run is already, while the page before still plays its end; `kept`: on the title the run that Continue goes on with. */
export function useAhead(obs: Observation | null, newest: Observation | null, kept: Observation | null): void {
  useDocks(obs);
  const chart = newest !== null && 'at' in newest.page && newest.page.at === 'chart', foes = foesIn(newest ?? kept), goesOn = newest === null && foes !== '';
  // Once what is seen first has come: this has the line behind it.
  useEffect(() => { if (foes !== '') void quiet().then(() => outlines(foes.split(','))); }, [foes]);
  // While the chart is read, and while the title stands before a fight: as that opened the page stood still for it (measured 2026-12-24: three seconds of the seven that it lay in the dark).
  useEffect(() => { if (goesOn) void opens(betweenTurns); }, [goesOn]);
  useEffect(() => { if (!chart) return; const soon = setTimeout(() => idle(() => void opens(quiet)), 900); return () => clearTimeout(soon); }, [chart]);
}
