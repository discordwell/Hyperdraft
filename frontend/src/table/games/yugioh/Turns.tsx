/** A turn begins: the light goes over the court from the water to the edge of whoever's it is, and what stands to strike there stirs, one
 *  stone after the other. */
import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { usePlay } from '../../kit';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { panOf, useCourt } from './Slab';
import type { DuelBoard } from './types';

const SWEEPS = 640, FIRST = 170, EACH = 75;

export function Turns() {
  const { board, table } = usePlay<DuelBoard>(), court = useCourt(), who = board.active, was = useRef(who), own = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const light = own.current, here = light?.parentElement;
    if (was.current === who) return;
    was.current = who;
    if (!light || !here || table.lookingBack || table.over || still() || typeof light.animate !== 'function') return;
    const way = who === 'you' ? 1 : -1;
    light.animate([{ transform: `translateY(${-50 * way}%)`, opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.9, offset: 0.6 }, { transform: `translateY(${95 * way}%)`, opacity: 0 }], { duration: SWEEPS, easing: 'cubic-bezier(.3, .2, .5, 1)' });
    const stand = [...here.querySelectorAll<HTMLElement>(`.yg-mon[data-side=${who}][data-stands=atk] > .yg-body`)].map((body) => ({ body, r: body.getBoundingClientRect() })).sort((a, b) => a.r.left - b.r.left);
    stand.forEach(({ body, r }, i) => {
      const at = FIRST + i * EACH;
      body.animate([{ translate: '0 0', easing: 'cubic-bezier(.2, .7, .4, 1)' }, { translate: `0 ${(-13 * court.s).toFixed(1)}px`, offset: 0.45, easing: 'cubic-bezier(.6, 0, 1, .6)' }, { translate: '0 0', offset: 0.86 }, { translate: `0 ${(-1.5 * court.s).toFixed(1)}px`, offset: 0.93 }, { translate: '0 0' }], { duration: 230, delay: at });
      say('lay', { after: (at + 198) / 1000, gain: -7, pan: panOf(court, r.left + r.width / 2), theirs: who === 'foe' });
    });
  }, [who]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={own} className="yg-sweep" data-side={who} aria-hidden style={{ '--water': `${court.project(0, 0, 0)[1].toFixed(0)}px` } as CSSProperties} />;
}

/** At rest the sun glints on the water, here and there, and the shadow of a cloud goes over the court. */
export function Water() {
  const court = useCourt(), y = court.project(0, 0, 0)[1], n = court.phone ? 4 : 8;
  return <><div className="yg-cloud" aria-hidden /><div className="yg-water" aria-hidden style={{ top: y }}>{Array.from({ length: n }, (_, i) => <i key={i} style={{ left: `${((i + 0.2 + ((i * 7) % 5) * 0.12) / n) * 100}%`, animationDelay: `${-((i * 2.7) % 6.4).toFixed(1)}s` }} />)}</div></>;
}
