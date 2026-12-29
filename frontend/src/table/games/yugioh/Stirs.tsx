/** While the other side makes up its mind about your attack its face-down cards stir in their hollows and light comes out from under them.
 *  Then one of them comes up, or all lie still (wait.ts). */
import { useEffect, useRef } from 'react';
import { usePlay } from '../../kit';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { NOBODY } from './Field';
import { dust, footOf } from './grit';
import { panOf, useCourt } from './Slab';
import { lying, useWait } from './wait';
import type { DuelBoard } from './types';

/** How often they stir, as a part of the pace, and how long after one another, in ms. */
const ROUND = 0.33, APART = 70;
const FALLS = 90;
/** As long as nobody would notice that they are asked, nothing stirs: only where it really takes them time, ms. */
const BREATH = 240;

/** A stone that something moves under: its near edge comes up, rattles and drops. `much`: 1 the most there is. */
const rattle = (much: number, s: number): Keyframe[] => [0, -1, 0.9, -0.8, 0.6, -0.5, 0].map((turn, i, all) => {
  const up = i === 0 || i === all.length - 1 ? 0 : much * (1 - i * 0.06);
  return { rotate: `${(turn * 3 * much).toFixed(2)}deg`, translate: `0 ${(-14 * up * s).toFixed(1)}px`, scale: `1 ${(1 - 0.13 * up).toFixed(3)}`, transformOrigin: '50% 0' };
});

export function Stirs() {
  const court = useCourt(), { board, table, el } = usePlay<DuelBoard>(), wait = useWait(), side = wait?.side ?? 'foe', ids = lying(board, side), pace = table.pace;
  /** Where nothing lies face-down it can only come out of the hand. */
  const stones = () => (ids.length ? ids.flatMap((id) => el(`thing:${id}`)?.querySelector<HTMLElement>('.yg-body') ?? []) : [...document.querySelectorAll<HTMLElement>(side === 'foe' ? '.yg-theirs-card' : '.yg-hand .t-hand-card')]);
  const stir = (much: number, ms: number) => stones().map((at, i) => {
    if (i < 3) say('stirs', { after: (i * APART) / 1000, gain: -9 + much * 9 - i * 2.5, pan: panOf(court, footOf(at)?.x ?? 0), theirs: side === 'foe' });
    return still() || typeof at.animate !== 'function' ? null : at.animate(rattle(much, court.s), { duration: ms, delay: i * APART });
  });
  const waits = wait && !wait.decided ? `${board.moment!.cards?.[0]}>${board.moment!.target}` : null;
  const stirred = useRef(false);
  useEffect(() => {
    stirred.current = false;
    if (!waits) return;
    let n = 0, moves: (Animation | null)[] = [], next: ReturnType<typeof setTimeout>;
    const round = () => {
      stirred.current = true;
      moves = stir(Math.min(1, 0.45 + n++ * 0.28), pace * ROUND * 0.8);
      next = setTimeout(round, pace * ROUND);
    };
    next = setTimeout(round, BREATH);
    return () => {
      clearTimeout(next);
      moves.forEach((m) => m?.cancel());
    };
  }, [waits]); // eslint-disable-line react-hooks/exhaustive-deps
  // They lie still: all of them come down at once, and it is quiet for a moment before the blow.
  useEffect(() => {
    if (!wait?.decided || !stirred.current) return;
    const fall = stones().filter((at) => !wait.by || !at.closest(`[data-thing="${wait.by}"]`));
    fall.slice(0, 3).forEach((at, i) => say('lies', { after: (FALLS - 10 + i * 22) / 1000, gain: -i * 4, pan: panOf(court, footOf(at)?.x ?? 0), theirs: side === 'foe' }));
    if (still()) return;
    for (const at of fall) if (typeof at.animate === 'function') at.animate(rattle(1, court.s).slice(-2), { duration: FALLS, easing: 'cubic-bezier(.5, 0, 1, .6)' });
    const down = setTimeout(() => ids.length && fall.forEach((at) => dust(footOf(at), 0.05)), FALLS);
    return () => clearTimeout(down);
  }, [wait?.decided]); // eslint-disable-line react-hooks/exhaustive-deps
  // You have summoned or played something: nothing stops for them, but they have seen it.
  const { step } = table, asks = step?.by === 'you' && !table.lookingBack && !table.over ? step.board.moment : null, seen = asks?.asked === 'foe' && ['summon', 'play'].includes(asks.kind) ? step!.n : null;
  const told = useRef(seen);
  useEffect(() => {
    if (seen !== null && seen !== told.current && ids.length) stir(0.4, 300);
    told.current = seen;
  }, [seen]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="yg-hush" data-on={waits ? '' : undefined} aria-hidden style={{ background: `radial-gradient(78% 30% at 50% ${court.project(0, 0, court.back(side, 0, NOBODY, true).z)[1].toFixed(0)}px, transparent 30%, rgb(16 14 44 / .55))` }} />;
}
