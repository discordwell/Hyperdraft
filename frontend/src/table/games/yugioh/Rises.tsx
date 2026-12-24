/** The light that goes along a row and lifts it, stone after stone, and the shadow that lets it sink (lift.ts). */
import { useLayoutEffect, useRef, type RefObject } from 'react';
import { usePlay } from '../../kit';
import { say } from '../../audio';
import { fromNow, still } from '../../kit/motion';
import { dust, footOf, streak } from './grit';
import { liftsOf, reachedAt, type Lift } from './lift';
import { panOf, useCourt } from './Slab';
import type { Court } from './layout';
import type { DuelBoard } from './types';

/** One of them: when it is reached, in ms, which way the light goes over it, and where in the scale it is heard. */
export interface Lifted {
  key: number;
  late: number;
  up: boolean;
  first: boolean;
  way: 1 | -1;
}

interface Row extends Lift {
  at: number[];
  way: 1 | -1;
  /** Where the light comes from, on the floor. */
  from: [number, number] | null;
}

/** From the end of the row that is nearer to the card that does it to the other. */
function inOrder(court: Court, was: DuelBoard, now: DuelBoard, lift: Lift): Row {
  const { side, by } = lift, xOf = (id: string) => court.monster(side, now[side].monsters.indexOf(id), now[side].monsters, 'atk', 0).x, ids = [...lift.ids].sort((a, b) => xOf(a) - xOf(b));
  const at = [now, was].flatMap((board) => (['you', 'foe'] as const).flatMap((s) => (['backs', 'monsters'] as const).flatMap((row) => {
    const slot = board[s][row].findIndex((id) => id !== null && by.includes(id));
    return slot < 0 ? [] : [row === 'backs' ? court.back(s, slot, board[s].backs, true) : court.monster(s, slot, board[s].monsters, 'atk', 0)];
  })))[0];
  const back = !!at && Math.abs(at.x - xOf(ids[ids.length - 1])) < Math.abs(at.x - xOf(ids[0]));
  return { ...lift, ids: back ? ids.reverse() : ids, at: reachedAt(lift, ids.length), way: back ? -1 : 1, from: at ? court.project(at.x, 0, at.z) : null };
}

/** Who is lifted now, by the board that has just come. */
export function useLifts(): ReadonlyMap<string, Lifted> {
  const court = useCourt(), { board, lands, table } = usePlay<DuelBoard>(), last = useRef({ board, n: 0, rows: [] as Row[], on: new Map<string, Lifted>() });
  if (last.current.board !== board) {
    const was = last.current.board, rows = lands === null || table.lookingBack ? [] : liftsOf(was, board).map((l) => inOrder(court, was, board, l)), n = last.current.n + (rows.length ? 1 : 0);
    last.current = { board, n, rows, on: new Map(rows.flatMap((r) => r.ids.map((id, i) => [id, { key: n, late: r.at[i], up: r.up, first: r.first, way: r.way }] as const))) };
  }
  const { n, rows, on } = last.current;
  useLayoutEffect(() => {
    for (const { ids, at, up, first, side, from } of rows) {
      const base = document.querySelector('.yg-court')?.getBoundingClientRect(), stones = ids.map((id) => document.querySelector(`.yg-mon[data-thing="${CSS.escape(id)}"] .yg-top`)?.getBoundingClientRect());
      stones.forEach((r, i) => {
        if (!base || !r) return;
        const x = r.left + r.width / 2 - base.left, y = r.top + r.height / 2 - base.top;
        // Down the scale it begins as high as it would have ended going up.
        say(`${up ? 'rises' : 'sinks'}${(up ? i : Math.max(0, ids.length - 1 - i)) + 1}`, { after: at[i] / 1000, gain: (first ? 0 : -7) + (i === ids.length - 1 ? 1.5 : 0), pan: panOf(court, x), theirs: side === 'foe' });
        const before = stones[i - 1], start = before ? { x: before.left + before.width / 2 - base.left, y: before.top + before.height / 2 - base.top } : from && { x: from[0], y: from[1] };
        if (!up || !start || still()) return;
        const leaves = i ? at[i - 1] : 0;
        setTimeout(() => streak(start, { x, y }, '#ffd968', at[i] - leaves, first ? 0.7 : 0.15), leaves);
      });
    }
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps
  return on;
}

/** The stone as it is reached: the light goes over it and it comes up out of the floor a little further than it will stand; or the light leaves it and it settles. */
export function useLifted(own: RefObject<HTMLElement>, lift: Lifted | undefined) {
  const { s } = useCourt();
  useLayoutEffect(() => {
    const body = own.current, top = body?.querySelector<HTMLElement>('.yg-top');
    if (!lift || !body || !top || still() || typeof body.animate !== 'function') return;
    const { late, up, first, way } = lift, much = first ? 1 : 0.5;
    const sheen = document.createElement('i');
    sheen.className = up ? 'yg-sheen' : 'yg-sheen yg-dims';
    top.append(sheen);
    const goes = fromNow(sheen.animate([{ translate: `${-110 * way}% 0`, opacity: much }, { translate: `${110 * way}% 0`, opacity: much }], { duration: 300, delay: Math.max(0, late - 90), fill: 'backwards', easing: 'cubic-bezier(.3, .2, .6, 1)' }));
    goes.onfinish = goes.oncancel = () => sheen.remove();
    if (up) {
      const halo = document.createElement('i');
      halo.className = 'yg-halo';
      body.prepend(halo);
      const glows = fromNow(halo.animate([{ opacity: 0 }, { opacity: much, offset: 0.3 }, { opacity: 0 }], { duration: 520, delay: Math.max(0, late - 60), fill: 'backwards' }));
      glows.onfinish = glows.oncancel = () => halo.remove();
    }
    fromNow(body.animate(up ? [
      { translate: '0 0', scale: '1', easing: 'cubic-bezier(.2, .8, .4, 1)' }, { translate: `0 ${(-17 * much * s).toFixed(1)}px`, scale: String(1 + 0.05 * much), offset: 0.34, easing: 'cubic-bezier(.5, 0, .8, .6)' },
      { translate: '0 0', scale: '1', offset: 0.8 }, { translate: '0 0', scale: '1' },
    ] : [{ translate: '0 0', scale: '1' }, { translate: `0 ${(6 * much * s).toFixed(1)}px`, scale: String(1 - 0.04 * much), offset: 0.3 }, { translate: '0 0', scale: '1' }], { duration: up ? 340 : 280, delay: late }));
    const number = body.querySelector<HTMLElement>('.yg-strength');
    if (number) fromNow(number.animate([{ scale: '1' }, { scale: String(1 + (up ? 0.3 : 0.14) * much), offset: 0.3 }, { scale: '1' }], { duration: 320, delay: late, easing: 'ease-out' }));
    if (up && first) setTimeout(() => dust(footOf(body.parentElement), 0.25), late + 260);
  }, [lift?.key]); // eslint-disable-line react-hooks/exhaustive-deps
}
