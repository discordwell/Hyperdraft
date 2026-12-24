/**
 * Whose turn it is, at the same place in every game: a light along your edge of the table while it is yours, along theirs
 * while it is theirs, and at the change it goes over the table from one to the other. A board with a light of its own that
 * goes over (`data-own-light` on its root) keeps the way over to itself; the edges are lit all the same.
 */
import { useLayoutEffect, useRef } from 'react';
import { turnOf, type GameModule } from '../module';
import { usePlay } from '../here';
import type { Who } from '../types';
import type { Table } from '../useTable';
import { still } from './motion';

const GOES_MS = 620;

/** Who is lit: whose turn it is, or else who has to act, or else whoever was before. */
function useLit(table: Table, game: GameModule): { lit: Who | null; turn: Who | null } {
  const { board, over } = table, before = useRef<Who | null>(null);
  const turn = board && !over ? turnOf(board, game) : null;
  const lit = over ? null : turn ?? (table.yours || table.answers ? 'you' : table.thinking ? 'foe' : before.current);
  before.current = lit;
  return { lit, turn };
}

export function Turns() {
  const { table, game } = usePlay();
  const { lit, turn } = useLit(table, game), was = useRef(turn), way = useRef<HTMLElement>(null);
  const back = table.lookingBack;
  useLayoutEffect(() => {
    const from = was.current;
    was.current = turn;
    if (back || !turn || !from || from === turn || document.querySelector('.t-board [data-own-light]') || still()) return;
    // Both ways it leaves one edge and is gathered at the other.
    const [a, b] = turn === 'you' ? ['-70%', '150%'] : ['150%', '-70%'];
    way.current?.animate?.([{ translate: `0 ${a}`, opacity: 0 }, { opacity: 1, offset: 0.35 }, { opacity: 1, offset: 0.7 }, { translate: `0 ${b}`, opacity: 0 }], { duration: GOES_MS, easing: 'cubic-bezier(.45, .05, .35, 1)' });
  }, [turn, back]);
  return (
    <div className="t-turns" data-lit={lit ?? undefined} aria-hidden>
      <i data-side="foe" /><i data-side="you" /><b ref={way} data-to={turn ?? undefined} />
    </div>
  );
}
