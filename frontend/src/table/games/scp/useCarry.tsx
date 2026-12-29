/** Something carried under the pointer that is no card: a match, a lamp, one of the crew. The kit carries what has a move
 *  of its own; these stand for moves that start nowhere, and find theirs by what they are held over. */
import { useCallback, useEffect, useRef, useState, type PointerEvent as Press } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import type { Move } from '../../types';
import type { Scp } from './types';

export interface Carried {
  x: number;
  y: number;
  from: { x: number; y: number };
}

/** `ended`: it was let go there, with the move it makes, or with none: it goes back. */
export function useCarry(find: (under: Element | null) => Move | null, tapped?: () => void, ended?: (at: { x: number; y: number }, move: Move | null) => void) {
  const play = usePlay<Scp>();
  const [at, setAt] = useState<Carried | null>(null);
  const live = useRef({ play, find, tapped, ended });
  live.current = { play, find, tapped, ended };
  const held = useRef<{ pointer: number; x: number; y: number; far: boolean; read: boolean; move: Move | null } | null>(null);
  const over = useCallback((x: number, y: number) => {
    const move = live.current.find(document.elementFromPoint(x, y));
    if (held.current && held.current.move !== move) {
      held.current.move = move;
      live.current.play.rest(move);
      if (move) say('aim');
    }
  }, []);
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const h = held.current;
      if (!h || h.pointer !== e.pointerId) return;
      if (!h.far && Math.hypot(e.clientX - h.x, e.clientY - h.y) < 7) return;
      if (h.read) live.current.play.look(null); // also when it had set out already and rested on its way: the panel stayed, darkened the cells and nothing could be aimed at (2026-12-29)
      h.read = false;
      if (!h.far) live.current.play.drop(); // only now: a finger that rests on it to read leaves the card taken up where it is (2026-12-23)
      h.far = true;
      setAt({ x: e.clientX, y: e.clientY, from: { x: h.x, y: h.y } });
      over(e.clientX, e.clientY);
    };
    const up = (e: PointerEvent) => {
      const h = held.current;
      if (!h || h.pointer !== e.pointerId) return;
      if (e.type === 'pointercancel' && !e.isTrusted) { // it has rested so long that it was told what this is (`reading.ts`): the finger lies there yet, and may pull (2026-12-27)
        h.read = true;
        return;
      }
      held.current = null;
      setAt(null);
      const { play: p } = live.current;
      if (h.far) live.current.ended?.({ x: e.clientX, y: e.clientY }, e.type === 'pointerup' ? h.move : null);
      if (h.far && e.type === 'pointerup' && h.move) p.make(h.move);
      else p.rest(null);
      if (!h.far && !h.read && e.type === 'pointerup') live.current.tapped?.();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [over]);
  const take = useCallback((e: Press<HTMLElement>) => {
    if (e.button !== 0 || !live.current.play.table.yours || live.current.play.sent) return;
    if (e.pointerType !== 'mouse' && e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    held.current = { pointer: e.pointerId, x: e.clientX, y: e.clientY, far: false, read: false, move: null };
  }, []);
  return { at, take };
}
