/**
 * A card that may be burned is taken up, and let go over the table when it cannot be played it went home without a word: a new player let go one that cost 9 with 2 mana
 * and did not learn why (2026-12-29). Now what is in its way says so: the stone that would have to pay shakes, or the kiln flares up, for there a Trap belongs.
 */
import { useEffect, useRef, useState } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import type { Hearthstone } from './types';

export interface Refused { why: string; by: 'mana' | 'kiln' | 'rules'; n: number }
/** For so long the reason stands there, in ms. */
const STANDS = 1900;

export function useRefused(): Refused | null {
  const { hold, by, sent, pointer, notes, table } = usePlay<Hearthstone>(), [now, set] = useState<Refused | null>(null), held = useRef<string | null>(null), nth = useRef(0);
  const tells = (why: string, heard: boolean) => {
    const at = /^Costs /.test(why) ? 'mana' : /^A trap/.test(why) ? 'kiln' : 'rules';
    if (heard) say(at === 'mana' ? 'poor' : at === 'kiln' ? 'flares' : 'refuse', { pan: -0.3 });
    set({ why, by: at, n: ++nth.current });
  };
  useEffect(() => {
    const was = held.current;
    held.current = hold?.source && by === 'drag' && !hold.picked.length ? hold.source : null;
    if (!was || hold || sent) return;
    // The window by its place, not by what lies uppermost there: the card itself is still on its way home.
    const { x, y } = pointer.current, r = document.querySelector('.hs-window')?.getBoundingClientRect(), plays = table.moves.filter((m) => m.kind === 'play' && m.source === was);
    if (r && x > r.left && x < r.right && y > r.top && y < r.bottom && plays.length && plays.every((m) => m.why_not)) tells(plays[0].why_not!, true);
  }, [hold, by, sent]);
  // One that can be neither burned nor played is not taken up at all: the frame says why beside it, and the stone shakes to that.
  useEffect(() => { if (notes && /^Costs /.test(notes.words)) set({ why: '', by: 'mana', n: ++nth.current }); }, [notes]);
  useEffect(() => {
    if (!now) return;
    const timer = setTimeout(set, STANDS, null);
    return () => clearTimeout(timer);
  }, [now]);
  return hold && by === 'drag' ? null : now;
}
