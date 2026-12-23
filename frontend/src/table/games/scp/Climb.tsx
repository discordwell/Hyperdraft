/** The crew on its way: up the ladder of the cell you mean, under its curtain when you go, and down again when it is over.
 *  The figures are those that stand in the drain; they leave their places and nothing is drawn a second time. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { say } from '../../audio';
import type { BoardProps } from '../../module';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { BELOW, rung, type Rect, type Site } from './plan';
import { useLeaving } from './useLeaving';
import { useCarry } from './useCarry';
import { breaksIn, moveAt, placeNumber, placesOf, type Run, type Scp } from './types';

/** `gone`: up and in; until then they wait on the ladder. `rungs`: so many of them they have climbed while the guards were asked. */
export interface Climb {
  place: number;
  gone: boolean;
  rungs: number;
}
const WAY_MS = 230;
/** One rung: how high it is (`low`: on a phone, where they are up after a few and go in), and how long it takes them; the next one is quicker. `apart`: from one of them to the next. */
const RUNG = { high: 19, low: 9.5, apart: 58, ms: 235, least: 140 } as const;

/** Rung after rung for as long as it is asked: up the ladder and out of sight, and heard after that. */
function useRungs(asked: boolean, climbs: boolean, pan: number): number {
  const [rungs, setRungs] = useState(0);
  useEffect(() => {
    if (!asked) return;
    let timer = 0, n = 0;
    const next = () => {
      setRungs(++n);
      if (n < 18) say('rung', { pan, gain: n < 9 ? -4 + 0.5 * n : 4.5 - 0.9 * n });
      timer = window.setTimeout(next, Math.max(RUNG.least, RUNG.ms * 0.95 ** n));
    };
    timer = window.setTimeout(next, 30);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asked]);
  useEffect(() => {
    if (!climbs) setRungs(0);
  }, [climbs]);
  return climbs ? rungs : 0;
}

/** Where they are off to, by what is held, pointed out, announced or under way. Whoever wants no movement sees them stay. */
function useClimb(carrying: boolean): Climb | null {
  const { board, table, aimed, marked, sent } = usePlay<Scp>(), meant = useRef<number | null>(null), calm = still();
  const move = carrying ? aimed : marked, to = breaksIn({ ...table, board }) ?? (move?.kind === 'run' ? move.placement : null);
  if (!sent || meant.current === null) meant.current = to === null ? null : placeNumber(to);
  const place = board.run ? placeNumber(board.run.place) : meant.current, gone = !!board.run || (sent && place !== null), climbs = place !== null && !calm && !table.lookingBack;
  const asked = climbs && sent && !board.run, rungs = useRungs(asked, climbs, ((place ?? 2) - 2) * 0.3);
  const at = climbs ? `${place} ${gone}` : null, was = useRef(at), heard = useRef(-Infinity);
  useEffect(() => {
    if (at !== null && at !== was.current && !asked && !rungs && performance.now() - heard.current > 350) { // theirs are up and gone in one go
      say('rungs', { gain: gone ? 0 : -3, pan: (place! - 2) * 0.3 });
      heard.current = performance.now();
    }
    was.current = at;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);
  return climbs ? { place, gone, rungs } : null;
}

/** The corridor opens once they are in: a way in that is seen from the house waits so long for it. Yours have been on their way since you sent them. */
export function useArrived(run: Run | null, { lookingBack, pace }: BoardProps<Scp>['table']): Run | null {
  const { sent } = usePlay<Scp>(), since = useRef<number | null>(null);
  if (sent) since.current ??= performance.now();
  const [there, setThere] = useState(run !== null), on = run !== null, at = lookingBack || still();
  useEffect(() => {
    if (!sent) since.current = null;
  }, [sent, on]);
  useEffect(() => {
    if (!on) return setThere(false);
    const gone = since.current === null ? 0 : performance.now() - since.current;
    const timer = setTimeout(() => setThere(true), Math.max(0, Math.min(WAY_MS, pace * 0.18) - gone));
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on]);
  return there || at ? run : null;
}

export interface Climber {
  climb: Climb | null;
  /** They are out of the drain, or on their way back to it. */
  out: boolean;
  /** Who goes first, and whom to pull: any of them can be taken by hand to where a match would go. */
  first: string | undefined;
  lift: (id: string, e: React.PointerEvent<HTMLElement>) => void;
  held: { id: string; x: number; y: number } | null;
}

export function useCrew(people: string[], lit: boolean): Climber {
  const { table } = usePlay<Scp>(), [pulled, setPulled] = useState<string | null>(null);
  const { at, take } = useCarry((under) => moveAt(table.moves, under));
  const climb = useClimb(lit || at !== null), last = useRef<string | null>(null);
  const out = useLeaving(climb, 480).shown !== null;
  if (at) last.current = pulled;
  else if (!climb) last.current = null;
  return {
    climb, out, first: last.current && people.includes(last.current) ? last.current : people[0],
    held: at && !climb && pulled ? { id: pulled, x: at.x - at.from.x, y: at.y - at.from.y } : null,
    lift: (id, e) => {
      setPulled(id);
      take(e);
    },
  };
}

/** One of them: at home in the drain, on the pointer, or on a ladder. `nth` of those who follow the first. */
export function Climbs({ id, home, s, crew, nth, children }: { id: string; home: Rect; s: Site; crew: Climber; nth: number; children: ReactNode }) {
  const { board, table } = usePlay<Scp>(), { climb, held } = crew, leads = crew.first === id;
  const goes = climb && (leads || climb.gone) ? climb : null, hangs = held?.id === id;
  const free = table.yours && board.you.side === 'thieves' && !board.run && !board.question && !table.moves.some((m) => m.source === id) && table.moves.some((m) => m.kind === 'run' && m.why_not === null);
  const climbs = !!goes?.rungs, to = goes && rung(s, goes.place, placesOf(board)[goes.place]?.doors.length ?? 0, goes.gone && !climbs);
  if (to && climbs && !leads) to.y += Math.max(1, nth) * RUNG.apart * (s.phone ? 0.4 : 1); // one under the other
  if (to && climbs) Object.assign(to, s.phone ? { x: to.x + Math.min(18, Math.max(0, goes.rungs * RUNG.low - BELOW) * 0.5), y: to.y - Math.min(BELOW, goes.rungs * RUNG.low) } : { y: to.y - goes.rungs * RUNG.high });
  const style: CSSProperties | undefined = hangs ? { translate: `${held.x}px ${held.y}px` }
    : to ? { translate: `${((to.x + (leads ? 0 : nth * 9 - 14) - (home[0] + home[2]) / 2) * s.u).toFixed(1)}px 0`, transform: `translateY(${((to.y - home[3]) * s.u).toFixed(1)}px) scale(${to.k})`, transitionDelay: leads ? undefined : `${nth * 55}ms, ${nth * 55 + (climbs ? 0 : 90)}ms`, ...(climbs && !s.phone && { filter: `brightness(${Math.max(0.12, 1 - 0.11 * goes.rungs).toFixed(2)})` }) } : undefined;
  return (
    <span className="scp-body" data-way={hangs ? 'held' : goes ? (climbs ? 'climbs' : goes.gone ? 'in' : 'up') : undefined} data-odd={climbs && goes.rungs % 2 ? '' : undefined} data-free={free ? '' : undefined} style={style} onPointerDown={free ? (e) => crew.lift(id, e) : undefined}>
      {children}
    </span>
  );
}
