/** How a match ended is painted, for each head of a house. A win: as the last page opens the picture comes down before everything, as large as the page is, stays for a breath and goes to its nail on your wall; then
 *  the words and the ways on come. A loss: it slumps down on the floor of your dark room, beside the rounds and "Again", and nobody waits for it. A press on it there makes it large, and the next one sends it back. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import type { Layout } from './layout';
import { panOf } from './scene';

/** By the head's key, `won/karen.webp` and `lost/karen.webp`: with the page and not in the shared folder of pictures. */
const byHead = (files: Record<string, string>) => Object.fromEntries(Object.entries(files).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -5), url]));
const WON = byHead(import.meta.glob<string>('./won/*.webp', { eager: true, query: '?url', import: 'default' })), LOST = byHead(import.meta.glob<string>('./lost/*.webp', { eager: true, query: '?url', import: 'default' }));
export const paintingOf = (head: string, won: boolean | null): string | undefined => (won === null ? undefined : (won ? WON : LOST)[head]);
/** The one that is needed is fetched while the last cats go home, so that it is there when the page is. */
export function paintingAhead(head: string, won: boolean): void {
  const url = paintingOf(head, won);
  if (url) new Image().src = url;
}

/** So long it is seen large, from when it begins to come; so long a page whose picture is not there yet waits for it; when it has come down, and when it is on its nail, after it sets off, ms. */
const BREATH_MS = 2100, FETCHED_MS = 700, DOWN_MS = 280, NAIL_MS = 430, SLUMPS_MS = 330;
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

/** Where the picture of a loss stands: on the floor of your room, under the words. Beside it, or on an upright phone under it, there is room for the rounds and the ways on. */
export function floorOf({ W, H, s, sill, phone, low }: Pick<Layout, 'W' | 'H' | 's' | 'sill' | 'phone' | 'low'>): { x: number; y: number; w: number } {
  const under = sill.y + sill.h;
  if (low) return { x: 44 * s, y: under + 34 * s, w: 444 * s };
  if (!phone) return { x: 150 * s + (W - 1728 * s) / 2, y: under + 30 * s, w: 500 * s };
  const w = Math.min(346 * s, (H - 236 * s - under - 38 * s) * 1.5);
  return { x: (W - w) / 2, y: under + 18 * s, w };
}

export function Portrait({ src, name, at, to: wall, lost = false, large, comes, onLarge }: { src: string; name: string; at: Layout; /** Where it hangs, or stands. */ to: { x: number; y: number; w: number }; lost?: boolean; large: boolean; /** It has not been seen yet. */ comes: boolean; onLarge: (large: boolean) => void }) {
  const [there, set] = useState(false), first = useRef(true), { s } = at, big = largeOf(at), pan = panOf(wall.x + wall.w / 2, at);
  useEffect(() => {
    if (!comes) return;
    const timer = setTimeout(() => onLarge(false), there ? BREATH_MS : FETCHED_MS);
    if (there) for (const [voice, gain] of [['stands', 4], ['thump', 3]] as const) say(voice, { after: DOWN_MS / 1000, gain });
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [there, comes]);
  useEffect(() => {
    if (lost && there && !still()) say('thump', { after: SLUMPS_MS / 1000, gain: 2, pan });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [there]);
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
        type="button" className="cats-portrait" aria-label={name} data-there={there ? '' : undefined} data-large={large ? '' : undefined} data-comes={comes ? '' : undefined} data-lost={lost ? '' : undefined} onClick={() => onLarge(!large)}
        style={{ left: big.x, top: big.y, width: big.w, height: big.h, '--rim': `${big.w * RIM}px`, '--drop': `${big.y + big.h * 1.2}px`, '--nail': `${NAIL_MS}ms`, transform: large ? undefined : `translate(${wall.x - big.x}px, ${wall.y - big.y}px) scale(${k})` } as CSSProperties}
      >
        <span>
          {!lost && <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden><path d="M14 20L50 1L86 20" fill="none" stroke="#5b4330" strokeWidth={Math.max(1.2, 2 * s) / (large ? 1 : k)} vectorEffect="non-scaling-stroke" /></svg>}
          <i />
          <b><img src={src} alt="" draggable={false} onLoad={() => set(true)} /></b>
        </span>
      </button>
    </>
  );
}
