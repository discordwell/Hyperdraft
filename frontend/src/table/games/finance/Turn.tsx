/** Whose turn begins, in the street's own way: a pennant with the great bell on it runs down the strings to you, in your gold, or is hoisted up to them, in their blue.
 *  It hangs where nobody's numbers are, over the heads of yours and under those of theirs; the light goes the same way behind it (`Light` in Life.tsx). */
import type { CSSProperties } from 'react';
import type { Who } from '../../types';
import { picture } from './art';

export function TurnSign({ to, words, ms }: { to: Who; words: string; brief: boolean; ms: number }) {
  if (!words) return null;
  return (
    <div className="fi-turn" data-to={to} style={{ '--ms': `${ms}ms` } as CSSProperties} aria-live="polite">
      <span className="fi-turn-cloth"><i className="fi-pole" /><i className="fi-turn-bell" style={{ backgroundImage: `url(${picture('bell.0')})` }} aria-hidden /><b>{words}</b></span>
    </div>
  );
}
