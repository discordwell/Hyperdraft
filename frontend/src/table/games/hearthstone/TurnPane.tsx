/**
 * Whose turn begins: a leaded pane is let down on two chains before the half that gets the light, the sun's for yours and the moon's for theirs, with the words cut into it;
 * it catches the light as that comes over the table, and is drawn up again. It was a small slip on the numbers of the minions (2026-12-29).
 */
import { useEffect, useLayoutEffect, useState, type CSSProperties } from 'react';
import { bake, type Job } from './bake';
import { layout, type Layout } from './layout';
import { Lit } from './Pane';
import { scaleOf } from './stage';

const sizeOf = (l: Layout): [number, number] => (l.phone ? [250, 84] : l.broad ? [620, 214] : [560, 186]);
const jobOf = (l: Layout, words: string, to: 'you' | 'foe'): Job => ({ what: 'words', text: words, mood: to === 'you' ? 'sun' : 'moon', w: sizeOf(l)[0], h: sizeOf(l)[1], k: scaleOf(l) });
const here = (): Layout | null => { const box = document.querySelector('.hs'); return box?.clientWidth ? layout(box.clientWidth, box.clientHeight) : null; };

/** Both are cut while the first hands are chosen. */
export function useTurnPanes(l: Layout, words: Record<'you' | 'foe', string>): void {
  useEffect(() => {
    const timer = setTimeout(() => { for (const to of ['you', 'foe'] as const) void bake(jobOf(l, words[to], to), true); }, 1500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [l]);
}

export function TurnPane({ to, words, brief, ms }: { to: 'you' | 'foe'; words: string; brief: boolean; ms: number }) {
  const [l, set] = useState<Layout | null>(null);
  useLayoutEffect(() => set(here()), []);
  if (!l || !words) return null;
  const [w, h] = sizeOf(l), half = l.half[to];
  return (
    <div className="hs-turn" data-to={to} data-brief={brief ? '' : undefined} aria-live="polite" aria-label={words}
      style={{ '--w': w, '--h': h, '--x': half.x + half.w / 2, '--y': half.y + half.h / 2, '--ms': `${ms}ms` } as CSSProperties}>
      <Lit job={jobOf(l, words, to)} />
    </div>
  );
}
