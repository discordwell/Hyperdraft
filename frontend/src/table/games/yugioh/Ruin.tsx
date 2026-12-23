/** The last blow: the court breaks on the loser's side. The stone splits from under their life, the cracks run out over their half,
 *  and what still stood there falls to pieces, the nearest first. What is left stays so for as long as the board does. */
import { useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react';
import { usePlay } from '../../kit';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { chips, dust, jolt } from './grit';
import type { Step } from '../../types';
import type { Court, Point } from './layout';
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

/** The cracks in the floor, wide where the blow fell and thin at their ends, as one path on the page. */
function cracksOf(court: Court, who: Side): string {
  let n = 7;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const { x: cx, z: cz } = court.life[who], out: string[] = [], river = 24;
  const walk = (x: number, z: number, a: number, wide: number, left: number) => {
    const line: Point[] = [[x, z]], all = left;
    for (; left > 0; left--) {
      const bend = a + (left % 2 ? 1 : -1) * (0.2 + rnd() * 0.45), far = 34 + rnd() * 74; // stone breaks in straight pieces, this way and that
      x += Math.cos(bend) * far;
      z += Math.sin(bend) * far * 0.8;
      if (who === 'foe' ? z > -river : z < river) break; // the water keeps it from the other side
      line.push([x, z]);
      if (left > 2 && rnd() < 0.34) walk(x, z, a + (rnd() < 0.5 ? -1 : 1) * (0.6 + rnd() * 0.6), wide * 0.5 * (left / all), Math.ceil(left * 0.5));
    }
    if (line.length < 2) return;
    const sides = [1, -1].map((side) => line.map(([px, pz], i): Point => {
      const [ax, az] = line[Math.max(0, i - 1)], [bx, bz] = line[Math.min(line.length - 1, i + 1)], long = Math.hypot(bx - ax, bz - az) || 1;
      const half = (wide / 2) * (1 - i / (line.length - 1)) * (0.7 + rnd() * 0.6) * side;
      return court.project(px - ((bz - az) / long) * half, 0, pz + ((bx - ax) / long) * half);
    }));
    out.push(`M${[...sides[0], ...sides[1].reverse()].map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}Z`);
  };
  // The long ones run under what stood there, the short ones all round.
  const rows = (court.monster(who, 0, [], 'atk', 0).z + court.back(who, 0, [], true).z) / 2, steps = court.phone ? 9 : 15, aim = Math.atan2(rows - cz, court.W / court.s / 4 - cx);
  for (const [a, much] of [[-0.2, 1], [0.26, 1], [-0.6, 0.6], [1.1, 0.5], [2.3, 0.4], [-1.9, 0.4], [3.2, 0.4]]) walk(cx, cz, aim + a, 14 + 20 * much, Math.ceil(steps * much));
  return out.join('');
}

export function Ruin() {
  const court = useCourt(), { board, table } = usePlay<DuelBoard>(), who = fallen(board, table.over);
  const own = useRef<HTMLDivElement>(null), stood = useRef(false); // only a side that was seen standing is seen to fall
  const cracks = useMemo(() => who && cracksOf(court, who), [court, who]);
  const shown = !!who && stood.current && !still();
  useLayoutEffect(() => {
    if (!who) {
      stood.current = true;
      return;
    }
    const here = own.current!.parentElement!, base = here.getBoundingClientRect(), [x, y] = court.project(court.life[who].x, 0, court.life[who].z);
    const far = (el: Element) => {
      const r = el.getBoundingClientRect();
      return Math.hypot(r.left + r.width / 2 - base.left - x, r.top + r.height / 2 - base.top - y);
    };
    const blocks = [...here.querySelectorAll<HTMLElement>(`.yg-block[data-side=${who}]`)].map((el) => ({ el, far: far(el) })).sort((a, b) => a.far - b.far);
    // The cord between a card and the monster it holds goes with the first of the two.
    const cords = (el: HTMLElement) => here.querySelectorAll<SVGElement>(`.yg-cords path[data-ties~="${el.dataset.thing}"]`);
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
    <div ref={own} className="yg-ruin" data-side={who ?? undefined} data-shown={shown ? '' : undefined} aria-hidden style={{ '--x': `${x}px`, '--y': `${y}px`, '--water': `${water}px` } as CSSProperties}>
      {who && <><i /><svg><path className="yg-ruin-light" d={cracks!} /><path d={cracks!} /></svg></>}
    </div>
  );
}
