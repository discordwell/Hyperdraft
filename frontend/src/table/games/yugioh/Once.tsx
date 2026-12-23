/** What nobody would guess is said the first time it is so, over the button that ends the turn, and goes: once a match. */
import { useEffect, useState } from 'react';
import { usePlay } from '../../kit';
import { useCourt } from './Slab';
import type { DuelBoard } from './types';

/** Two short lines, for somebody whose eyes are on the card just laid. */
const STANDS_MS = 6000;

/** What their monsters can take next turn is all you have left. */
export const finishes = ({ you }: DuelBoard): boolean => you.can_lose >= you.life;

export function SaidOnce() {
  const { board, table } = usePlay<DuelBoard>(), court = useCourt(), [is, setIs] = useState<'to come' | 'said' | 'gone'>('to come');
  const now = table.yours && board.active === 'you' && !finishes(board) && board.you.backs.some((id) => id !== null && !board.cards[id]?.up);
  useEffect(() => {
    if (now) setIs((was) => (was === 'to come' ? 'said' : was));
  }, [now]);
  useEffect(() => {
    if (is !== 'said') return;
    const goes = setTimeout(() => setIs('gone'), STANDS_MS);
    return () => clearTimeout(goes);
  }, [is]);
  if (is !== 'said') return null;
  return <div className="yg-once" data-hushed={now ? undefined : ''} style={{ ...court.controls }}><span className="t-reminder">They see what your face-down cards let pass</span></div>;
}
