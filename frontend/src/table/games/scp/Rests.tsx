/**
 * Nobody does anything, and the house is not a photograph (2026-12-24): now and then the lamp in the office flickers, and now and then there is
 * a draught, and every curtain that hangs moves in it (`Glow`), one after the other and all alike: they say nothing of what is behind them.
 */
import { useEffect, useState, type CSSProperties } from 'react';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { lampOf } from './Fallen';
import { box, type Site } from './plan';
import type { Scp } from './types';

/** From one time to the next at least and at most, ms. */
const AGAIN = [8600, 14400] as const;

/** Counts up while nothing else is there to look at, first after `first` ms; 0 as soon as there is. */
export function useStirring(first: number): number {
  const { board, table, hold } = usePlay<Scp>(), [nth, setNth] = useState(0);
  const rests = !table.busy && !table.thinking && !table.over && !table.lookingBack && !hold && !board.run && !board.question;
  useEffect(() => {
    setNth(0);
    if (!rests || still()) return;
    let timer: ReturnType<typeof setTimeout>;
    const stir = () => {
      if (!document.hidden) setNth((n) => n + 1);
      timer = setTimeout(stir, AGAIN[0] + Math.random() * (AGAIN[1] - AGAIN[0]));
    };
    timer = setTimeout(stir, first);
    return () => clearTimeout(timer);
  }, [rests, first]);
  return rests ? nth : 0;
}

export function Rests({ s }: { s: Site }) {
  const nth = useStirring(3400);
  return nth ? <span key={nth} className="scp-dims" style={box(s.house.places[0])} aria-hidden><i /></span> : null;
}

/** A match begins with the main switch (`begin`), and the lamps of the house come on one after the other, as they are heard to. */
export function Wakes({ s }: { s: Site }) {
  const { table } = usePlay<Scp>(), [wakes, setWakes] = useState(() => table.step?.n === 0 && !still());
  if (!wakes) return null;
  return <div className="scp-wakes" aria-hidden onAnimationEnd={(e) => (e.target as HTMLElement).matches(':last-child') && setWakes(false)}>{[2, 1, 3, 0, 4].map((p, i) => <i key={p} className="scp-out" data-edge={p === 0 ? 'l' : p === 4 ? 'r' : undefined} style={{ ...box(lampOf(s, p)), '--nth': i } as CSSProperties} />)}</div>;
}
