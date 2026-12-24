/** They may answer your attack. Nobody but they know whether they can, so whatever is drawn of it, and for how long, hangs on what
 *  is known to both: that they are asked, and which cards lie face-down there. */
import { usePlay } from '../../kit';
import type { Table } from '../../useTable';
import type { DuelBoard, Side } from './types';

export interface Wait {
  /** Whose answer it is. */
  side: Side;
  /** They have made up their minds. */
  decided: boolean;
  /** The card that answers. Null: none does, or nobody knows yet. */
  by: string | null;
}

/** Whether an attack is held up by the other side's answer. A question to the person themselves is asked in words (`Question`). */
export function waitOf(board: DuelBoard, { coming, beats, lookingBack, over, page }: Pick<Table<DuelBoard>, 'coming' | 'beats' | 'lookingBack' | 'over' | 'page'>): Wait | null {
  const m = board.moment;
  if (m?.kind !== 'attack' || !m.asked || (m.asked === 'you' && !page?.watch) || board.chain.length || lookingBack || over) return null;
  if (coming?.by !== m.asked) return { side: m.asked, decided: false, by: null };
  return beats.length ? null : { side: m.asked, decided: true, by: coming.kind === 'answer' ? coming.source : null };
}

export function useWait(): Wait | null {
  const { board, table } = usePlay<DuelBoard>();
  return waitOf(board, table);
}

/** What stirs: every face-down card that has lain there since before this turn. */
export const lying = (board: DuelBoard, side: Side): string[] => board[side].backs.filter((id): id is string => id !== null && !board.cards[id]?.up && !!board.cards[id]?.live);

/** What one of them does: it stirs, falls back into its hollow, or comes up. */
export const stirOf = (board: DuelBoard, wait: Wait | null, id: string): 'stirs' | 'lies' | 'springs' | undefined =>
  (!wait || !lying(board, wait.side).includes(id) ? undefined : !wait.decided ? 'stirs' : wait.by === id ? 'springs' : 'lies');
