/** The change of turns: the engine telegraph comes down out of the bar, its handle goes over to whose turn it is, and it is gone again. It hangs in the sky, where no boat lies. */
import type { CSSProperties } from 'react';
import type { Who } from '../../types';

const SAYS: Record<Who, string> = { you: 'Your turn', foe: 'Their turn' };

export function Telegraph({ to, words, ms }: { to: Who; words: string; brief: boolean; ms: number }) {
  if (!words) return null;
  const names = words === SAYS[to] ? SAYS : { you: '', foe: '', [to]: words }; // a match that is watched has other names
  return (
    <div className="dp-telegraph-bay"><div className="dp-telegraph" data-to={to} style={{ '--ms': `${ms}ms` } as CSSProperties} aria-live="polite" aria-label={words}>
      <span data-side="you" aria-hidden>{names.you}</span>
      <i aria-hidden><b /></i>
      <span data-side="foe" aria-hidden>{names.foe}</span>
    </div></div>
  );
}
