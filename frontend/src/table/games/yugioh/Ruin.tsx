/** The last blow: the court breaks on the loser's side. The stone splits from under their life, the cracks run out over their half,
 *  and what still stood there falls to pieces, the nearest first. What is left stays so for as long as the board does. */
import { useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react';
import { usePlay } from '../../kit';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { cracks } from './cracks';
import { breaks, leaves } from './defeat';
import { chips, dust, jolt } from './grit';
import type { Step } from '../../types';
import type { Court } from './layout';
import { fall } from './Shards';
import { panOf, useCourt } from './Slab';
import { STONE } from './stone';
import type { DuelBoard, Side } from './types';

const FIRST = 300, ALL_WITHIN = 900, EACH = 150, TOLD = 1250;
const PLAIN = 1300; // the frame's own time

/** Whose life is gone on this board; null when the match goes on or ended in another way. */
export const fallen = (board: DuelBoard, over: unknown): Side | null => (!over ? null : board.foe.life <= 0 ? 'foe' : board.you.life <= 0 ? 'you' : null);

/** How long the board shows the end before the last page comes over it. */
export function ends(steps: readonly Step<DuelBoard>[]): number {
  const last = steps[steps.length - 1]?.board;
  const who = last && !still() ? fallen(last, true) : null;
  return who ? TOLD + Math.min(ALL_WITHIN, EACH * [...last![who].monsters, ...last![who].backs].filter(Boolean).length) : PLAIN;
}

/** The floor from under a life outwards: the long cracks run under what stood there, the short ones all round. */
function cracksOf(court: Court, who: Side): string {
  const { x, z } = court.life[who], river = 24, steps = court.phone ? 9 : 15;
  const rows = (court.monster(who, 0, [], 'atk', 0).z + court.back(who, 0, [], true).z) / 2, aim = Math.atan2(rows - z, court.W / court.s / 4 - x);
  const all = court.staged ? ([[0.12, 1], [3.02, 1], [0.7, 0.7], [2.5, 0.7], [-0.55, 0.7], [3.65, 0.7], [1.6, 0.5], [-1.5, 0.5]] as const).map(([a, much]) => [a - aim, much] as const) : null; // from the middle to both sides
  const rays = (all ?? [[-0.2, 1], [0.26, 1], [-0.6, 0.6], [1.1, 0.5], [2.3, 0.4], [-1.9, 0.4], [3.2, 0.4]] as const).map(([a, much]) => ({ a: aim + a, wide: 14 + 20 * much, steps: Math.ceil(steps * much) }));
  return cracks(court, { x, z }, rays, (at) => (who === 'foe' ? at <= -river : at >= river)); // the water keeps it from the other side
}

export function Ruin() {
  const here = useCourt(), { board, table } = usePlay<DuelBoard>(), who = fallen(board, table.over), fell = useRef<Court | null>(null), dark = fallen(board, true); // the light over that half goes as the life does
  // It broke where the life stood then; that goes home before the last page, and the cracks stay.
  if (!who || fell.current?.W !== here.W || fell.current.H !== here.H) fell.current = who ? here : null;
  const court = fell.current ?? here;
  const own = useRef<HTMLDivElement>(null), stood = useRef(false); // only a side that was seen standing is seen to fall
  const cracks = useMemo(() => who && cracksOf(court, who), [court, who]);
  const shown = !!who && stood.current && !still();
  useLayoutEffect(() => {
    if (!who) {
      stood.current = true;
      leaves();
      return;
    }
    const table = own.current!.parentElement!, base = table.getBoundingClientRect(), [x, y] = court.project(court.life[who].x, 0, court.life[who].z);
    const far = (el: Element) => {
      const r = el.getBoundingClientRect();
      return Math.hypot(r.left + r.width / 2 - base.left - x, r.top + r.height / 2 - base.top - y);
    };
    const blocks = [...table.querySelectorAll<HTMLElement>(`.yg-block[data-side=${who}]`)].map((el) => ({ el, far: far(el) })).sort((a, b) => a.far - b.far);
    // The cord between a card and the monster it holds goes with the first of the two.
    const cords = (el: HTMLElement) => table.querySelectorAll<SVGElement>(`.yg-cords path[data-ties~="${el.dataset.thing}"]`);
    const loose = (el: HTMLElement) => cords(el).forEach((c) => { c.style.opacity = '0'; });
    const each = Math.min(EACH, ALL_WITHIN / Math.max(1, blocks.length));
    const timers = shown ? blocks.map(({ el }, i) => setTimeout(() => {
      const r = el.getBoundingClientRect();
      say('fall', { gain: -5, pan: panOf(court, r.left + r.width / 2 - base.left) });
      loose(el);
      fall(el);
      jolt([0, 1], 3);
    }, FIRST + i * each)) : [];
    if (stood.current) say('quake');
    if (shown) breaks(who === 'foe' ? 1 : -1);
    else leaves();
    if (shown) { // it bursts open: pieces and dust of the floor itself
      for (const way of [1, -1]) chips(x, y, [way, -0.2], 1, STONE[who]);
      dust({ x, y, w: 330 * court.s, h: 170 * court.s }, 1);
      jolt([0, who === 'you' ? 1 : -1], 13);
    }
    if (!shown) for (const { el } of blocks) {
      loose(el);
      el.style.visibility = 'hidden';
    }
    return () => {
      timers.forEach(clearTimeout);
      for (const { el } of blocks) {
        cords(el).forEach((c) => { c.style.opacity = ''; });
        el.style.visibility = '';
      }
    };
  }, [who]); // eslint-disable-line react-hooks/exhaustive-deps
  const [x, y] = who ? court.project(court.life[who].x, 0, court.life[who].z) : [0, 0], water = court.project(0, 0, 0)[1];
  return (
    <div ref={own} className="yg-ruin" data-side={dark ?? undefined} data-seen={stood.current ? '' : undefined} data-shown={shown ? '' : undefined} aria-hidden style={{ '--x': `${x}px`, '--y': `${y}px`, '--water': `${water}px` } as CSSProperties}>
      {dark && <i />}{who && <svg><path className="yg-ruin-light" d={cracks!} /><path d={cracks!} /></svg>}
    </div>
  );
}
