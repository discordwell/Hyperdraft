/** The bell and the spool: End turn and Undo. While a strike is aimed the bell stirs, for it rings as soon as the strike is let go. */
import { useEffect, useRef, useState } from 'react';
import { Controls, usePlay } from '../../kit';
import { read, write } from '../../memory';
import { underLights, usePlan } from './layout';
import { Bell, Spool } from './signs';
import type { Who } from '../../types';
import type { KinBoard } from './types';

const BELL = 'The bell ends your turn, once you have answered what you are asked.';
const STRIKE = 'Attacking ends your turn.'; // the lead's words, 2026-12-24
const RESTS_MS = 600; // whoever strikes at once is told by the bell, and whoever waits there reads it too
const REST = 4; // px
const STRUCK = 'hyperdraft:table:kindling-struck', KNOWS = 3; // how often they have struck; after that the bell alone says it, for the words lay across the enemy at every blow (2026-12-24)
const BESIDE = 262; // px it needs to the left of a finger, where neither that nor the number over the enemy is covered: over their bench its first letter was cut off

export function Tools() {
  const { aimed, hold, board, sent, make } = usePlay<KinBoard>(), strikes = aimed?.kind === 'attack', takes = aimed?.kind === 'take' && !sent ? aimed : null;
  return (
    <div className="kin-tools" data-say={strikes ? STRIKE : undefined} style={{ top: underLights(usePlan()) }}>
      {/* "Put back" is as large as the bell and what is about it: a card let go a finger's breadth over it was played (a new player on a phone, 2026-12-29). */}
      {hold?.source && board.you.hand?.includes(hold.source) && <i className="kin-tool-room" data-hand="" />}
      {/* The bell takes the one that is raised, as it answers every other question; the press leaves the focus with that one, or it is let go. */}
      <Controls>{takes && <button type="button" className="t-button t-end" onMouseDown={(e) => e.preventDefault()} onClick={() => make(takes)}>Take</button>}</Controls>
      <i className="kin-tool-pictures" aria-hidden><Spool /><span className="kin-rings" title={strikes ? undefined : BELL}><Bell /></span></i>
    </div>
  );
}

/** Whose turn begins, on a slip that swings down from the rail and up again (the frame says when, and for how long). */
export function TurnSign({ to, words, ms }: { to: Who; words: string; ms: number }) {
  return words ? <div className="kin-turn-sign" data-to={to} style={{ animationDuration: `${ms}ms` }} aria-live="polite"><span>{words}</span></div> : null;
}

/** What a strike does besides, under a pointer that rests with it, or a held finger. */
export function StrikeSays() {
  const { aimed, by, pointer, table: { step, page } } = usePlay(), waits = aimed?.kind === 'attack' && by !== 'tap' && read(STRUCK, 0) < KNOWS, own = useRef<HTMLElement>(null);
  const seen = useRef(step?.n ?? 0);
  useEffect(() => {
    if (!step || step.n <= seen.current) return;
    seen.current = step.n;
    if (step.kind === 'attack' && step.by === 'you' && !page?.watch) write(STRUCK, read(STRUCK, 0) + 1);
  }, [step, page]);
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
