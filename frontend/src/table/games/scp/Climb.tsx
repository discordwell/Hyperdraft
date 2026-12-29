/** The crew on its way: up the ladder of the cell you mean, under its curtain when you go, and down again when it is over.
 *  The figures are those that stand in the drain; they leave their places and nothing is drawn a second time. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { say } from '../../audio';
import type { BoardProps } from '../../module';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { BELOW, LADDER, rung, type Rect, type Site } from './plan';
import { wayUp } from './tempo';
import { useLeaving } from './useLeaving';
import { useCarry } from './useCarry';
import { breaksIn, moveAt, placeNumber, placesOf, type Run, type Scp } from './types';

/** `gone`: up and in, as theirs are in one go; until then they wait on the ladder. `rungs`: so many of them they have climbed while the guards were asked. `listens`: they have
 *  climbed enough and hang there with an ear to what is above, and so often they have shifted their hold since. */
export interface Climb {
  place: number;
  gone: boolean;
  rungs: number;
  listens: number;
}
const WAY_MS = 230;
/** The guards' answers stand in the corridor: before the frame misses them on the board (`AskedChoice`, 500 ms), it is open. */
const ASKED_MS = 420;
/** One rung: how high it is (`low`: on a phone, where they are up after a few and go in), and how long it takes them; the next one is quicker. `apart`: from one of them to the next. */
const RUNG = { high: 19, low: 9.5, apart: 58, ms: 235, least: 140 } as const;
/** So many rungs, and then they let themselves down a little and listen (`down`: at a desk, where they were out of sight up there). How long until they stir again, over and over. */
export const HANGS = { after: 8, down: 58, stirs: [900, 1700, 2300, 1500, 2700] } as const;
/** The nth time that something happens on the ladder, from 1: how many rungs they are up, how often they have stirred, and how long until the next time. */
export const onLadder = (n: number): { rungs: number; listens: number; ms: number } => {
  const listens = Math.max(0, n - HANGS.after);
  return { rungs: Math.min(n, HANGS.after), listens, ms: listens || n === HANGS.after ? HANGS.stirs[listens % HANGS.stirs.length] : Math.max(RUNG.least, RUNG.ms * 0.95 ** n) };
};

/** Rung after rung while it is asked, and after some of them they hang there and listen, until the answer is there. */
function useRungs(asked: boolean, climbs: boolean, pan: number): Pick<Climb, 'rungs' | 'listens'> {
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (!asked) return;
    let timer = 0, n = 0;
    const next = () => {
      setAt(++n);
      const { listens, ms } = onLadder(n);
      say(listens ? 'listens' : 'rung', { pan, gain: listens ? 0 : -4 + 0.5 * n });
      timer = window.setTimeout(next, ms);
    };
    timer = window.setTimeout(next, 30);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asked]);
  useEffect(() => {
    if (!climbs) setAt(0);
  }, [climbs]);
  return climbs ? onLadder(at) : { rungs: 0, listens: 0 };
}

/** Where they are off to, by what is held, pointed out, announced or under way; `over`: the great curtain has gone, and they are on their way down. Whoever wants no movement sees them stay. */
function useClimb(carrying: boolean, over: boolean): Climb | null {
  const { board, table, aimed, marked, sent } = usePlay<Scp>(), meant = useRef<number | null>(null), calm = still(), theirs = board.you.side === 'guards';
  const move = carrying ? aimed : marked, to = breaksIn({ ...table, board }) ?? (move?.kind === 'run' ? move.placement : null);
  if (!sent || meant.current === null) meant.current = to === null ? null : placeNumber(to);
  const place = board.run ? placeNumber(board.run.place) : meant.current, gone = !!board.run || ((sent || theirs) && place !== null), down = over || table.beats.slice(0, -1).some((b) => b.kind === 'reveal'), climbs = place !== null && !calm && !table.lookingBack && !down; // the card that sent them in may have more to tell after the curtain: one of them was led away, and nobody stood there (2026-12-29)
  const asked = climbs && sent && !board.run, { rungs, listens } = useRungs(asked, climbs, ((place ?? 2) - 2) * 0.3);
  const at = climbs ? `${place} ${gone}` : null, was = useRef(at), heard = useRef(-Infinity);
  useEffect(() => {
    if (at !== null && at !== was.current && !asked && !rungs && performance.now() - heard.current > 350) {
      const way = theirs ? wayUp(table.pace) / 1000 : 0;
      if (theirs) say('wades', { after: way * 0.06, gain: 9, pan: -0.4 });
      say('rungs', { after: way * 0.5, gain: gone ? 0 : -3, pan: (place! - 2) * 0.3 });
      heard.current = performance.now();
    }
    was.current = at;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);
  return climbs ? { place, gone, rungs, listens } : null;
}

/** The corridor opens once they are in: a way in that is seen from the house waits so long for it. Yours have been on their way since you sent them. */
export function useArrived(run: Run | null, table: BoardProps<Scp>['table']): Run | null {
  const { lookingBack, pace } = table, { board, sent } = usePlay<Scp>(), theirs = board.you.side === 'guards', off = sent || (theirs && breaksIn({ ...table, board }) !== null), since = useRef<number | null>(null);
  if (off) since.current ??= performance.now();
  const [there, setThere] = useState(run !== null), on = run !== null, at = lookingBack || still();
  useEffect(() => {
    if (!off && !on) since.current = null;
  }, [off, on]);
  useEffect(() => {
    if (!on) return setThere(false);
    const gone = since.current === null ? 0 : performance.now() - since.current;
    const up = table.beat ? wayUp(pace) * 1.3 - gone : Math.min(wayUp(pace) - gone, ASKED_MS); // with no door before it, the great curtain comes first
    const timer = setTimeout(() => setThere(true), Math.max(0, theirs ? up : Math.min(WAY_MS, pace * 0.18) - gone));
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

/** `desk`: the guards' desk stands over the water, and is lowered while they are on their way (`.scp-near`). */
export function useCrew(people: string[], lit: boolean, over: boolean, desk: boolean): Climber {
  const { table } = usePlay<Scp>(), [pulled, setPulled] = useState<string | null>(null);
  const { at, take } = useCarry((under) => moveAt(table.moves, under));
  const climb = useClimb(lit || at !== null, over), last = useRef<string | null>(null);
  const out = useLeaving(climb, 480).shown !== null;
  const lowered = climb !== null && desk;
  useEffect(() => {
    if (!lowered) return;
    say('desk', { pan: 0.3 });
    return () => say('desk', { after: 0.16, pan: 0.3 });
  }, [lowered]);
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
  const climbs = !!goes?.rungs, hears = !!goes?.listens, to = goes && rung(s, goes.place, placesOf(board)[goes.place]?.doors.length ?? 0, goes.gone && !climbs);
  const theirs = board.you.side === 'guards';
  if (to && (climbs || theirs) && !leads) to.y = Math.min(home[3], to.y + Math.max(1, nth) * RUNG.apart * (s.phone ? 0.4 : 1)); // one under the other
  if (to && climbs) Object.assign(to, s.phone ? { x: to.x + Math.min(18, Math.max(0, goes.rungs * RUNG.low - BELOW) * 0.5), y: to.y - Math.min(BELOW, goes.rungs * RUNG.low) } : { y: to.y - goes.rungs * RUNG.high + (hears ? HANGS.down : 0) });
  const across = (x: number) => `${((x + (leads ? 0 : nth * 9 - 14) - (home[0] + home[2]) / 2) * s.u).toFixed(1)}px`, up = to && `${((to.y - home[3]) * s.u).toFixed(1)}px`;
  const style = hangs ? { translate: `${held.x}px ${held.y}px` }
    : to ? { translate: `${across(to.x)} 0`, transform: `translateY(${up}) scale(${to.k})`, ...(theirs && { '--nth': leads ? 0 : nth, '--ladder': across(s.phone ? LADDER : to.x), '--in': across(to.x), '--up': up, '--small': to.k }), transitionDelay: leads ? undefined : `${nth * 55}ms, ${nth * 55 + (climbs ? 0 : 90)}ms`, ...(climbs && !s.phone && { filter: `brightness(${(hears ? 0.5 : 1 - 0.11 * goes.rungs).toFixed(2)})` }) } as CSSProperties : undefined;
  return (
    <span className="scp-body" data-way={hangs ? 'held' : goes ? (hears ? 'listens' : climbs ? 'climbs' : goes.gone ? 'in' : 'up') : undefined} data-odd={climbs && (goes.rungs + goes.listens) % 2 ? '' : undefined} data-free={free ? '' : undefined} style={style} onPointerDown={free ? (e) => crew.lift(id, e) : undefined}>
      {children}
    </span>
  );
}
