/** Who has won is painted: the head of your house, as it keeps the couch, the sun or the bowl. As the last page opens the picture comes down before everything, as large as the page is, stays for a breath and goes to
 *  its nail on your wall; then the words and the ways on come. A press anywhere sends it there at once, and one on the picture there brings it back. Only of a win of yours, and only of a head that has a painting. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import type { Layout } from './layout';
import { panOf } from './scene';

/** By the head's key, `won/karen.webp`: 1536 by 1024, with the page and not in the shared folder of pictures. */
const PAINTED = Object.fromEntries(Object.entries(import.meta.glob<string>('./won/*.webp', { eager: true, query: '?url', import: 'default' })).map(([path, url]) => [path.slice(6, -5), url]));
/** It is fetched while the last round is played, so that it can come when the match is over. */
export function portraitAhead(head: string): void {
  if (PAINTED[head]) new Image().src = PAINTED[head];
}
export const hasPortrait = (head: string): boolean => head in PAINTED;

/** So long it is seen large, from when it begins to come; so long a page whose picture is not there yet waits for it; when it has come down, and when it is on its nail, after it sets off, ms. */
const BREATH_MS = 2100, FETCHED_MS = 700, DOWN_MS = 280, NAIL_MS = 430;
/** Its frame, by the width of the picture. */
const RIM = 0.034;

/** Where it is as large as the page allows, its frame with it. */
export function largeOf({ W, H, phone }: Pick<Layout, 'W' | 'H' | 'phone'>): { x: number; y: number; w: number; h: number } {
  const w = Math.min((W * 0.985) / (1 + RIM * 2.3), (H * 0.95) / (2 / 3 + RIM * 2.3)), h = (w * 2) / 3;
  return { x: (W - w) / 2, y: (H - h) * (phone ? 0.42 : 0.5), w, h };
}

/** On the nail: smaller where cats sit on the back of your couch, for it hangs over them and their ears are whole. */
export function nailedOf({ portrait: { x, y, w, h }, phone }: Pick<Layout, 'portrait' | 'phone'>, onCouch: number): { x: number; y: number; w: number } {
  const k = phone || onCouch < 5 ? 1 : 0.82;
  return { x: x + (w * (1 - k)) / 2, y: y - (h * (1 - k)) / 12, w: w * k };
}

export function Portrait({ head, name, at, onCouch, large, comes, onLarge }: { head: string; name: string; at: Layout; /** How many of yours lie there. */ onCouch: number; large: boolean; /** It has not been seen yet. */ comes: boolean; onLarge: (large: boolean) => void }) {
  const [there, set] = useState(false), first = useRef(true), { s } = at, wall = nailedOf(at, onCouch), big = largeOf(at), pan = panOf(wall.x + wall.w / 2, at);
  useEffect(() => {
    if (!comes) return;
    const timer = setTimeout(() => onLarge(false), there ? BREATH_MS : FETCHED_MS);
    if (there) for (const [voice, gain] of [['stands', 4], ['thump', 3]] as const) say(voice, { after: DOWN_MS / 1000, gain });
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [there, comes]);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (large) say('pad', { pan });
    else for (const [voice, gain] of [['stands', 2], ['thump', 1]] as const) say(voice, { after: NAIL_MS / 1000, gain, pan });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [large]);
  const k = wall.w / big.w;
  return (
    <>
      <div className="cats-portrait-shade" data-large={large ? '' : undefined} onClick={() => onLarge(false)} aria-hidden />
      <button
        type="button" className="cats-portrait" aria-label={name} data-there={there ? '' : undefined} data-large={large ? '' : undefined} data-comes={comes ? '' : undefined} onClick={() => onLarge(!large)}
        style={{ left: big.x, top: big.y, width: big.w, height: big.h, '--rim': `${big.w * RIM}px`, '--drop': `${big.y + big.h * 1.2}px`, '--nail': `${NAIL_MS}ms`, transform: large ? undefined : `translate(${wall.x - big.x}px, ${wall.y - big.y}px) scale(${k})` } as CSSProperties}
      >
        <span>
          <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden><path d="M14 20L50 1L86 20" fill="none" stroke="#5b4330" strokeWidth={Math.max(1.2, 2 * s) / (large ? 1 : k)} vectorEffect="non-scaling-stroke" /></svg>
          <i />
          <b><img src={PAINTED[head]} alt="" draggable={false} onLoad={() => set(true)} /></b>
        </span>
      </button>
    </>
  );
}
