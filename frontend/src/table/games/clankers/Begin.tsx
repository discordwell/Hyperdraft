/** How a match begins (critic-14e, 2026-12-24: the two one had just picked faded out, and two machines faded in): the crane takes the two up from where they
 * stood at the door, and the machines whose workshops these are come down on their chains, and the parts of the yard after them. Then the hand is dealt. */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useCovered } from '../../../turning';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import type { BoardProps } from '../../module';
import type { Who } from '../../types';
import { cutOf } from './art';
import { Hook } from './Crane';
import { FALLS, HEAVY, leftAtDoor, puffs, Standing, type Left } from './Hall';
import type { Hall } from './layout';
import { settles } from './strike';
import { shopOf, type Card, type Clankers } from './types';

const SIDES = ['you', 'foe'] as const;
/** Whoever presses has seen enough: all of it stands. */
const PRESSES = ['pointerdown', 'keydown'] as const;
/** Ms: the hooks come down to the two, take them up out of the hall; the machines follow so long after the first hook, one so long after the other, and take so long; the parts of the yard; the hooks go home. */
const GRIPS = 190, TAKES = 470, FOLLOW = 300, NEXT = 80, DOWN = 400, PART = 260, FREES = 460;
/** So far under the top of a figure the hook takes it, of its height. */
const GRIP = 0.1;

/** Only as a match begins, and not where somebody wants nothing to move. */
export const begins = (board: Clankers, { step, lookingBack }: BoardProps<Clankers>['table']): boolean =>
  step?.n === 0 && !lookingBack && board.phase === 'mulligan' && !still() && typeof document.body.animate === 'function';

/** Where the hook takes it: as wide and high as its picture is in the box it stood in. */
function gripOf({ card, box }: Left): number {
  const cut = cutOf(card as Card), high = cut ? Math.min(box.height, (box.width * cut.h) / cut.w) : box.height;
  return box.height - high * (1 - GRIP);
}

export function Begin({ board, hall, onDone }: { board: Clankers; hall: Hall; onDone: () => void }) {
  const { el } = usePlay<Clankers>(), covered = useCovered(), own = useRef<HTMLDivElement>(null), all = useRef<Animation[]>([]), [here, setHere] = useState(true), done = useRef(onDone);
  const [taken] = useState(() => SIDES.flatMap((who) => {
    const at = leftAtDoor(who);
    return at && at.deck === shopOf(board.cards[board[who].core]?.name) ? [{ who, ...at }] : [];
  }));
  useEffect(() => { done.current = onDone; });
  // Everything stands where it begins from the first picture on; it goes when the page before is gone.
  useLayoutEffect(() => {
    const layer = own.current!, base = layer.getBoundingClientRect(), way = (who: Who) => (who === 'you' ? 1 : -1), after = taken.length ? FOLLOW : 0, ends: (() => void)[] = [];
    const goes = (at: Element | null | undefined, frames: Keyframe[], timing: KeyframeAnimationOptions, then?: () => void) => {
      const move = at?.animate(frames, { fill: 'both', ...timing });
      if (!move) return;
      move.pause();
      if (then) move.onfinish = then;
      all.current.push(move);
    };
    layer.style.setProperty('--x', `${-base.left}px`);
    layer.style.setProperty('--y', `${-base.top}px`);
    for (const { who, ...at } of taken) {
      const met = layer.querySelector(`.clk-met[data-side=${who}]`), up = at.box.bottom - base.top + 40;
      goes(met, [{ translate: '0 0', rotate: '0deg' }, { translate: `0 ${-0.02 * up}px`, rotate: `${way(who) * 1.6}deg`, offset: 0.2, easing: 'cubic-bezier(.5, 0, .8, .5)' }, { translate: `0 ${-up}px`, rotate: `${way(who) * -2}deg` }], { delay: GRIPS, duration: TAKES });
      goes(met?.querySelector('.clk-cast'), [{ opacity: 0.5 }, { opacity: 0 }], { delay: GRIPS, duration: TAKES * 0.6 });
      goes(met?.querySelector('.clk-met-line'), [{ translate: `0 ${-up}px`, easing: FALLS }, { translate: '0 0' }], { duration: GRIPS }, () => say('lift', { gain: 2, pan: 0.3 * way(who) }));
    }
    SIDES.forEach((who, i) => {
      const machine = el(`thing:${board[who].core}`), box = machine?.getBoundingClientRect(), chain = layer.querySelector<HTMLElement>(`.clk-lowers[data-side=${who}]`);
      if (!machine || !box?.width || !chain) return;
      // Its number stands out under it.
      const heavy = HEAVY[shopOf(board.cards[board[who].core].name)], from = `0 ${base.top - box.bottom - (hall.phone ? 30 : 64) * hall.s}px`, delay = after + i * NEXT, foot = chain.querySelector('canvas')!;
      Object.assign(chain.style, { left: `${box.left - base.left}px`, top: `${box.top - base.top}px`, width: `${box.width}px`, height: `${box.height}px` });
      goes(machine, [{ translate: from, easing: FALLS }, { translate: '0 0' }], { fill: 'backwards', delay, duration: DOWN }, () => {
        machine.animate(settles(0.6 + 0.4 * heavy, 1.2), { duration: 420 });
        ends.push(puffs(foot, heavy));
        say('thud', { gain: heavy * 6 - 5, pan: 0.55 * way(who) });
        if (i === SIDES.length - 1 && !board.yard.length) setHere(false);
      });
      const line = chain.querySelector('.clk-met-line');
      goes(line, [{ translate: from, easing: FALLS }, { translate: '0 0', offset: DOWN / (DOWN + FREES), easing: 'cubic-bezier(.4, 0, .6, 1)' }, { translate: from }], { delay, duration: DOWN + FREES }, i === SIDES.length - 1 ? () => done.current() : undefined);
    });
    board.yard.forEach((id, i) => {
      const part = el(`thing:${id}`), box = part?.getBoundingClientRect();
      if (part && box) goes(part, [{ translate: `0 ${base.top - box.bottom - 20}px`, easing: FALLS }, { translate: '0 0' }], { fill: 'backwards', delay: after + DOWN / 2 + i * 70, duration: PART }, () => {
        part.animate(settles(0.3, 0.7), { duration: 260 });
        say('clank', { gain: -7, pan: ((box.left + box.width / 2 - base.left) / base.width) * 1.2 - 0.6 });
        if (i === board.yard.length - 1) setHere(false);
      });
    });
    const now = all.current, ready = () => now.forEach((move) => move.playState !== 'finished' && move.finish());
    PRESSES.forEach((press) => window.addEventListener(press, ready, true));
    return () => {
      PRESSES.forEach((press) => window.removeEventListener(press, ready, true));
      now.forEach((move) => { move.onfinish = null; move.cancel(); });
      all.current = [];
      ends.forEach((end) => end());
    };
    // Once, as the match begins.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (covered) return;
    if (taken.length) say('chain', { gain: -3 });
    all.current.forEach((move) => move.play());
  }, [covered, taken]);
  const line = { fontSize: (hall.phone ? 0.6 : 1) * hall.s };
  return (
    <div ref={own} className="clk-begins" data-begins={here ? '' : undefined} aria-hidden>{/* the hand waits for it, and it for the page to be turned */}
      {SIDES.map((who) => <div key={who} className="clk-lowers" data-side={who}><div className="clk-met-line" style={{ ...line, top: 0 }}><i className="clk-chain" /><div className="clk-hook"><Hook /></div></div><canvas /></div>)}
      {taken.map(({ who, ...at }) => (
        <div key={who} className="clk-met" data-side={who} style={{ left: `calc(var(--x) + ${at.box.left}px)`, top: `calc(var(--y) + ${at.box.top}px)`, width: at.box.width, height: at.box.height, transformOrigin: `50% ${gripOf(at)}px` }}>
          <div className="clk-stands-door"><Standing card={at.card} flip={at.flip} /></div>
          <div className="clk-met-line" style={{ ...line, top: gripOf(at) }}><i className="clk-chain" /><div className="clk-hook"><Hook /></div></div>
        </div>
      ))}
    </div>
  );
}
