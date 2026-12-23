/** The clock of a blow, one for both games of Magic: drawn back, there and held for a moment, and only then what comes of it. */
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { usePlay } from '../kit';
import type { Beat } from '../types';
import type { Hit } from './strikes';

/** The blow that ends the match: it is drawn back further, held longer, and shakes everything. */
export const isLast = (beat: Beat | null): boolean => !!(beat as { last?: boolean } | null)?.last;

/** In ms from the beginning of its beat. */
export interface Clock {
  /** Drawn back as far as it goes. */
  wind: number;
  /** There: the hardest sound and the brightest light. */
  lands: number;
  /** Until here nothing moves; now who is hit gives way, and what it took is gone. */
  felt: number;
  /** Home again. */
  over: number;
}
export function clockOf(beatMs: number, beat: Beat | null): Clock {
  const last = isLast(beat), all = Math.min(last ? 980 : 820, Math.max(280, beatMs)), lands = all * 0.4, felt = lands + (last ? 170 : Math.min(75, Math.max(45, all * 0.1)));
  return { wind: all * 0.2, lands, felt, over: felt + Math.min(320, all * 0.46) };
}

const NONE: readonly Hit[] = [];
const Flying = createContext<readonly Hit[]>(NONE);
const NOBODY: ReadonlySet<string> = new Set();
const Fallen = createContext<ReadonlySet<string>>(NOBODY);

/** Holds what a blow takes until the blow is felt. */
export function InAir({ children }: { children: ReactNode }) {
  const { beat, beats, beatMs } = usePlay().table, [felt, feel] = useState<Beat | null>(null);
  const blow = beat?.kind === 'blow' ? beat : null;
  useEffect(() => {
    if (!blow) return;
    const timer = setTimeout(() => feel(blow), clockOf(beatMs, blow).felt);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blow]);
  const fallen = useMemo(() => {
    const ids = beats.flatMap((b) => (b.kind === 'blow' && !(b === blow && felt !== b) ? (b.falls as string[] | undefined) ?? [] : []));
    return ids.length ? new Set(ids) : NOBODY;
  }, [beats, blow, felt]);
  return <Flying.Provider value={blow && felt !== blow ? (blow.blows as Hit[]) : NONE}><Fallen.Provider value={fallen}>{children}</Fallen.Provider></Flying.Provider>;
}

/** All that is on its way. */
export const useFlying = (): readonly Hit[] => useContext(Flying);

/** Who has died in the blows felt so far. They lie torn in their lanes until the fight is over and the rows close up (`Blows`). */
export const useFallen = (): ReadonlySet<string> => useContext(Fallen);

/** What is on its way to this one and not felt yet: null, or how much. The board has it already. */
export function useAir(id: string | undefined): number | null {
  const all = useContext(Flying).filter(([, to]) => to === id);
  return all.length ? all.reduce((sum, [, , n]) => sum + n, 0) : null;
}
