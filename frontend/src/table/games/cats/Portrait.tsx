/** Who has won is painted, and the picture is hung on your wall: the head of your house, as it keeps the couch, the sun or the bowl. Only of a win of yours, and only where there is a painting: without one the wall is as it was. */
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { moves } from './act';
import type { Layout } from './layout';
import { panOf } from './scene';

/** The heads that have a painting (`assets/card_art/cats/won`). */
const PAINTED: ReadonlySet<string> = new Set<string>([]);
const pictureOf = (head: string, wide: number) => `/api/pic/card/cats/won/${head}.png?w=${wide > 330 ? 960 : 640}`;
/** It is fetched while the last round is played, so that it can hang when the match is over. */
export function portraitAhead(head: string, at: Layout): void {
  if (PAINTED.has(head)) new Image().src = pictureOf(head, at.portrait.w * (window.devicePixelRatio || 1));
}
export const hasPortrait = (head: string): boolean => PAINTED.has(head);

/** So long after the house has begun to jump for joy it comes down on its nail, and so long it falls, ms. */
const HANGS_MS = 620, FALLS_MS = 300;

export function Portrait({ head, name, at, z, comes }: { head: string; name: string; at: Layout; z: number; /** It is hung now, and does not hang there already. */ comes: boolean }) {
  const own = useRef<HTMLSpanElement>(null), [there, set] = useState(false), { x, y, w, h } = at.portrait;
  useLayoutEffect(() => {
    if (!there || !comes || still()) return;
    const turn = (deg: number) => `rotate(${deg}deg)`, high = y + h + 60 * at.s, all = FALLS_MS + 1500, k = (ms: number) => ms / all;
    const run = moves(own.current, [
      { transform: `translateY(${-high}px) ${turn(-7)}`, easing: 'cubic-bezier(.5, 0, .9, .6)' }, { transform: `translateY(0) ${turn(-6)}`, offset: k(FALLS_MS), easing: 'ease-out' }, { transform: `translateY(${7 * at.s}px) ${turn(-2)}`, offset: k(FALLS_MS + 70), easing: 'ease-in-out' },
      { transform: turn(5), offset: k(FALLS_MS + 330), easing: 'ease-in-out' }, { transform: turn(-3), offset: k(FALLS_MS + 680), easing: 'ease-in-out' }, { transform: turn(1.6), offset: k(FALLS_MS + 1040), easing: 'ease-in-out' }, { transform: turn(-1) },
    ], all, { delay: HANGS_MS, fill: 'backwards' });
    if (run) for (const [voice, after, gain] of [['stands', 0, 4], ['thump', 0.01, 2]] as const) say(voice, { after: (HANGS_MS + FALLS_MS) / 1000 + after, gain, pan: panOf(x + w / 2, at) });
    return () => run?.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [there]);
  return (
    <span ref={own} className="cats-portrait" data-there={there ? '' : undefined} style={{ left: x, top: y, width: w, height: h, zIndex: z, '--rim': `${Math.max(5, w * 0.034)}px` } as CSSProperties}>
      <svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden><path d="M14 20L50 1L86 20" fill="none" stroke="#5b4330" strokeWidth="1.2" vectorEffect="non-scaling-stroke" /></svg>
      <i />
      <img src={pictureOf(head, w * (window.devicePixelRatio || 1))} alt={name} draggable={false} onLoad={() => set(true)} />
    </span>
  );
}
