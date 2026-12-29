/**
 * Where your minions stand. The rules know no places in the row, and each came to stand at its right end: one that was let go left of another flew across it
 * (a player, 2026-12-29). Now it stands where it was let go, and while it is held its shade stands there already. Only this page knows; loaded again, they
 * stand as they came.
 */
import { useEffect, useState } from 'react';
import { usePlay } from '../../kit';
import type { Shown } from '../../kit/compare';
import type { Hearthstone } from './types';

/** By match and minion: they stand in the order of these numbers. */
const PLACES = new Map<string, number>();

/** How many of your minions stand left of this point. */
function gapAt(x: number): number {
  const there = [...document.querySelectorAll<HTMLElement>('.hs-half[data-who=you] .hs-row > [data-thing]:not([data-ghost])')];
  return there.filter((e) => { const r = e.getBoundingClientRect(); return r.left + r.width / 2 < x; }).length;
}

export function useStood(minions: Shown[]): Shown[] {
  const { hold, sent, pointer, table } = usePlay<Hearthstone>(), [gap, setGap] = useState<{ id: string; at: number } | null>(null), id = hold?.source ?? null;
  useEffect(() => {
    if (id === null) return;
    const see = () => setGap((was) => { const at = gapAt(pointer.current.x); return was?.id === id && was.at === at ? was : { id, at }; });
    see();
    window.addEventListener('pointermove', see);
    return () => window.removeEventListener('pointermove', see);
  }, [id, sent, pointer]);

  const key = (m: string) => `${table.page!.id} ${m}`, stand = minions.filter((m) => !m.ghost), seen = new Set(stand.map((m) => key(m.id)));
  for (const was of PLACES.keys()) if (!seen.has(was)) PLACES.delete(was);
  /** The number of a place with so many to its left. */
  const between = (at: number): number => {
    const all = [...PLACES.values()].sort((a, b) => a - b), n = Math.min(at, all.length);
    return !all.length ? 0 : n === 0 ? all[0] - 1 : n === all.length ? all[n - 1] + 1 : (all[n - 1] + all[n]) / 2;
  };
  for (const m of stand) if (!PLACES.has(key(m.id))) PLACES.set(key(m.id), between(gap?.id === m.id ? gap.at : Infinity));
  const place = (m: Shown) => PLACES.get(key(m.id)) ?? between(gap?.id === m.id ? gap.at : Infinity);
  return minions.map((m) => [place(m), m] as const).sort(([a], [b]) => a - b).map(([, m]) => m);
}
