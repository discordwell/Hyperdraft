/** The cards you know on top of a library lie on it face up for you, the next one in front, until they are drawn or it is shuffled. The page
 *  had them only while it asked what to do with them, and whoever had left one there had to remember it (2026-12-24). */
import { useRef, type CSSProperties } from 'react';
import { usePlay } from '../kit';
import type { Who } from '../types';
import type { MagicBoard } from './shape';

/** So many are laid out: what comes later than that is not worth the room. */
const MOST = 3;
const NTH: Readonly<Record<Who, readonly string[]>> = {
  you: ['You draw this next.', 'You draw this after the next one.', 'You draw this third.'],
  foe: ['They draw this next.', 'They draw this after the next one.', 'They draw this third.'],
};

/** By name, for whoever cannot see the pile: "Your library, next Island, then Opt". */
export const knownBy = (board: MagicBoard, who: Who, label: string): string =>
  (board[who].top ?? []).slice(0, MOST).reduce((said, id, i) => `${said}, ${i ? 'then' : 'next'} ${board.cards[id]?.name}`, label);

export function Known({ who }: { who: Who }) {
  const { board, table, game, look } = usePlay<MagicBoard>(), { Face } = game, was = useRef<string[]>([]);
  const asked = new Set(table.moves.flatMap((m) => (m.kind === 'choose' || m.kind === 'mark' ? m.targets : [])));
  // While they are asked about they lie in the middle, and here once that is settled.
  if (!table.busy) was.current = (board[who].top ?? []).some((id) => asked.has(id)) ? [] : (board[who].top ?? []).slice(0, MOST);
  const top = was.current.filter((id) => board.cards[id]);
  if (!top.length) return null;
  return (
    <span className="mx-known" data-who={who} data-n={top.length}>
      {top.map((id, i) => (
        <span key={id} data-look={id} data-lies-open={who === 'you' ? id : undefined} style={{ '--nth': i, zIndex: MOST - i } as CSSProperties} onClick={(e) => { e.stopPropagation(); look(id, true, e.currentTarget); }}>
          <span data-say={NTH[who][i]}><Face id={id} card={board.cards[id]} size="tiny" /></span>
        </span>
      ))}
    </span>
  );
}
