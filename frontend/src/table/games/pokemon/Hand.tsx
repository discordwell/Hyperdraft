/** Your cards: alike ones lie on each other, and they are kept in order (Pokémon, then what is played, then Energy). */
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Thing, usePlay } from '../../kit';
import type { Card, PokemonBoard } from './types';
import { handCame } from './arrive';
import { Scan } from './Mon';
import { Back } from './signs';

const ORDER: Record<Card['kind'], number> = { 'Pokémon': 0, Supporter: 1, Item: 2, Tool: 3, Stadium: 4, Energy: 5 };
const STAGES = { Basic: 0, 'Stage 1': 1, 'Stage 2': 2 };

interface Heap { id: string; n: number; ghost: boolean; picked: boolean; card: Card | undefined }

export function PokemonHand() {
  const { zone, card, aimed, raised, hold, bind, board, table: { moves, step: last } } = usePlay<PokemonBoard>();
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, card: 0 });
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const w = el.querySelector<HTMLElement>('.t-hand-gauge')?.offsetWidth ?? 0;
      setSize((was) => (was.width === el.clientWidth && was.card === w ? was : { width: el.clientWidth, card: w }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const boards = useRef({ was: board, now: board });
  if (boards.current.now !== board) boards.current = { was: boards.current.now, now: board };
  const own = new Set(handCame(boards.current.was, board, last).filter((c) => c.from !== 'deck').map((c) => c.id)); // `Lands.tsx` brings them
  const all = zone('you.hand'), shown = aimed ? all : all.filter((c) => !c.ghost); // what a move will bring is seen while one looks at it, and then it comes
  const heaps = useMemo(() => {
    const by = new Map<string, Heap>();
    const named = new Set(moves.flatMap((m) => (m.source === null ? m.targets : [m.source, ...m.targets]))); // of cards alike, a move names one
    const chosen = new Set(board.ask?.picked);
    for (const s of shown) {
      const c = card(s.id);
      const picked = chosen.has(s.id);
      const key = c?.name ? `${c.name}${s.ghost ? '+' : ''}${picked ? '*' : ''}` : s.id;
      const heap = by.get(key);
      if (!heap) by.set(key, { id: s.id, n: 1, ghost: s.ghost, picked, card: c?.name ? c : undefined });
      else {
        heap.n += 1;
        if (named.has(s.id) && !named.has(heap.id)) heap.id = s.id;
      }
    }
    const rank = (h: Heap) => (h.card ? ORDER[h.card.kind] * 10 + (h.card.stage ? STAGES[h.card.stage] : 0) : 99);
    return [...by.values()].sort((a, b) => rank(a) - rank(b));
  }, [shown, card, moves, board.ask]);

  const n = heaps.length;
  const step = n > 1 ? Math.min(size.card + 8, (size.width - size.card - 12) / (n - 1)) : 0;
  const inside = Math.max(0, (size.width - size.card * 1.5) / 2); // one that is raised grows, and stays in the window
  return (
    <div ref={box} className="t-hand pk-hand" data-hand="" role="group" aria-label="Your hand">
      <span className="t-hand-gauge" aria-hidden />
      <span ref={bind('pk:hand:you')} className="pk-hand-mid" aria-hidden />
      {heaps.map((h, i) => {
        const off = i - (n - 1) / 2;
        return (
          <Thing
            key={h.id} id={h.id} ghost={h.ghost} className="t-hand-card" data-id={h.id} data-kind={h.card?.kind} data-heap={h.n > 1 ? h.n : undefined} data-picked={h.picked ? '' : undefined} data-own-way={own.has(h.id) ? '' : undefined}
            data-raised={raised === h.id && hold === null ? '' : undefined}
            style={{ '--x': `${off * step}px`, '--up-x': `${Math.max(-inside, Math.min(inside, off * step))}px`, '--turn': `${off * (n > 9 ? 0.5 : 0.9)}deg`, '--sink': `${off * off * (n > 9 ? 0.35 : 0.7)}px`, zIndex: i + 1 } as CSSProperties}
          >
            {h.card ? <Scan card={h.card} width={170} /> : <Back />}
            {h.n > 1 && <b className="pk-heap">×{h.n}</b>}
          </Thing>
        );
      })}
    </div>
  );
}
