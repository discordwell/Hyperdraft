/** Your cards: alike ones lie on each other, and they are kept in order (Pokémon, then what is played, then Energy). */
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Thing, usePlay } from '../../kit';
import { useAside } from '../../kit/Hand';
import { makesWay } from '../../kit/read';
import type { Card, PkBeat, PokemonBoard } from './types';
import { handCame } from './arrive';
import { inTray } from './lay';
import { Scan } from './Mon';
import { Back } from './signs';

const ORDER: Record<Card['kind'], number> = { 'Pokémon': 0, Supporter: 1, Item: 2, Tool: 3, Stadium: 4, Energy: 5 };
const STAGES = { Basic: 0, 'Stage 1': 1, 'Stage 2': 2 };

interface Heap { id: string; n: number; ghost: boolean; card: Card | undefined }

export function PokemonHand() {
  const { zone, card, raised, hold, bind, board, looking, pointer, preview, table: { moves, step: last, steps, lookingBack } } = usePlay<PokemonBoard>();
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, card: 0, read: 0 });
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const w = el.querySelector<HTMLElement>('.t-hand-gauge')?.offsetWidth ?? 0, read = el.querySelector<HTMLElement>('.t-read-gauge')?.offsetWidth ?? 0;
      setSize((was) => (was.width === el.clientWidth && was.card === w && was.read === read ? was : { width: el.clientWidth, card: w, read }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const away = inTray(board);
  useAside(box, away);

  const boards = useRef({ was: board, now: board });
  if (boards.current.now !== board) boards.current = { was: boards.current.now, now: board };
  const own = new Set(handCame(boards.current.was, board, last).filter((c) => c.from !== 'deck').map((c) => c.id)); // `Lands.tsx` brings them
  const all = zone('you.hand'), { ask } = board;
  const asked = ask?.where === 'hand' && away && !lookingBack ? ask.options.map((id) => card(id)?.name) : null;
  const shown = asked ? all.filter((s) => !asked.includes(card(s.id)?.name)) : all; // those lie in the tray
  const heaps = useMemo(() => {
    const by = new Map<string, Heap>();
    const named = new Set(moves.flatMap((m) => (m.source === null ? m.targets : [m.source, ...m.targets]))); // of cards alike, a move names one
    for (const s of shown) {
      const c = card(s.id);
      const key = c?.name ? `${c.name}${s.ghost ? '+' : ''}` : s.id;
      const heap = by.get(key);
      if (!heap) by.set(key, { id: s.id, n: 1, ghost: s.ghost, card: c?.name ? c : undefined });
      else {
        heap.n += 1;
        if (named.has(s.id) && !named.has(heap.id)) heap.id = s.id;
      }
    }
    // As many backs as come are ghosts. Where cards go in the same move the hand grows by fewer: then one back stands for all that are drawn, with their number. (Nobody can say of a hand that is not dealt yet.)
    const later: unknown = preview?.board.you.hand, drawn = Array.isArray(later) ? later.filter((c) => typeof c !== 'string').length : 0, backs = [...by.entries()].filter(([, h]) => h.ghost && !h.card);
    if (drawn > backs.length) {
      for (const [key] of backs) by.delete(key);
      by.set('drawn', { id: backs[0]?.[1].id ?? '?drawn', n: drawn, ghost: true, card: undefined });
    }
    const rank = (h: Heap) => (h.card ? ORDER[h.card.kind] * 10 + (h.card.stage ? STAGES[h.card.stage] : 0) : 99);
    return [...by.values()].sort((a, b) => rank(a) - rank(b));
  }, [shown, card, moves, preview]);

  // Eight cards against seven, until the match begins: two rounds of new players asked why (2026-12-27 and 29).
  const more = board.phase !== 'setup' || !all.length ? 0 : steps.slice(0, (last?.n ?? 0) + 1).flatMap((s) => s.beats as unknown as PkBeat[]).reduce((sum, b) => sum + (b.kind === 'mulligan' && b.seat === 'foe' ? b.more ?? 0 : 0), 0);
  const n = heaps.length;
  const step = n > 1 ? Math.min(size.card + 8, (size.width - size.card - 12) / (n - 1)) : 0;
  const inside = Math.max(0, (size.width - size.card * 1.5) / 2); // one that is raised grows, and stays in the window
  const read = hold === null && looking && !pointer.current.touch ? heaps.findIndex((h) => h.id === looking.id && !h.ghost) : -1; // the others make way for the one that is read
  const way = read < 0 ? null : makesWay({ n, up: read, wide: size.read, card: size.card, box: size.width, step });
  return (
    <div ref={box} className="t-hand pk-hand" data-hand="" role="group" aria-label="Your hand">
      <span className="t-hand-gauge" aria-hidden><i className="t-read-gauge" /></span>
      <span ref={bind('pk:hand:you')} className="pk-hand-mid" aria-hidden />
      {more > 0 && <b className="pk-more" style={{ '--x': `${((n - 1) / 2) * step + size.card / 2}px` } as CSSProperties} data-say="Their first hand had no Basic Pokémon and was dealt again. You drew so many more for it.">+{more}</b>}
      {heaps.map((h, i) => {
        const off = i - (n - 1) / 2;
        return (
          <Thing
            key={h.id} id={h.id} ghost={h.ghost} className="t-hand-card" data-id={h.id} data-kind={h.card?.kind} data-heap={h.n > 1 ? h.n : undefined} data-own-way={own.has(h.id) ? '' : undefined}
            data-raised={raised === h.id && hold === null ? '' : undefined}
            style={{ '--x': `${way ? way.at[i] : off * step}px`, '--up-x': `${Math.max(-inside, Math.min(inside, off * step))}px`, '--turn': `${off * (n > 9 ? 0.5 : 0.9)}deg`, '--sink': `${off * off * (n > 9 ? 0.35 : 0.7)}px`, zIndex: i + 1, ...(way && i === read && { '--read-x': `${way.middle}px` }) } as CSSProperties}
          >
            {h.card ? <Scan card={h.card} width={170} /> : <Back />}
            {h.n > 1 && <b className="pk-heap">×{h.n}</b>}
          </Thing>
        );
      })}
    </div>
  );
}
