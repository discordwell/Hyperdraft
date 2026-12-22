/** Your cards: alike ones lie on each other, and they are kept in order (Pokémon, then what is played, then Energy). */
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Thing, usePlay } from '../../kit';
import type { Card, PokemonBoard } from './types';
import { Scan } from './Mon';
import { Back } from './signs';

const ORDER: Record<Card['kind'], number> = { 'Pokémon': 0, Supporter: 1, Item: 2, Tool: 3, Stadium: 4, Energy: 5 };
const STAGES = { Basic: 0, 'Stage 1': 1, 'Stage 2': 2 };

interface Heap { id: string; n: number; ghost: boolean; card: Card | undefined }

export function PokemonHand() {
  const { zone, card, raised, hold, bind } = usePlay<PokemonBoard>();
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

  const shown = zone('you.hand');
  const heaps = useMemo(() => {
    const by = new Map<string, Heap>();
    for (const s of shown) {
      const c = card(s.id);
      const key = c?.name ? `${c.name}${s.ghost ? '+' : ''}` : s.id;
      const heap = by.get(key);
      if (heap) heap.n += 1;
      else by.set(key, { id: s.id, n: 1, ghost: s.ghost, card: c?.name ? c : undefined });
    }
    const rank = (h: Heap) => (h.card ? ORDER[h.card.kind] * 10 + (h.card.stage ? STAGES[h.card.stage] : 0) : 99);
    return [...by.values()].sort((a, b) => rank(a) - rank(b));
  }, [shown, card]);

  const n = heaps.length;
  const step = n > 1 ? Math.min(size.card + 8, (size.width - size.card - 12) / (n - 1)) : 0;
  return (
    <div ref={box} className="t-hand pk-hand" data-hand="" role="group" aria-label="Your hand">
      <span className="t-hand-gauge" aria-hidden />
      <span ref={bind('pk:hand:you')} className="pk-hand-mid" aria-hidden />
      {heaps.map((h, i) => {
        const off = i - (n - 1) / 2;
        return (
          <Thing
            key={h.id} id={h.id} ghost={h.ghost} className="t-hand-card" data-heap={h.n > 1 ? h.n : undefined}
            data-raised={raised === h.id && hold === null ? '' : undefined}
            style={{ '--x': `${off * step}px`, '--turn': `${off * (n > 9 ? 0.5 : 0.9)}deg`, '--sink': `${off * off * (n > 9 ? 0.35 : 0.7)}px`, zIndex: i + 1 } as CSSProperties}
          >
            {h.card ? <Scan card={h.card} width={170} /> : <Back />}
            {h.n > 1 && <b className="pk-heap">×{h.n}</b>}
          </Thing>
        );
      })}
    </div>
  );
}
