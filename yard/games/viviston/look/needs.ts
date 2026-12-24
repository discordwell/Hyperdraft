// What a page cannot be seen without: asked for as soon as it is known that the page comes, before all that is only fetched ahead, and each once
// (asked for so, 2026-12-23: numbers stood in the sky before the arms that carry them, and the first fight waited for every picture there is).
import { useEffect } from 'react';
import type { Fight } from '../client/fight/seam.ts';
import { idle } from '../client/her-layer.tsx';
import type { Observation } from '../rules/observe.ts';
import { drawingsOpen, outlines } from '../ship-painted/ahead.ts';
import { picture, url } from './art.ts';
import { CALLS } from './calls/index.ts';
import { gripIn, gripOf, ownPictures } from './grips.ts';
import { holds } from './holds.ts';
import { homeAt } from './home.ts';
import { pieceOf } from './piece.ts';
import { theArms, theShips } from './late.ts';
import { partIn } from './parts.ts';
import { isPainted, picturesOf } from './ships.ts';
import { sentFor } from './there.ts';

const all = (what: readonly Promise<unknown>[]): Promise<void> => Promise.allSettled(what).then(() => undefined);
type Drawn = Pick<Fight, 'foes' | 'arms'>;
/** The same for a fight, also one that no run stands in: the tutorial's. */
export function fightBrings({ foes, arms }: Drawn): Promise<void> {
  /* asked for, and nobody waits for them */ if (typeof document !== 'undefined') void outlines(foes.map((f) => f.kind));
  return all([theArms().then((m) => m.brings()), theShips(), ...new Set(foes.filter((f) => isPainted(f.kind)).flatMap((f) => picturesOf(f.kind)))].map((q) => (typeof q === 'string' ? picture(q) : q)).concat(arms.filter((a) => gripOf(a.card) !== null).map((a) => gripIn(a.card)), arms.flatMap((a) => ownPictures(a.card).map(picture)))).then(() => { for (const name of namesIn({ foes, arms })) come.add(name); });
}
const come = new Set<string>(), namesIn = ({ foes, arms }: Drawn): readonly string[] => [...foes.map((f) => f.kind), ...arms.map((a) => a.card)];
/** Whether this fight can be drawn at once: all that is seen of it has been asked for before, and is here. */
export const hasCome = (fight: Drawn): boolean => namesIn(fight).every((name) => come.has(name));
/** Settles when everything this page needs can be drawn. What does not come keeps nobody waiting. */
export function brings(obs: Observation): Promise<void> {
  const { page } = obs;
  if ('at' in page) {
    if (page.at === 'quiet') { const home = homeAt(obs); return home === null ? all([]) : all([sentFor(url(home.file))]); }
    // It is known what waits there as she sets out, so it comes while the chart still shows her under way (asked for so, 2026-12-24).
    if (page.at === 'signal') { const call = CALLS[page.id]; return call === undefined ? all([]) : all([theArms().then((m) => m.brings()), ...[...call.pictures('box-0', pieceOf(obs.deck)), ...(call.desk.who !== undefined && 'cut' in call.desk.who ? [call.desk.who.cut] : [])].map(picture)]); }
    return page.at === 'fight' ? fightBrings(page.fight as unknown as Drawn) : all([]);
  }
  return page.ask !== 'wrecks' ? all([]) : all([holds(false), holds(true), ...page.wrecks.flatMap((w) => w.parts.flatMap((c) => partIn(c.id)?.src ?? []))].map((src) => sentFor(src)));
}
let opened = false;
/** Until this page is seen whole nothing is fetched that is not on it: the pictures of everybody she may ever meet stood in the way of the first fight (measured 2026-12-23). */
let opening: Promise<void> = Promise.resolve();
export const pageStands = (): Promise<void> => opening;
async function opens(obs: Observation): Promise<void> {
  await brings(obs); if (!('at' in obs.page) || obs.page.at !== 'fight') return;
  for (let i = 0; i < 40 && document.querySelector<HTMLElement>('.hf-dark')?.dataset['up'] !== 'true'; i++) await new Promise((done) => setTimeout(done, 200));
}
/** `newest`: where the run is already, while the page before still plays its end. */
export function useNeeds(newest: Observation | null): void {
  const at = newest === null ? '' : 'at' in newest.page ? (newest.page.at === 'signal' ? newest.page.id : newest.page.at) : newest.page.ask;
  useEffect(() => { if (newest !== null) opening = opens(newest); }, [at]);
  // While the chart is read, and once: her hands, and what the card needs long for as a fight opens.
  useEffect(() => { if (at !== 'chart' || opened) return; const soon = setTimeout(() => idle(() => { opened = true; void theArms().then((m) => m.shapes()).catch(() => undefined).then(() => drawingsOpen(pageStands)); }), 900); return () => clearTimeout(soon); }, [at]);
}
