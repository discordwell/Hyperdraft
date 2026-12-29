/** What a card keeps in exile looks out from under it, and is read there as what it is. The card that lay in exile said who held it, and who
 *  held it said nothing (2026-12-24). */
import type { CSSProperties } from 'react';
import { usePlay } from '../kit';
import type { MagicBoard } from './shape';

/** So many look out; of more, how many there are. */
const MOST = 2;

export function Under({ of }: { of: string }) {
  const { board, game, look } = usePlay<MagicBoard>(), { Face } = game, held = (board.cards[of]?.held ?? []).filter((id) => board.cards[id]);
  if (!held.length) return null;
  return (
    <span className="mx-under">
      {held.slice(-MOST).map((id, i) => <span key={id} data-look={id} data-lies-open={id /* from here it goes home to a hand once its keeper has fallen */} data-own-touch="" style={{ '--nth': i } as CSSProperties} onClick={(e) => { e.stopPropagation(); look(id, true, e.currentTarget); }}><Face id={id} card={board.cards[id]} size="tiny" /></span>)}
      {held.length > MOST && <b data-say={`${held.length} cards lie in exile with it.`}>{held.length}</b>}
    </span>
  );
}
