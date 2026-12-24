/** Their front has fallen and they choose who comes next: everybody who may be it shifts from one foot to the other, more and more.
 *  Who it will be is not told by it: all of them do the same, for as long as it takes. */
import { useEffect } from 'react';
import { usePlay } from '../../kit';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import type { Table } from '../../useTable';
import type { KinBoard } from './types';

/** How often they stir, and how long after one another, in ms. */
const ROUND = 300, APART = 55;

/** Whoever of theirs may come forward, while they have not. */
export function mayCome(board: KinBoard, { beats, over, lookingBack }: Pick<Table<KinBoard>, 'beats' | 'over' | 'lookingBack'>): string[] {
  return board.deciding === 'promote' && board.whose === 'foe' && !beats.length && !over && !lookingBack ? board.foe.bench : [];
}

export function Chooses() {
  const { board, table, el } = usePlay<KinBoard>(), all = mayCome(board, table), who = all.join();
  useEffect(() => {
    if (!who || still()) return;
    let n = 0, moves: (Animation | undefined)[] = [], next: ReturnType<typeof setTimeout>;
    const round = () => {
      const much = Math.min(1, 0.55 + n * 0.3), turn = n++ % 2 ? -1 : 1;
      say('stirs', { gain: much * 8 - 8, pan: 0.35 });
      moves = who.split(',').map((id, i) => el(`thing:${id}`)?.querySelector('.kin-paper')?.animate?.(
        [{ translate: '0 0', rotate: '0deg', easing: 'ease-out' }, { translate: `0 ${(-16 * much).toFixed(1)}%`, rotate: `${(turn * 11 * much).toFixed(1)}deg`, offset: 0.45, easing: 'ease-in' }, { translate: '0 0', rotate: '0deg' }],
        { duration: ROUND * 0.75, delay: i * APART },
      ));
      next = setTimeout(round, ROUND);
    };
    round();
    return () => {
      clearTimeout(next);
      moves.forEach((m) => m?.cancel());
    };
  }, [who]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
