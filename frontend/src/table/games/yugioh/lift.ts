/** What lifts a whole row, or lets it sink again: a card that raises others comes, goes, or counts one more of them. The light goes from it along
 *  the row, and each number changes as it is reached. When and in which order, without a page. */
import type { Step } from '../../types';
import { SIDES, type Card, type DuelBoard, type Side } from './types';

/** One row of monsters that go up or down together. */
export interface Lift {
  side: Side;
  up: boolean;
  /** The cards that do it. */
  by: string[];
  ids: string[];
  /** It has only just come, or gone; else it lay there before and after, and does so again for one more. */
  first: boolean;
}

const strikes = (card: Card | undefined): card is Card & { atk: number } => card?.stands === 'atk' && !card.hidden && typeof card.atk === 'number';
const lies = (board: DuelBoard, id: string) => SIDES.some((s) => board[s].monsters.includes(id) || board[s].backs.includes(id) || board[s].field === id);

/** The monsters whose attack is another now, by what has done it. One alone, and by no card that raises others, is no row. */
export function liftsOf(was: DuelBoard, now: DuelBoard): Lift[] {
  if (was === now || was.cards === now.cards) return [];
  return SIDES.flatMap((side) => {
    const moved = now[side].monsters.flatMap((id) => {
      const a = id !== null && was[side].monsters.includes(id) ? was.cards[id] : undefined, b = id === null ? undefined : now.cards[id];
      return strikes(a) && strikes(b) && a.atk !== b.atk ? [{ id: id!, up: b.atk > a.atk, by: [...new Set([...(a.raised_by ?? []), ...(b.raised_by ?? [])])] }] : [];
    });
    return [true, false].flatMap((up) => {
      const row = moved.filter((m) => m.up === up), all = [...new Set(row.flatMap((m) => m.by))], came = all.filter((id) => lies(was, id) !== lies(now, id));
      if (!all.length && row.length < 2) return [];
      return row.length ? [{ side, up, by: came.length ? came : all, ids: row.map((m) => m.id), first: came.length > 0 || !all.length }] : [];
    });
  });
}

/** From the card to the first of the row, from each to the next, and from the first to the last at most, in ms. What does it again is quicker. */
const LEAVES = { first: 140, again: 150 }, EVERY = { first: 120, again: 65 }, ROW = 300;
/** When each of `n` is reached. */
export const reachedAt = ({ first }: Pick<Lift, 'first'>, n: number): number[] => {
  const [leaves, every] = first ? [LEAVES.first, EVERY.first] : [LEAVES.again, EVERY.again];
  return Array.from({ length: n }, (_, i) => leaves + i * Math.min(every, ROW / (n - 1)));
};

/** Theirs is seen before they go on: a part of the pace. */
export function lifting({ by, board }: Pick<Step<DuelBoard>, 'by' | 'board'>, before: DuelBoard): number {
  if (by !== 'foe') return 0;
  return Math.max(0, ...liftsOf(before, board).map((l) => (l.first ? Math.min(0.38, 0.2 + 0.06 * l.ids.length) : 0.12)));
}
