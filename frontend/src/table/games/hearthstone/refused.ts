/**
 * Why a card cannot be played is said by the frame, beside the card as it goes home. What is in its way shows it too: the stone that would have to pay shakes in its setting,
 * or the kiln flares up, for there a Trap belongs. A new player let go a card that cost 9 with 2 mana and did not learn why (2026-12-29).
 */
import { useEffect, useState } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import type { Hearthstone } from './types';

export interface Refused { by: 'mana' | 'kiln'; n: number }
/** For so long the kiln stands in flames, in ms. */
const STANDS = 1900;

export function useRefused(): Refused | null {
  const { notes } = usePlay<Hearthstone>(), [now, set] = useState<Refused | null>(null);
  useEffect(() => {
    const by = !notes ? null : /^Costs /.test(notes.words) ? 'mana' : /^A trap/i.test(notes.words) ? 'kiln' : null;
    if (!by) return;
    say(by === 'mana' ? 'poor' : 'flares', { pan: -0.3 });
    set({ by, n: notes!.n });
    const timer = setTimeout(set, STANDS, null);
    return () => clearTimeout(timer);
  }, [notes?.n]);
  return now;
}
