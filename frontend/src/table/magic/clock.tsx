/** The clock of a blow, one for both games of Magic: drawn back, there and held for a moment, and only then what comes of it. */
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { usePlay } from '../kit';
import type { Beat } from '../types';
import type { Table } from '../useTable';
import type { Combat } from './shape';
import type { Hit } from './strikes';

/** The blow that ends the match, known before it lands: drawn back twice as far and held there while everything else steps back into
 * the dark (`stepsBack`), and where it lands the life breaks and stands still for a moment. */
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
  /** The one that ends the match. */
  last: boolean;
}
export function clockOf(beatMs: number, beat: Beat | null): Clock {
  const last = isLast(beat);
  if (last) {
    const all = Math.min(1950, Math.max(700, beatMs));
    return { wind: all * 0.35, lands: all * 0.45, felt: all * 0.57, over: all * 0.57 + Math.min(420, all * 0.24), last };
  }
  const all = Math.min(820, Math.max(280, beatMs)), lands = all * 0.4, felt = lands + Math.min(75, Math.max(45, all * 0.1));
  return { wind: all * 0.2, lands, felt, over: felt + Math.min(320, all * 0.46), last };
}

/** Whether what a fight will come to is told: from the first moment where the person chooses in it, and then until its end. Where the
 * blocks are not theirs to make and nobody asks them, who falls is seen when the blow meets them, and not before. */
export function useForetold(fight: Combat | null): boolean {
  const { yours, lookingBack, page } = usePlay().table, told = useRef(false);
  if (fight?.stage !== 'blocked') return !(told.current = false);
  return (told.current ||= yours || lookingBack || (fight.by === 'foe' && !page?.watch));
}
/** When in this beat a blow meets one who falls by it, in ms; null for everybody else. */
export const metIn = ({ beat, beatMs }: Pick<Table, 'beat' | 'beatMs'>, id: string): number | null => (
  beat?.kind === 'blow' && (beat.falls as string[] | undefined)?.includes(id) ? clockOf(beatMs, beat).lands : null);

const NONE: readonly Hit[] = [];
const Flying = createContext<readonly Hit[]>(NONE);
const NOBODY: ReadonlySet<string> = new Set();
const Fallen = createContext<ReadonlySet<string>>(NOBODY);

/** The last blow that was felt, whom all of them so far have struck, and who has died of it where the beats say so; asked once for a table (`InAir` hands it on). */
export function useFelt(): { felt: Beat | null; struck: ReadonlySet<string>; fallen: ReadonlySet<string> } {
  const { beat, beats, beatMs } = usePlay().table, [felt, feel] = useState<Beat | null>(null);
  const blow = beat?.kind === 'blow' ? beat : null;
  useEffect(() => {
    if (!blow) return;
    const timer = setTimeout(() => feel(blow), clockOf(beatMs, blow).felt);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blow]);
  return useMemo(() => {
    const were = beats.filter((b) => b.kind === 'blow' && !(b === blow && felt !== b)), all = (ids: string[]) => (ids.length ? new Set(ids) : NOBODY);
    return { felt, struck: all(were.flatMap((b) => (b.blows as Hit[]).map(([, to]) => to))), fallen: all(were.flatMap((b) => (b.falls as string[] | undefined) ?? [])) };
  }, [beats, blow, felt]);
}

/** Holds what a blow takes until the blow is felt. */
export function InAir({ children }: { children: ReactNode }) {
  const { beat } = usePlay().table, blow = beat?.kind === 'blow' ? beat : null, { felt, fallen } = useFelt();
  return <Flying.Provider value={blow && felt !== blow ? (blow.blows as Hit[]) : NONE}><Fallen.Provider value={fallen}><Ended.Provider value={isLast(felt)}>{children}</Ended.Provider></Fallen.Provider></Flying.Provider>;
}

/** All that is on its way. */
export const useFlying = (): readonly Hit[] => useContext(Flying);

/** Who has died in the blows felt so far. They lie torn in their lanes until the fight is over and the rows close up (`Blows`). */
export const useFallen = (): ReadonlySet<string> => useContext(Fallen);

const Ended = createContext(false);
/** The blow that ends the match has been felt: from here on the loser's side falls. */
export const useEnded = (): boolean => useContext(Ended);

/** What is on its way to this one and not felt yet: null, or how much. The board has it already. */
export function useAir(id: string | undefined): number | null {
  const all = useContext(Flying).filter(([, to]) => to === id);
  return all.length ? all.reduce((sum, [, , n]) => sum + n, 0) : null;
}
