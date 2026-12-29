/** The turn changes. The house has one light, and it changes sides: when the thieves are on, the strips over the cells go out one after another towards the
 *  office and light runs through the drain; for the guards they start again, from the office on, and the drain goes dark. The words stand on a strip of tape, as all that is
 *  pressed here does. The frame says when (`t-turn`), and nobody waits for any of it (a film, 2026-12-29: "almost nothing is seen"). */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { TurnGoes } from '../../kit/Over';
import { still } from '../../kit/motion';
import type { Who } from '../../types';
import { lampOf } from './Fallen';
import { box, type Site } from './plan';
import type { Scp, SideName } from './types';

/** So long the light is on its way, and the actions of a turn of yours come up in it. */
const GOES_MS = 1000;
export interface Shift { side: SideName; to: Who; n: number }
export function useShift(board: Scp): Shift | null {
  const [shift, setShift] = useState<Shift | null>(null), now = useRef(board);
  useLayoutEffect(() => { now.current = board; });
  useEffect(() => {
    let timer = 0;
    const goes = ({ detail: { to } }: CustomEvent<TurnGoes>) => {
      clearTimeout(timer);
      setShift((was) => ({ side: now.current[to].side, to, n: (was?.n ?? 0) + 1 }));
      timer = window.setTimeout(() => setShift(null), GOES_MS);
    };
    document.addEventListener('t-turn' as never, goes as never);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('t-turn' as never, goes as never);
    };
  }, []);
  return shift;
}

export function Shifts({ s, shift: { side } }: { s: Site; shift: Shift }) {
  if (still()) return null;
  const { house, phone } = s;
  return (
    <div className="scp-shift" data-side={side} aria-hidden>
      {house.places.map((_, p) => <i key={p} data-phone={phone ? '' : undefined} style={{ ...box(lampOf(s, p)), '--n': side === 'thieves' ? 4 - p : p } as CSSProperties} />)}
      <b style={box([-300, phone ? 482 : 612, house.size[0] + 300, house.size[1] + 40])}><i /></b>
    </div>
  );
}

export function TurnSign({ to, words, brief, ms }: { to: Who; words: string; brief: boolean; ms: number }) {
  return words ? <div className="scp-turn" data-to={to} data-brief={brief ? '' : undefined} style={{ '--ms': `${ms}ms` } as CSSProperties} aria-live="polite"><b>{words}</b></div> : null;
}
