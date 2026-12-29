/** A turn begins, or the match is won: the light goes over the court from the water to the edge of whoever's it is, and what stands to strike there stirs, one
 *  stone after the other. */
import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { usePlay } from '../../kit';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { chips, dust, footOf, jolt } from './grit';
import { panOf, useCourt } from './Slab';
import { fallen } from './Ruin';
import { other, type DuelBoard, type Side } from './types';

const SWEEPS = 640, FIRST = 170, EACH = 75;
/** At the end it goes over the side that stands, this long after the other has begun to break. */
const ENDS = 520;

export function Turns() {
  const { board, table } = usePlay<DuelBoard>(), court = useCourt(), lost = fallen(board, table.over), who = lost ? other(lost) : board.active, was = useRef({ who, lost }), own = useRef<HTMLDivElement>(null);
  const shines = (after: number) => {
    const light = own.current, here = light?.parentElement;
    if (!light || !here || still() || typeof light.animate !== 'function') return;
    const way = who === 'you' ? 1 : -1;
    light.animate([{ transform: `translateY(${-50 * way}%)`, opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0.9, offset: 0.6 }, { transform: `translateY(${95 * way}%)`, opacity: 0 }], { duration: SWEEPS, delay: after, easing: 'cubic-bezier(.3, .2, .5, 1)' });
    const stand = [...here.querySelectorAll<HTMLElement>(`.yg-mon[data-side=${who}][data-stands=atk] > .yg-body`)].map((body) => ({ body, r: body.getBoundingClientRect() })).sort((a, b) => a.r.left - b.r.left);
    stand.forEach(({ body, r }, i) => {
      const at = after + FIRST + i * EACH;
      body.animate([{ translate: '0 0', easing: 'cubic-bezier(.2, .7, .4, 1)' }, { translate: `0 ${(-13 * court.s).toFixed(1)}px`, offset: 0.45, easing: 'cubic-bezier(.6, 0, 1, .6)' }, { translate: '0 0', offset: 0.86 }, { translate: `0 ${(-1.5 * court.s).toFixed(1)}px`, offset: 0.93 }, { translate: '0 0' }], { duration: 230, delay: at });
      say('lay', { after: (at + 198) / 1000, gain: -7, pan: panOf(court, r.left + r.width / 2), theirs: who === 'foe' });
    });
  };
  useLayoutEffect(() => {
    const before = was.current;
    was.current = { who, lost };
    if (table.lookingBack || (before.who === who && before.lost === lost)) return;
    if (lost) shines(ENDS);
    else if (!table.over) shines(0);
  }, [who, lost]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={own} className="yg-sweep" data-side={who} aria-hidden style={{ '--water': `${court.project(0, 0, 0)[1].toFixed(0)}px` } as CSSProperties} />;
}

/** At rest the sun glints on the water, here and there. Nothing larger moves: without a graphics card all that lies over it is painted again each time. */
export function Water() {
  const court = useCourt(), y = court.project(0, 0, 0)[1], n = court.phone ? 4 : 8;
  return <div className="yg-water" aria-hidden style={{ top: y }}>{Array.from({ length: n }, (_, i) => <i key={i} style={{ left: `${((i + 0.2 + ((i * 7) % 5) * 0.12) / n) * 100}%`, animationDelay: `${-((i * 2.7) % 6.4).toFixed(1)}s` }} />)}</div>;
}

const WATERS = ['#e6fbff', '#58c4ff', '#2f9fe0', '#fffdf2'];
/** When of its time the slab strikes the banks. */
const STRIKES = 0.28;

/** Whose turn it is lies across the canal: one slab with a side for each. It comes up out of the water with the side of whoever has played, turns over
 *  in the air and falls on both banks with the other one up; then the water has it again. */
export function TurnSign({ to, words, ms }: { to: Side; words: string; brief: boolean; ms: number }) {
  const own = useRef<HTMLDivElement>(null), first = usePlay<DuelBoard>().board.turn <= 1; // nobody has played before it: it comes up as it lies
  useLayoutEffect(() => {
    const lands = still() ? undefined : setTimeout(() => {
      const at = footOf(own.current);
      if (!at) return;
      dust(at, 0.45);
      for (const way of [1, -1]) chips(at.x + way * at.w * 0.5, at.y, [way, -0.5], 0.35, WATERS);
      jolt([0, to === 'you' ? 1 : -1], 4);
    }, ms * STRIKES);
    return () => clearTimeout(lands);
  }, [to, ms]);
  return (
    <div className="yg-turn-sign" data-first={first ? '' : undefined} data-to={to} style={{ '--ms': `${ms}ms` } as CSSProperties} aria-live="polite" aria-label={words}>
      <div ref={own} className="yg-turn-slab" aria-hidden>
        <b data-face="you">{to === 'you' ? words : 'Your turn'}</b><b data-face="foe">{to === 'foe' ? words : 'Their turn'}</b><i data-edge="near" /><i data-edge="far" />
      </div>
    </div>
  );
}
