/** The pump and the coin are taken up too, and brought to a Trader: the pump is one Debt more, the coin pays one back. Who can take it is
 *  lit, what comes of it is seen while it is held there, and where it cannot be it says why (2026-12-24: a newcomer carried the pump to
 *  his calf, on the desk and with a finger, and nothing answered). */
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import type { Move } from '../../types';
import type { FinanceBoard } from './types';

export const KINDS = { pump: 'borrow', cash: 'repay' } as const;
export type Way = keyof typeof KINDS;

/** px: a press that wanders less is a press; a finger holds a tool from below; so close beside a Trader still is on it. */
const PULLS = 9, UNDER = 34, BESIDE = 24;

/** The move that this tool makes on that Trader: one Debt, or the one that says why not. */
export const doesOn = (moves: readonly Move[], way: Way, id: string): Move | undefined =>
  moves.filter((m) => m.kind === KINDS[way] && m.source === id).sort((a, b) => Number(a.why_not !== null) - Number(b.why_not !== null) || (a.x ?? 0) - (b.x ?? 0))[0];

export function refusal(board: FinanceBoard, moves: readonly Move[], way: Way, id: string): string | null {
  const move = doesOn(moves, way, id), card = board.cards[id];
  if (move) return move.why_not;
  if (card?.side === 'foe') return way === 'pump' ? 'Only your own Traders borrow for you' : 'You pay back only what your own Traders owe';
  return way === 'cash' ? 'It has no Debt' : card?.credit ? 'Its Credit is used up' : 'It has no Credit';
}

export function useTool() {
  const { board, table, hold, sent, rest, make, note, look, el } = usePlay<FinanceBoard>();
  const [pulled, setPulled] = useState<{ way: Way; over: string | null } | null>(null);
  const from = useRef<{ x: number; y: number; way: Way } | null>(null), was = useRef(pulled), moved = useRef(false);
  was.current = pulled;
  const free = table.yours && board.phase === 'main' && !hold && !sent, { moves } = table;
  const over = pulled?.over ?? null, way = pulled?.way;
  useEffect(() => { // whom it can go to is lit, and whom it is held over more
    if (!way) return;
    const lit = board.you.floor.filter((id) => doesOn(moves, way, id)?.why_not === null).flatMap((id) => { const it = el(`thing:${id}`); return it ? [[id, it] as const] : []; });
    for (const [id, it] of lit) it.dataset.takes = id === over ? 'over' : '';
    return () => { for (const [, it] of lit) delete it.dataset.takes; };
  }, [way, over, board, moves, el]);
  const home = useCallback((on: HTMLElement) => {
    from.current = null;
    on.style.transition = 'translate .22s cubic-bezier(.3, .8, .3, 1)';
    on.style.translate = '';
    if (!was.current) return;
    setPulled(was.current = null);
    rest(null);
  }, [rest]);
  const under = (x: number, y: number): string | null => {
    let best: [number, string] | null = null;
    for (const id of [...board.you.floor, ...board.foe.floor]) {
      const r = el(`thing:${id}`)?.getBoundingClientRect();
      if (!r) continue;
      const off = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom)), far = off + Math.hypot(r.left + r.width / 2 - x, r.top + r.height / 2 - y) / 1000;
      if (off <= BESIDE && (!best || far < best[0])) best = [far, id];
    }
    return best && best[1];
  };
  const on = (tool: Way) => ({
    'data-pulled': way === tool ? '' : undefined,
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      moved.current = false;
      if (e.button !== 0 || !free) return;
      from.current = { x: e.clientX, y: e.clientY, way: tool };
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const at = from.current, it = e.currentTarget;
      if (!at || (!was.current && Math.hypot(e.clientX - at.x, e.clientY - at.y) < PULLS)) return;
      if (!free) return home(it); // the match has moved on
      if (!was.current) {
        moved.current = true;
        look(null);
        say('lift');
      }
      const up = e.pointerType === 'mouse' ? 0 : UNDER;
      it.style.transition = 'none';
      it.style.translate = `${e.clientX - at.x}px ${e.clientY - at.y - up}px`;
      const to = under(e.clientX, e.clientY - up);
      if (was.current && was.current.over === to) return;
      setPulled(was.current = { way: tool, over: to });
      const move = to === null ? undefined : doesOn(moves, tool, to);
      rest(move?.why_not === null ? move : null);
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      const to = was.current?.over ?? null;
      home(e.currentTarget);
      if (to === null || !free) return;
      const move = doesOn(moves, tool, to), why = refusal(board, moves, tool, to);
      if (move && why === null) make(move);
      else note(why, `thing:${to}`);
    },
    onPointerCancel: (e: PointerEvent<HTMLElement>) => home(e.currentTarget),
    onClickCapture: (e: { stopPropagation(): void }) => { if (moved.current) e.stopPropagation(); }, // the end of a pull is no press
  });
  return { pulled: way ?? null, on };
}
