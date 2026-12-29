/** The turn changes: the crane goes over to whoever has it now, with a lamp on its hook that takes over that half of the hall, and your dial turns over.
 * It was two small words in the strip (the film report, 2026-12-29). The frame says when (`t-turn`); nobody waits for any of it. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { say } from '../../audio';
import type { TurnGoes } from '../../kit/Over';
import { still } from '../../kit/motion';
import type { Who } from '../../types';
import type { Hall } from './layout';

/** Ms until the crane is over there and its lamp takes; shorter from the third time on. */
export const runsOver = ({ to, brief }: TurnGoes): number => (to === 'you' ? 350 : 250) * (brief ? 0.75 : 1);

export function useTurnGoes(then: (goes: TurnGoes) => void): void {
  const now = useRef(then);
  useLayoutEffect(() => { now.current = then; });
  useEffect(() => {
    const goes = ({ detail }: CustomEvent<TurnGoes>) => now.current(detail);
    document.addEventListener('t-turn' as never, goes as never);
    return () => document.removeEventListener('t-turn' as never, goes as never);
  }, []);
}

/** It hangs on the hook, dark on its way. Over your half it is a day; over theirs a spark of it. */
export function Lamp({ hall }: { hall: Hall }) {
  const own = useRef<HTMLDivElement>(null), all = useRef<Animation[]>([]), { s, phone } = hall;
  useTurnGoes((goes) => {
    const box = own.current, yours = goes.to === 'you';
    all.current.forEach((a) => a.cancel());
    all.current = [];
    if (!box?.animate || still()) return;
    const runs = runsOver(goes), stays = (yours ? 620 : 300) * (goes.brief ? 0.8 : 1), pan = yours ? 0.4 : -0.4, light = yours ? 1 : 0.5;
    say('chain', { gain: yours ? -3 : -6, pan: -pan * 0.5 });
    say('lamp', { after: runs / 1000, gain: yours ? 0 : -5, pan });
    const run = (sel: string, frames: Keyframe[], duration: number, delay = 0) => all.current.push(box.querySelector(sel)!.animate(frames, { duration, delay, fill: 'both' }));
    run('svg', [{ opacity: 0, translate: '0 -60%' }, { opacity: 1, translate: '0 0', offset: 0.12 }, { opacity: 1, translate: '0 0', offset: 0.86 }, { opacity: 0, translate: '0 -60%' }], runs + stays + 120);
    // A filament takes in two stabs, then it burns.
    run('i', [{ opacity: 0 }, { opacity: light, offset: 0.05 }, { opacity: 0.25 * light, offset: 0.12 }, { opacity: light, offset: 0.2 }, { opacity: light, offset: 0.55 }, { opacity: 0 }], stays, runs);
    run('b', [{ opacity: 0 }, { opacity: 1, offset: 0.05 }, { opacity: 0.3, offset: 0.12 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], stays, runs);
  });
  useEffect(() => () => all.current.forEach((a) => a.cancel()), []);
  const high = hall.bench - (phone ? 74 : 205), wide = phone ? 210 : 900 * hall.k;
  return (
    <div ref={own} className="clk-lamp" style={{ fontSize: (phone ? 0.5 : 1) * s }}>
      <i style={{ width: wide * s, height: high * s, marginLeft: (-wide * s) / 2 }} />
      <svg viewBox="-50 -10 100 62"><path d="M-7-8H7V8H-7Z" fill="#20282a" /><path d="M-13 6H13L44 40H-44Z" fill="#2f6a55" stroke="#14241f" strokeWidth="4" strokeLinejoin="round" /><path d="M-9 11H-2L-20 36H-35Z" fill="#fff6de" opacity=".32" /><path d="M-46 38H46V45H-46Z" fill="#e8dcc0" stroke="#14241f" strokeWidth="3" /></svg>
      <b />
    </div>
  );
}

const FIRST = 80, TOOTH = 45;
/** What your dial shows while it turns over: it stands at nothing until the turn is yours, then a tooth for each compute. `null`: what it has. */
export function useRollsUp(now: number, yours: boolean, calm: boolean): number | null {
  const [shown, setShown] = useState<number | null>(null), was = useRef(yours), have = useRef(now), timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  have.current = now;
  const stop = () => { timers.current.splice(0).forEach(clearTimeout); };
  const later = (ms: number, then: () => void) => timers.current.push(setTimeout(then, ms));
  useLayoutEffect(() => {
    const began = yours && !was.current;
    was.current = yours;
    if (!began || calm || still()) return;
    stop();
    setShown(0);
    later(700, () => setShown(null)); // where nobody says that the turn has changed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [yours]);
  useTurnGoes(({ to }: TurnGoes) => {
    if (calm || still()) return;
    stop();
    if (to !== 'you') return void say('dial', { gain: -3, pitch: -5, pan: 0.5 });
    const n = have.current;
    setShown(0);
    for (let i = 1; i <= n; i++) later(FIRST + TOOTH * i, () => {
      setShown(i < n ? i : null);
      say('dial', { gain: i === n ? 3 : 0, pitch: Math.min(6, i * 0.6), pan: 0.5 });
    });
    if (!n) setShown(null);
  });
  useEffect(() => stop, []);
  return shown;
}

/** Over whose half the empty crane hangs: whoever has the turn has the crane. */
export function useCraneSide(active: Who): { current: { side: 1 | -1; until: number } } {
  const at = useRef({ side: (active === 'you' ? 1 : -1) as 1 | -1, until: 0 });
  useTurnGoes((goes) => { at.current = { side: goes.to === 'you' ? 1 : -1, until: performance.now() + runsOver(goes) + 250 }; });
  useEffect(() => { // looked back, or taken up in the middle: nobody says it
    const timer = setTimeout(() => { at.current.side = active === 'you' ? 1 : -1; }, 900);
    return () => clearTimeout(timer);
  }, [active]);
  return at;
}
