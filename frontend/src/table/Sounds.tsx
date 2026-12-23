/** Lets the match be heard: it watches what is shown and draws nothing. */
import { useEffect, useRef } from 'react';
import { heardFirst, heardIn } from './heard';
import { usePlay } from './here';
import { listen, play } from './sound';
import type { Beat, Board } from './types';

/** What a move does is heard this long after the move, where both are shown at once. */
const THEN = 0.18;

export function Sounds() {
  const { table, board, game } = usePlay();
  const { step, coming, beat, lookingBack, over } = table;
  const was = useRef<{ n: number; board: Board; beat: Beat | null; lookingBack: boolean } | null>(null);
  const ended = useRef(over !== null); // one that was over when it was opened ends without a sound
  useEffect(listen, []);

  useEffect(() => {
    const acting = coming ?? step;
    if (!acting) return;
    const prev = was.current;
    was.current = { n: acting.n, board, beat, lookingBack };
    // Only what follows from what was on the screen: not looking back, nor several steps at once, nor a move taken back.
    if (!prev || lookingBack || prev.lookingBack || acting.undoes !== null || acting.n < prev.n || acting.n > prev.n + 1) return;
    const theirs = acting.by === 'foe';
    const first = acting.n > prev.n ? heardFirst(acting, prev.board) : null;
    if (first) play(first, { theirs });
    if (board === prev.board && beat === prev.beat) return;
    const begun = acting.n === prev.n && prev.beat !== null;
    for (const { sound, after } of heardIn(prev.board, board, acting, beat, begun, game.dies)) play(sound, { theirs, after: first ? after + THEN : after });
  }, [step, coming, board, beat, lookingBack, game]);

  useEffect(() => {
    if (!over || ended.current) return;
    ended.current = true;
    if (over.won !== null) play(over.won ? 'win' : 'loss', { after: 0.5 });
  }, [over]);
  return null;
}
