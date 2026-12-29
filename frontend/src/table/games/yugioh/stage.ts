/** Who is struck at comes out into the middle of its own side: the life that an attack goes at stands there, large, for as long as that lasts, and goes
 *  home once what was taken has been read. At the edge it was hit half out of the picture (29 December 2026). */
import { useEffect, useMemo, useRef, useState } from 'react';
import { usePlay } from '../../kit';
import { NOBODY, useFight } from './Field';
import type { Block, Court } from './layout';
import { ends as lastPage } from './Ruin';
import type { DuelBoard, Side } from './types';

/** How long it stays after a blow, and after one who only looked, in ms. */
const READ = 1100, LOOKED = 160;
/** So long before the last page. */
const CLEARS = 330;
const other = (side: Side): Side => (side === 'you' ? 'foe' : 'you');

/** Whose life this blow ends; null for any other. */
export const endsWith = (beat: unknown, board: DuelBoard, by: Side): Side | null => {
  const { what, last, to_target: took = 0, loser = null } = (beat ?? {}) as { what?: string; last?: boolean; to_target?: number; loser?: Side | null };
  if (what === 'burn') return loser;
  return what !== 'clash' || !last ? null : took >= board[other(by)].life ? other(by) : by;
};

/** The middle of its row of monsters, or what is free beside that; none, and it stays at home. `asked`: the question lies to the right of it. `last`: beside whoever stands over the court then. */
function placeOf(court: Court, side: Side, row: readonly (string | null)[], last: boolean, asked: boolean): Block | null {
  const { z, d } = court.monster(side, 0, NOBODY, 'atk', 0), way = side === 'foe' ? 1 : -1;
  if (last) return court.phone ? { x: 0, y: 0, z, w: 470, h: 0, d: 190 } : { x: way * 340, y: 0, z: z * 0.86, w: 500, h: 0, d: 216 };
  if (row.every((id) => id === null)) return { x: asked && !court.phone ? -238 : 0, y: 0, z, w: court.phone ? 400 : asked ? 380 : 420, h: 0, d: Math.min(182, d * 0.9) };
  const free = court.phone ? [] : court.pits(side, 'monsters', row).filter((_, i) => !row[i]).sort((a, b) => Math.abs(a.x) - Math.abs(b.x));
  return free.length ? { ...free[0], w: 224, d: 100 } : null;
}

/** The court as it is now: with a life in the middle, or as it was laid out. */
export function useStaged(home: Court): Court {
  const { board, hold, open, table } = usePlay<DuelBoard>(), fight = useFight(), by: Side = fight && board.foe.monsters.includes(fight.a) ? 'foe' : 'you';
  const ends = endsWith(table.beat, board, by), aims = !!hold?.source && board.you.monsters.includes(hold.source) && open('place:foe');
  const now = ends ?? (fight ? (fight.t ? null : other(by)) : aims ? 'foe' : null), [stood, stand] = useState<{ side: Side; last: boolean } | null>(null), fought = useRef(false);
  if (now && (stood?.side !== now || (ends && !stood.last))) stand({ side: now, last: !!ends });
  if (fight && !table.yours) fought.current = true;
  const goes = !!stood && !now && board[stood.side].life > 0, over = !!stood && !!table.over && board[stood.side].life <= 0;
  useEffect(() => {
    if (!goes) return;
    const home = setTimeout(() => { fought.current = false; stand(null); }, fought.current ? READ : LOOKED);
    return () => clearTimeout(home);
  }, [goes]);
  // The last page has the middle for itself: what is left of the number goes home before a letter is written (three pairs of eyes, 29 December 2026: the O of WON lay on the broken 0).
  useEffect(() => {
    if (!over) return;
    const home = setTimeout(stand, Math.max(0, lastPage(table.steps) - CLEARS), null);
    return () => clearTimeout(home);
  }, [over]); // eslint-disable-line react-hooks/exhaustive-deps
  const at = stood && placeOf(home, stood.side, board[stood.side].monsters, stood.last, board.moment?.asked === 'you' && !table.watching), key = at && JSON.stringify([stood.side, at]);
  return useMemo(() => {
    if (!key) return home;
    const [side, block] = JSON.parse(key) as [Side, Block];
    return { ...home, life: { ...home.life, [side]: block }, staged: side };
  }, [home, key]);
}
