/** What a number or a sign on the wall is (`data-say`), told while the pointer rests on it or a finger holds it.
 *  Cards tell about themselves (`play.look`); this is for everything that is not one. */
import { useEffect, useRef, useState } from 'react';
import type { Scp } from './types';

const REST = 260, HOLD = 460;

export function Says({ board }: { board: Scp }) {
  const own = useRef<HTMLDivElement>(null), cards = useRef(board.cards);
  cards.current = board.cards;
  const [said, setSaid] = useState<{ text: string; x: number; y: number; under: boolean } | null>(null);
  useEffect(() => {
    const root = own.current?.closest<HTMLElement>('.scp');
    if (!root) return;
    let timer = 0, from: { x: number; y: number } | null = null, on: DOMRect | null = null;
    const hush = () => {
      clearTimeout(timer);
      on = null;
      setSaid(null);
    };
    const inside = (r: DOMRect, x: number, y: number) => x >= r.left - 3 && x <= r.right + 3 && y >= r.top - 3 && y <= r.bottom + 3;
    const tell = (x: number, y: number) => {
      const over = document.elementFromPoint(x, y), card = over?.closest<HTMLElement>('[data-thing], [data-look]');
      const id = card?.dataset.thing ?? card?.dataset.look;
      if (!over || !root.contains(over) || over.closest('.scp-reveal, .scp-spread') || (id && id in cards.current)) return;
      const wall = root.querySelector('.scp-scene:not([data-gone])') ?? root;
      let best: HTMLElement | null = null, size = Infinity;
      for (const el of wall.querySelectorAll<HTMLElement>('[data-say]')) {
        const r = el.getBoundingClientRect(), area = r.width * r.height;
        if (area && area < size && inside(r, x, y)) [best, size] = [el, area];
      }
      if (!best) return;
      const r = on = best.getBoundingClientRect(), all = root.getBoundingClientRect(), under = r.top - all.top < 130;
      setSaid({ text: best.dataset.say!, under, x: Math.min(Math.max(r.left + r.width / 2 - all.left, 142), all.width - 142), y: (under ? r.bottom + 8 : r.top - 8) - all.top });
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 9) clearTimeout(timer);
        return;
      }
      if (on && !e.buttons && inside(on, e.clientX, e.clientY)) return;
      if (on) hush();
      clearTimeout(timer);
      if (!e.buttons) timer = window.setTimeout(tell, REST, e.clientX, e.clientY);
    };
    const down = (e: PointerEvent) => {
      hush();
      if (e.pointerType !== 'touch') return;
      from = { x: e.clientX, y: e.clientY };
      timer = window.setTimeout(tell, HOLD, e.clientX, e.clientY);
    };
    const up = () => clearTimeout(timer);
    const listen: [string, (e: PointerEvent) => void][] = [['pointermove', move], ['pointerdown', down], ['pointerup', up], ['pointercancel', up]];
    for (const [name, f] of listen) document.addEventListener(name, f as EventListener);
    document.documentElement.addEventListener('pointerleave', hush);
    return () => {
      hush();
      for (const [name, f] of listen) document.removeEventListener(name, f as EventListener);
      document.documentElement.removeEventListener('pointerleave', hush);
    };
  }, []);
  return <div ref={own} className="scp-says" role="status">{said && <p data-under={said.under ? '' : undefined} style={{ left: said.x, top: said.y }}>{said.text}</p>}</div>;
}
