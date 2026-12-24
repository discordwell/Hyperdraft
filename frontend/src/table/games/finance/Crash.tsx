/** Several die at once: the street shudders under what strikes them and goes dark at its edges, they go off like a string of firecrackers
 *  (`Dues` in Blows.tsx, `Sky`), and whoever lives on dead ones swells a little at every bang, and gulps it all down once it is told what it comes to. */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { fromNow, still } from '../../kit/motion';
import type { Beat } from '../../types';
import { cheer, shakes } from './Blows';
import type { Burst } from './Sky';
import { list, type FinanceBoard } from './types';

/** So many at once are a crash, and not a blow. */
const MANY = 3;
export const crashes = (beat: Beat | null): boolean => (beat?.kind === 'hurt' && list(beat.goes).length >= MANY) || (beat?.kind === 'burst' && list(beat.burst).length >= MANY);
/** How full it is after this much of its meal. */
const full = (eaten: number) => 1 + 0.32 * eaten;
const GULP_MS = 460;

export function Crash({ burst, u }: { burst: Burst | null; u: number }) {
  const { table: { beat, beats, coming }, el } = usePlay<FinanceBoard>(), own = useRef<HTMLElement>(null);
  /** Whoever is eating: how many of the dead it has had, and the pose that has left it in. */
  const fed = useRef(new Map<string, { had: number; of: number; holds: Animation }>());
  const airOf = (id: string) => el(`thing:${id}`)?.querySelector<HTMLElement>('.fi-air') ?? null;
  const key = beat && `${coming?.n}.${beats.length}`;
  useLayoutEffect(() => {
    const street = own.current?.closest<HTMLElement>('.fi'), moves = !still() && typeof street?.animate === 'function';
    if (beat?.kind === 'hurt' && list(beat.targets).length >= MANY) {
      say('gasp', { after: 0.05, gain: 3 });
      if (street && moves) {
        shakes(street, 0, 1, 11 * u, 0);
        cheer(street, 0, 1);
      }
    }
    if (!moves) return;
    for (const { id, of } of (burst && Array.isArray(beat?.eats) ? beat.eats : []) as { id: string; of: number }[]) {
      const air = airOf(id), was = fed.current.get(id), had = was?.had ?? 0, { at, ids } = burst!;
      if (!air) continue;
      const ms = at[at.length - 1] + 220, k = (t: number) => Math.min(1, t / ms), sized = (n: number) => String(full((had + n) / Math.max(of, had + n)));
      const holds = fromNow(air.animate([
        { scale: sized(0), rotate: '0deg' },
        ...at.flatMap((t, i): Keyframe[] => {
          const next = (at[i + 1] ?? ms) - t, much = parseFloat(sized(i + 1)), side = i % 2 ? 1 : -1;
          return [{ scale: sized(i), rotate: '0deg', offset: k(t), easing: 'cubic-bezier(.2,.9,.4,1)' }, { scale: `${much * 1.09} ${much * 1.05}`, rotate: `${5 * side}deg`, offset: k(t + next * 0.42), easing: 'ease-in-out' }, { scale: sized(i + 1), rotate: '0deg', offset: k(t + next * 0.86) }];
        }), { scale: sized(ids.length), rotate: '0deg', offset: 1 },
      ], { duration: ms, fill: 'forwards' }));
      was?.holds.cancel();
      fed.current.set(id, { had: had + ids.length, of, holds });
    }
    if (beat?.kind === 'grow') for (const id of list(beat.targets)) letsDown(id, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  /** It is as large from now on as what it has eaten makes it. */
  const letsDown = (id: string, gulps = false) => {
    const was = fed.current.get(id), air = airOf(id);
    fed.current.delete(id);
    if (!was) return;
    if (air?.isConnected) {
      const from = getComputedStyle(air).scale, now = Math.max(1, ...from.split(' ').map(Number).filter((n) => n > 0));
      fromNow(air.animate(gulps ? [{ scale: from }, { scale: `${now * 0.94} ${now * 1.12}`, offset: 0.2, easing: 'ease-in-out' }, { scale: `${now * 1.16} ${now * 1.02}`, offset: 0.45, easing: 'ease-in-out' }, { scale: '.97 1.02', offset: 0.8 }, { scale: '1' }] : [{ scale: from }, { scale: '1' }], { duration: gulps ? GULP_MS : 220 }));
    }
    was.holds.cancel();
  };
  const idle = beat === null;
  useEffect(() => {
    if (idle) for (const id of [...fed.current.keys()]) letsDown(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idle, coming?.n]);
  return <i ref={own} className="fi-hush fi-crash" data-on={crashes(beat) ? '' : undefined} aria-hidden />;
}
