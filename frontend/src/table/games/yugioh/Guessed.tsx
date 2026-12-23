/** What a guess at a face-down card came to. Right: the stone comes up, turns over, is seen, and falls back to be broken. Wrong: it
 *  only shakes, and stays what it is. Either way the word is stamped on it. */
import { useLayoutEffect, useRef } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { Face } from './Face';
import { dust, footOf, jolt } from './grit';
import { MOMENTS, Sign, Spiral } from './signs';
import type { DuelBoard } from './types';

const EDGE = 0.13, UP = 0.27, DOWN = 0.84, SAYS = 0.31, SHAKES = 200, LANDS = 100; // parts of the beat; and ms until a wrong word is stamped, and how long a stamp falls

export function Guessed() {
  const { board, table, el } = usePlay<DuelBoard>(), beat = table.beat as { what?: string; card?: string; said?: string; right?: boolean } | null;
  const own = useRef<HTMLDivElement>(null), on = beat?.what === 'guess' ? beat : null, card = on?.card ? board.cards[on.card] : undefined, shown = on?.right && card && !card.hidden ? card : null, ms = table.beatMs;
  useLayoutEffect(() => {
    const box = own.current, thing = on && el(`thing:${on.card}`), at = (thing?.querySelector('.yg-top') ?? thing)?.getBoundingClientRect(), base = box?.offsetParent?.getBoundingClientRect();
    if (!on || !box || !thing || !at || !base) return;
    Object.assign(box.style, { left: `${at.left + at.width / 2 - base.left}px`, top: `${at.top + at.height / 2 - base.top}px` });
    const slab = box.querySelector<HTMLElement>('.yg-shown'), word = box.querySelector<HTMLElement>('.yg-guessed'), body = thing.querySelector<HTMLElement>('.yg-body'), moves = !still() && typeof box.animate === 'function';
    const says = on.right ? ms * SAYS : SHAKES;
    if (on.right && slab) say('turnup', { after: moves ? Math.max(0, (ms * UP - 200) / 1000) : 0 });
    say(on.right ? 'right' : 'wrong', { after: moves ? (says + LANDS) / 1000 : 0 }); // as it touches
    if (!moves) return;
    word?.animate([{ transform: 'translate(-50%, -50%) scale(2.6)', opacity: 0 }, { transform: 'translate(-50%, -50%) scale(.94)', opacity: 1, offset: 0.6 }, { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 }], { duration: LANDS / 0.6, delay: says, easing: 'ease-in', fill: 'backwards' });
    const hits = setTimeout(() => {
      jolt([0, 1], on.right ? 3 : 4);
      if (!on.right) dust(footOf(body), 0.2);
    }, says + LANDS);
    if (slab) {
      const kx = at.width / slab.offsetWidth, ky = at.height / slab.offsetHeight, high = -slab.offsetHeight * 0.1, back = slab.querySelector<HTMLElement>('.yg-shown-back');
      slab.animate([
        { transform: `scale(${kx}, ${ky})`, easing: 'cubic-bezier(.4, 0, .7, .6)' }, { transform: `translateY(${high}px) scale(.04, ${(ky + 1) / 2})`, offset: EDGE, easing: 'cubic-bezier(.2, .5, .3, 1.25)' },
        { transform: `translateY(${high}px) scale(1)`, offset: UP }, { transform: `translateY(${high}px) scale(1)`, offset: DOWN, easing: 'cubic-bezier(.6, 0, .9, .6)' }, { transform: `scale(${kx}, ${ky})` },
      ], { duration: ms, fill: 'forwards' });
      body?.animate([{ opacity: 0 }, { opacity: 0 }], { duration: ms }); // it is the stone itself that comes up
      back?.animate([{ opacity: 1 }, { opacity: 1, offset: EDGE }, { opacity: 0, offset: EDGE + 0.001 }, { opacity: 0 }], { duration: ms, fill: 'forwards' });
    } else body?.animate([0, -9, 8, -6, 4, 0].map((x) => ({ translate: `${x}px 0` })), { duration: SHAKES + 60, easing: 'ease-out' });
    return () => clearTimeout(hits);
  }, [on, el]); // eslint-disable-line react-hooks/exhaustive-deps
  return on && (
    <div ref={own} className="yg-verdict" data-shown={shown ? '' : undefined}>
      {shown && <div className="yg-shown"><Face id={on.card!} card={shown} size="large" /><span className="yg-shown-back yg-face" data-tone={shown.yours ? 'you' : 'foe'}><Spiral /></span></div>}
      <div className="yg-guessed" data-right={on.right ? '' : undefined}><Sign name={on.said === 'neither' ? 'asks' : MOMENTS[on.said ?? '']?.sign ?? 'asks'} /><Sign name={on.right ? 'yes' : 'no'} /></div>
    </div>
  );
}
