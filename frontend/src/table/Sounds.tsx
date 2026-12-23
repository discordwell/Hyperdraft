/** Lets the match be heard: it watches what is shown and draws nothing. */
import { useEffect, useRef } from 'react';
import { enter, leave, say, soundsOf, type Cue, type Moment } from './audio';
import { heardFirst, heardIn } from './heard';
import { usePlay } from './here';
import { listen, play, SOUNDS, type Sound } from './sound';
import type { Beat, Board } from './types';

/** What a move does is heard this long after the move, where both are shown at once. */
const THEN = 0.18;

function letHear({ voice, ...cue }: Cue, theirs: boolean): void {
  if (!say(voice, { ...cue, theirs }) && (SOUNDS as readonly string[]).includes(voice)) play(voice as Sound, { theirs, after: cue.after });
}

export function Sounds() {
  const { table, board, game } = usePlay();
  const { step, coming, beat, lookingBack, over } = table;
  const was = useRef<{ n: number; board: Board; beat: Beat | null; lookingBack: boolean } | null>(null);
  const ended = useRef(over !== null); // one that was over when it was opened ends without a sound
  useEffect(listen, []);

  useEffect(() => {
    if (!lookingBack) enter(game.id, over ? { page: 'end', board, won: over.won } : { page: 'match', board });
  }, [game.id, board, over, lookingBack]);
  useEffect(() => () => leave(game.id), [game.id]);

  useEffect(() => {
    const acting = coming ?? step;
    if (!acting) return;
    const prev = was.current;
    was.current = { n: acting.n, board, beat, lookingBack };
    // Only what follows from what was on the screen: not looking back, nor several steps at once, nor a move taken back.
    if (!prev || lookingBack || prev.lookingBack || acting.undoes !== null || acting.n < prev.n || acting.n > prev.n + 1) return;
    const theirs = acting.by === 'foe';
    const hear = (moment: Omit<Moment, 'step' | 'theirs'>) => {
      let own: Cue[] | null | undefined;
      try {
        own = soundsOf(game.id)?.hears?.({ ...moment, step: acting, theirs });
      } catch { /* a board it did not expect: as the frame reads it */ }
      for (const cue of own === undefined ? moment.usual : own ?? []) letHear(cue, theirs);
    };
    const first = acting.n > prev.n ? heardFirst(acting, prev.board) : null;
    if (acting.n > prev.n) hear({ is: 'move', beat: null, before: prev.board, after: acting.board, usual: first ? [{ voice: first }] : [] });
    if (board === prev.board && beat === prev.beat) return;
    const begun = acting.n === prev.n && prev.beat !== null;
    const usual = heardIn(prev.board, board, acting, beat, begun, game.dies).map(({ sound, after }) => ({ voice: sound, after: first ? after + THEN : after }));
    hear({ is: 'beat', beat, before: prev.board, after: board, usual });
  }, [step, coming, board, beat, lookingBack, game]);

  useEffect(() => {
    if (!over || ended.current) return;
    ended.current = true;
    if (over.won !== null) letHear({ voice: over.won ? 'win' : 'loss', after: 0.5 }, false);
  }, [over]);
  return null;
}
