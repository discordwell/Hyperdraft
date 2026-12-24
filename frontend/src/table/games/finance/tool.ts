/** The pump and the coin are taken up too, and brought to a Trader: the pump is one Debt more, the coin pays one back. Who can take it is
 *  lit, what comes of it is seen while it is held there, and where it cannot be it says why (2026-12-24: a newcomer carried the pump to
 *  his calf, on the desk and with a finger, and nothing answered). Laid on somebody it stands there, and each pull down on it is one Debt more. */
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import type { Move } from '../../types';
import { pumped } from './blow';
import { strokeCoin } from './Life';
import { handAt } from './pull';
import type { FinanceBoard } from './types';

export const KINDS = { pump: 'borrow', cash: 'repay' } as const;
export type Way = keyof typeof KINDS;

/** px: a press that wanders less is a press; a finger holds a tool from below; so close beside a Trader still is on it. */
const PULLS = 9, UNDER = 34, BESIDE = 24;

/** Once it has been pumped with it stays with him while the hand goes no farther than this, px: down again and again, or a little aside. */
const LIES = { x: 48, y: 110 };

/** The moves that this tool makes on that Trader, one Debt first, or those that say why not. */
export const doesOn = (moves: readonly Move[], way: Way, id: string): Move[] =>
  moves.filter((m) => m.kind === KINDS[way] && m.source === id).sort((a, b) => Number(a.why_not !== null) - Number(b.why_not !== null) || (a.x ?? 0) - (b.x ?? 0));

/** A stroke is felt and heard: higher as the rubber gets tighter; a coin comes out for it, or goes in. */
export function stroke(el: (key: string) => HTMLElement | null, way: Way, k: number) {
  const back = way === 'cash';
  pumped.at = performance.now();
  say(back ? 'vent' : `pump${Math.min(5, k)}`, { pan: -0.6 });
  say('coin', { after: 0.23, gain: -2, pan: -0.7 });
  strokeCoin(el('place:pump')?.closest('.fi')?.querySelector<HTMLElement>('.fi-coins') ?? null, el('place:pump'), el('place:cash'), back);
}

export function refusal(board: FinanceBoard, moves: readonly Move[], way: Way, id: string): string | null {
  const [move] = doesOn(moves, way, id), card = board.cards[id];
  if (move) return move.why_not;
  if (card?.side === 'foe') return way === 'pump' ? 'Only your own Traders borrow for you' : 'You pay back only what your own Traders owe';
  return way === 'cash' ? 'It has no Debt' : card?.credit ? 'Its Credit is used up' : 'It has no Credit';
}

export function useTool() {
  const { board, table, hold, sent, rest, make, note, look, el } = usePlay<FinanceBoard>();
  const [pulled, setPulled] = useState<{ way: Way; over: string | null } | null>(null), [n, setN] = useState(0), [asks, setAsks] = useState(false);
  const from = useRef<{ x: number; y: number; way: Way } | null>(null), was = useRef(pulled), moved = useRef(false);
  /** The hand at it, since it is held over somebody: the strokes there are, and where the first was made. */
  const hand = useRef<(ReturnType<typeof handAt> & { strokes: Move[]; made: number; lies: { x: number; y: number } | null }) | null>(null);
  was.current = pulled;
  const free = table.yours && board.phase === 'main' && !hold && !sent, { moves } = table;
  const over = pulled?.over ?? null, way = pulled?.way;
  useEffect(() => { // whom it can go to is lit, and whom it is held over more
    if (!way) return;
    const lit = board.you.floor.filter((id) => doesOn(moves, way, id)[0]?.why_not === null).flatMap((id) => { const it = el(`thing:${id}`); return it ? [[id, it] as const] : []; });
    for (const [id, it] of lit) it.dataset.takes = id === over ? 'over' : '';
    return () => { for (const [, it] of lit) delete it.dataset.takes; };
  }, [way, over, board, moves, el]);
  const leaves = useCallback((on: HTMLElement) => {
    hand.current?.gone();
    hand.current = null;
    on.style.removeProperty('--down');
    setN(0);
    setAsks(false);
  }, []);
  useEffect(() => () => hand.current?.gone(), []);
  const home = useCallback((on: HTMLElement) => {
    from.current = null;
    leaves(on);
    on.style.transition = 'translate .22s cubic-bezier(.3, .8, .3, 1)';
    on.style.translate = '';
    if (!was.current) return;
    setPulled(was.current = null);
    rest(null);
  }, [rest, leaves]);
  /** Held over `to`: what one Debt does is seen at once, and it lies there from the first stroke on. */
  const comesTo = (on: HTMLElement, tool: Way, to: string | null, at: { x: number; y: number }) => {
    leaves(on);
    const strokes = to === null ? [] : doesOn(moves, tool, to).filter((m) => m.why_not === null);
    rest(strokes[0] ?? null);
    if (!strokes.length) return;
    if (strokes.length > 1) for (const m of strokes) void table.look(m); // each is known by the time its stroke comes
    let here = at;
    const own = handAt(at, {
      most: strokes.length,
      carried: true,
      pull: (k) => {
        if (!hand.current) return;
        hand.current.made = k;
        hand.current.lies ??= here;
        rest(strokes[k - 1]);
        setN(k);
        stroke(el, tool, k);
      },
      refuse: () => say('refuse', { pan: -0.6 }),
      down: (part) => on.style.setProperty('--down', String(part)),
      asks: setAsks,
    });
    hand.current = { strokes, made: 0, lies: null, gone: own.gone, to: (x, y) => { here = { x, y }; own.to(x, y); } };
  };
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
      const lies = hand.current?.lies;
      if (lies && Math.abs(e.clientX - lies.x) < LIES.x && Math.abs(e.clientY - lies.y) < LIES.y) return hand.current!.to(e.clientX, e.clientY);
      const up = e.pointerType === 'mouse' ? 0 : UNDER;
      it.style.transition = 'none';
      it.style.translate = `${e.clientX - at.x}px ${e.clientY - at.y - up}px`;
      const to = under(e.clientX, e.clientY - up);
      if (was.current && was.current.over === to && !lies) return hand.current?.to(e.clientX, e.clientY);
      setPulled(was.current = { way: tool, over: to });
      comesTo(it, tool, to, { x: e.clientX, y: e.clientY });
    },
    onPointerUp: (e: PointerEvent<HTMLElement>) => {
      const to = was.current?.over ?? null, made = hand.current?.made ?? 0;
      home(e.currentTarget);
      if (to === null || !free) return;
      const move = doesOn(moves, tool, to)[Math.max(0, made - 1)], why = refusal(board, moves, tool, to);
      if (move && why === null) make(move);
      else note(why, `thing:${to}`);
    },
    onPointerCancel: (e: PointerEvent<HTMLElement>) => home(e.currentTarget),
    onClickCapture: (e: { stopPropagation(): void }) => { if (moved.current) e.stopPropagation(); }, // the end of a pull is no press
  });
  return { pulled: way ?? null, n, asks, on };
}
