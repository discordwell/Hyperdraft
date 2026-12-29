/**
 * Whose turn begins: a leaded pane is let down on two chains before the half that gets the light, the sun's for yours and the moon's for theirs, with the words painted on it
 * (cut into glass as small as this the lead was as thick as the letters); it catches the light as that comes over the table, and is drawn up again. It was a small slip on the numbers of the minions (2026-12-29).
 */
import { useEffect, useLayoutEffect, useState, type CSSProperties } from 'react';
import { bake, type Job } from './bake';
import { layout, type Layout } from './layout';
import { Lit } from './Pane';
import { scaleOf } from './stage';

const sizeOf = (l: Layout): [number, number] => (l.phone ? [250, 84] : l.broad ? [620, 214] : [560, 186]);
const jobOf = (l: Layout, to: 'you' | 'foe'): Job => ({ what: 'words', text: '', mood: to === 'you' ? 'sun' : 'moon', w: sizeOf(l)[0], h: sizeOf(l)[1], k: scaleOf(l) });
/** The board as it stands, and where it begins: under the tutorial's sentence it begins lower. */
const here = (): { l: Layout; top: number } | null => { const box = document.querySelector('.hs'); return box?.clientWidth ? { l: layout(box.clientWidth, box.clientHeight), top: box.getBoundingClientRect().top } : null; };

/** Both are cut while the first hands are chosen. */
export function useTurnPanes(l: Layout): void {
  useEffect(() => {
    const timer = setTimeout(() => { for (const to of ['you', 'foe'] as const) void bake(jobOf(l, to), true); }, 1500);
    return () => clearTimeout(timer);
  }, [l]);
}

export function TurnPane({ to, words, brief, ms }: { to: 'you' | 'foe'; words: string; brief: boolean; ms: number }) {
  const [board, set] = useState<ReturnType<typeof here>>(null);
  useLayoutEffect(() => set(here()), []);
  if (!board || !words) return null;
  const { l, top } = board, [w, h] = sizeOf(l), half = l.half[to];
  return (
    <div className="hs-turns" style={{ top }}>
      <div className="hs-turn" data-to={to} data-brief={brief ? '' : undefined} aria-live="polite"
        style={{ '--w': w, '--h': h, '--x': half.x + half.w / 2, '--y': half.y + half.h / 2, '--ms': `${ms}ms` } as CSSProperties}>
        <Lit job={jobOf(l, to)} /><b>{words}</b>
      </div>
    </div>
  );
}
