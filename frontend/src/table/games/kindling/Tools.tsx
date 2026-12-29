/** The bell and the spool: End turn and Undo. While a strike is aimed the bell stirs, for it rings as soon as the strike is let go. */
import { useEffect, useRef, useState } from 'react';
import { Controls, usePlay } from '../../kit';
import { read, write } from '../../memory';
import { underLights, usePlan } from './layout';
import { Bell, PawSign, Spool } from './signs';
import type { Who } from '../../types';
import type { KinBoard } from './types';

const BELL = 'The bell ends your turn, once you have answered what you are asked.';
const STRIKE = 'Attacking ends your turn.'; // the lead's words, 2026-12-24
const RESTS_MS = 600; // whoever strikes at once is told by the bell, and whoever waits there reads it too
const REST = 4; // px
const STRUCK = 'hyperdraft:table:kindling-struck', KNOWS = 3; // how often they have struck; after that the bell alone says it, for the words lay across the enemy at every blow (2026-12-24)

export function Tools() {
  const { aimed, hold, board, sent, make } = usePlay<KinBoard>(), strikes = aimed?.kind === 'attack', takes = aimed?.kind === 'take' && !sent ? aimed : null;
  return (
    <div className="kin-tools" data-say={strikes ? STRIKE : undefined} style={{ top: underLights(usePlan()) }}>
      {/* "Put back" is as large as the bell and what is about it: a card let go a finger's breadth over it was played (a new player on a phone, 2026-12-29). */}
      {hold?.source && board.you.hand?.includes(hold.source) && <i className="kin-tool-room" data-hand="" />}
      {/* The bell takes the one that is raised, as it answers every other question; the press leaves the focus with that one, or it is let go. */}
      <Controls>{takes && <button type="button" className="t-button t-end" onMouseDown={(e) => e.preventDefault()} onClick={() => make(takes)}>Take</button>}</Controls>
      <StrikeSays />
      <StillOpen />
      <i className="kin-tool-pictures" aria-hidden><Spool /><span className="kin-rings" title={strikes ? undefined : BELL}><Bell /></span></i>
    </div>
  );
}

/** Over the bell that ends the turn: a blow that is still open, for a player rang with one that would have won (2026-12-29). With nothing left of the turn the bell shines.
 * A match and a cup stood there too, for feeding and growing; a new player asked what they were (2026-12-29): the match lies on the table, and who can grow has it over the shadow. */
function StillOpen() {
  const { table, board, hold, sent } = usePlay<KinBoard>(), can = (kind: string) => table.moves.find((m) => m.kind === kind && !m.why_not);
  if (hold || sent || !can('end_turn')) return null;
  const strikes = can('attack'), nobody = !board.you.front && can('lay'); // the bell would cost a candle: it shone there with the last one burning
  return (
    <span className="kin-still" data-none={strikes || nobody || can('feed') || can('grow') ? undefined : ''}>
      {strikes && <i data-say={`${board.cards[strikes.source ?? '']?.name} can still attack.`}><PawSign /></i>}
    </span>
  );
}

/** Whose turn begins, on a slip that swings down from the rail and up again (the frame says when, and for how long). */
export function TurnSign({ to, words, ms }: { to: Who; words: string; ms: number }) {
  return words ? <div className="kin-turn-sign" data-to={to} style={{ animationDuration: `${ms}ms` }} aria-live="polite"><span>{words}</span></div> : null;
}

/** What a strike does besides, for whoever waits with it, the first times: it stands over the bell, which rings then. On the enemy it lay across whom one was about to strike. */
export function StrikeSays() {
  const { aimed, by, pointer, table: { step, page } } = usePlay(), waits = aimed?.kind === 'attack' && by !== 'tap' && read(STRUCK, 0) < KNOWS;
  const seen = useRef(step?.n ?? 0);
  useEffect(() => {
    if (!step || step.n <= seen.current) return;
    seen.current = step.n;
    if (step.kind === 'attack' && step.by === 'you' && !page?.watch) write(STRUCK, read(STRUCK, 0) + 1);
  }, [step, page]);
  const [told, tells] = useState(false);
  useEffect(() => {
    if (!waits) return;
    let from = { ...pointer.current }, timer = setTimeout(() => tells(true), RESTS_MS);
    const move = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - from.x, e.clientY - from.y) <= REST) return;
      from = { ...from, x: e.clientX, y: e.clientY };
      clearTimeout(timer);
      timer = setTimeout(() => tells(true), RESTS_MS);
    };
    window.addEventListener('pointermove', move);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointermove', move);
      tells(false);
    };
  }, [waits, pointer]);
  return <b className="kin-says" role="status" hidden={!told}>{told && STRIKE}</b>;
}
