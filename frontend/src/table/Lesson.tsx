/** A game's first lesson over its board (`lesson-steps.ts`): the slip under the strip says the one thing to do, and only that is lit. */
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { doorOf } from '../routes';
import { sayAfterAll } from './audio';
import { Here, usePlay, type Play } from './here';
import { spotsOf } from './kit/acting';
import { follow, THEIRS, type Lesson, type Now } from './lesson-steps';
import type { Move } from './types';

const SMALLEST = 12.5; // px, of its letters
const LAST_MS = 2600; // the last step has been seen to happen, and its sentence is still there
const CLOSING = 'That was the tutorial.'; // the two buttons beside it say the rest

/** Where it stands. Looking back at an earlier step does not turn it back. */
function useLesson(lesson: Lesson | null): Now | null {
  const { game, table: { steps, step, moves, lookingBack } } = usePlay();
  const last = useRef<Now | null>(null);
  const now = useMemo(() => (lesson && step && !lookingBack ? follow(lesson, steps.slice(0, step.n + 1), moves, game.endMove) : null), [lesson, steps, step, moves, lookingBack, game]);
  if (now || !lesson) last.current = now;
  return last.current;
}

export function LessonSlip({ lesson, onOver }: { lesson: Lesson; onOver: () => void }) {
  const { table, game, board } = usePlay();
  const now = useLesson(lesson);
  // While your move is on its way the sentence stays, and is ticked once what it asked for has been seen. It is gone with the first thing they do.
  const told = useRef({ done: -1, say: '' });
  const theirs = table.step?.by === 'foe' && (game.whose ? game.whose(board) : board.active) === 'foe';
  if (now && !now.over && (now.moves.length || table.yours)) told.current = { done: now.done, say: now.say };
  else if (now && theirs && !now.over) told.current = { done: now.done, say: THEIRS };
  const { say } = told.current, ticked = !!now && now.done > told.current.done && say !== '';
  const all = lesson.steps.length, over = !!now?.over || !!table.over, whole = now?.done === all;
  const leave = useRef(onOver);
  leave.current = onOver;
  // It says that it is over, and how one gets to a match of one's own: slip and "Skip" were gone all at once, and one stood in the middle of a match (SCP, 2026-12-29).
  // So also when it has left somebody to their own way with a step still open: had one done something wrong? (Nine Fires, 2026-12-29)
  const [ended, end] = useState(false), closes = over && !table.over;
  useEffect(() => {
    if (!over) return end(false);
    const timer = setTimeout(() => (closes ? end(true) : leave.current()), closes && whole ? LAST_MS : 0);
    return () => clearTimeout(timer);
  }, [over, closes]);
  if (ended && closes) {
    return (
      <Slip done={now?.done ?? all} of={all} say={CLOSING} ticked={false} onOver={onOver} ways={(
        <>
          <button type="button" className="t-button" onClick={onOver}>Play on</button>
          <Link className="t-button" to={doorOf(game.id)} onClick={onOver}>New match</Link>
        </>
      )} />
    );
  }
  return <Slip done={now ? now.done : null} of={all} say={say} ticked={ticked} onOver={onOver}>{now && <Breath moves={now.moves} />}</Slip>;
}

/** The slip is as high as it is: a sentence with a long name in it is written smaller, and does not hang over the board (on a phone; Yu-Gi-Oh!, Cats, 2026-12-24). */
const fits = (p: HTMLParagraphElement | null) => {
  if (!p) return;
  const room = p.parentElement!.clientHeight;
  for (let size = parseFloat(getComputedStyle(p).fontSize); size > SMALLEST && p.offsetTop + p.offsetHeight > room; size -= 0.5) p.style.fontSize = `${size - 0.5}px`;
};

/** The slip itself: how far it has come, the sentence, and the way out of it. */
export function Slip({ done, of, say, ticked, onOver, ways, children }: {
  /** Of the steps, those that are done. Null: nobody knows. `of` 0: it is one sentence by itself. */
  done: number | null; of: number; say: string;
  /** What it says has been done. */
  ticked: boolean; onOver: () => void;
  /** Two buttons in place of "Skip", once there is nothing left to skip: children of the slip itself, as a game's dress has it (`.t-lesson > .t-button`). */
  ways?: ReactNode; children?: ReactNode;
}) {
  const heard = useRef({ done, off: () => {} });
  useEffect(() => {
    const was = heard.current.done;
    heard.current.done = done;
    if (done === was) return;
    heard.current.off(); // the one before it, which waited for its card, or the step was taken back
    if (done !== null && was !== null && done > was) heard.current.off = sayAfterAll('learnt');
  }, [done]);
  return (
    <aside className="t-lesson" aria-label="Tutorial" data-ticked={ticked ? '' : undefined} data-ends={ways ? '' : undefined}>
      {of > 0 && (
        <span className="t-lesson-steps" role="img" aria-label={`Step ${Math.min((done ?? 0) + 1, of)} of ${of}`}>
          {Array.from({ length: of }, (_, i) => <i key={i} data-is={i < (done ?? 0) ? 'done' : i === done ? 'now' : undefined} />)}
        </span>
      )}
      <p key={say} ref={fits} aria-live="polite">{say}</p>
      {ways ?? <button type="button" className="t-button" onClick={onOver}>Skip</button>}
      {children}
    </aside>
  );
}

const named = (attribute: string, value: string) => `[data-${attribute}=${JSON.stringify(value)}]`;

/**
 * What is to be touched now breathes: what the move begins at and its button, if it has one, then where it goes. A board whose things must not be scaled
 * lets something of its own on them move instead, with `animation-play-state: var(--t-lesson, paused)`.
 */
function Breath({ moves }: { moves: readonly Move[] }) {
  const { hold, marked, sent, table } = usePlay();
  if (sent || !table.yours) return null;
  const held = hold?.source ?? null, own = held === null ? [] : moves.filter((m) => m.source === held && hold!.picked.every((p, i) => spotsOf(m)[i] === p));
  if (held !== null && !own.length) return null; // another move is being made
  const next = (m: Move) => {
    const spot = spotsOf(m)[hold?.picked.length ?? 0];
    return spot === undefined ? named('move', m.id) : spot.startsWith('thing:') ? named('thing', spot.slice('thing:'.length)) : named('place', spot.slice('place:'.length));
  };
  const at = held !== null ? own.map(next) : marked && moves.includes(marked) ? [named('move', marked.id), '.t-end'] : moves.flatMap((m) => (m.source === null ? [next(m)] : [named('thing', m.source), named('move', m.id)]));
  const all = [...new Set(at)].map((s) => `.t-play ${s}:not([data-ghost], [data-raised], [data-move] *)`).join(',');
  return <style>{`@media (prefers-reduced-motion: no-preference) { ${all} { --t-lesson: running; animation: t-lesson 1.7s ease-in-out infinite; } }`}</style>;
}

/** The board under a lesson: of what can be used, only the card that the step means has the game's light. Everything else can still be used. */
export function Taught({ lesson, children }: { lesson: Lesson | null; children: ReactNode }) {
  const play = usePlay();
  const now = useLesson(lesson);
  const taught = useMemo<Play>(() => {
    const moves = now?.moves ?? [];
    if (!moves.length || play.hold || moves.every((m) => m.source === null && !m.targets.length)) return play; // "end your turn" says nothing against what can still be used
    const meant = new Set(moves.flatMap((m) => m.source ?? m.targets));
    return {
      ...play,
      standing: (id) => {
        const is = play.standing(id);
        return (is === 'use' || is === 'spot') && !meant.has(id) ? null : is;
      },
    };
  }, [play, now]);
  return <Here.Provider value={taught}>{children}</Here.Provider>;
}
