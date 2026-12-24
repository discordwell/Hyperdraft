/** The bell and the spool: End turn and Undo. While a strike is aimed the bell stirs, for it rings as soon as the strike is let go. */
import { useEffect, useRef, useState } from 'react';
import { Controls, usePlay } from '../../kit';
import { underLights, usePlan } from './layout';
import { Bell, Spool } from './signs';

const BELL = 'The bell ends your turn, once you have answered what you are asked.';
const STRIKE = 'Attacking ends your turn.'; // the lead's words, 2026-12-24
const RESTS_MS = 600; // whoever strikes at once is told by the bell, and whoever waits there reads it too
const REST = 4; // px
const BESIDE = 236; // px it needs to the left of a finger, where neither that nor the number over the enemy is covered

export function Tools() {
  const { aimed } = usePlay(), strikes = aimed?.kind === 'attack';
  return (
    <div className="kin-tools" data-say={strikes ? STRIKE : undefined} style={{ top: underLights(usePlan()) }}>
      <Controls />
      <i className="kin-tool-pictures" aria-hidden><Spool /><span className="kin-rings" title={strikes ? undefined : BELL}><Bell /></span></i>
    </div>
  );
}

/** What a strike does besides, under a pointer that rests with it, or a held finger. */
export function StrikeSays() {
  const { aimed, by, pointer } = usePlay(), waits = aimed?.kind === 'attack' && by !== 'tap', own = useRef<HTMLElement>(null);
  const [at, setAt] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!waits) return;
    let from = { ...pointer.current }, timer: ReturnType<typeof setTimeout>;
    const rest = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const room = own.current!.parentElement!.getBoundingClientRect();
        setAt({ x: from.touch ? Math.max(BESIDE, from.x - room.left) : from.x - room.left, y: from.y - room.top });
      }, RESTS_MS);
    };
    const move = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - from.x, e.clientY - from.y) <= REST) return;
      from = { x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse' };
      setAt(null);
      rest();
    };
    rest();
    window.addEventListener('pointermove', move);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointermove', move);
      setAt(null);
    };
  }, [waits, pointer]);
  return <b ref={own} className="kin-says" role="status" data-touch={pointer.current.touch ? '' : undefined} hidden={!at} style={at ? { left: at.x, top: at.y } : undefined}>{at && STRIKE}</b>;
}
