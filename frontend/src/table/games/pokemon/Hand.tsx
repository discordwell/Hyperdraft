/** Your cards: alike ones lie on each other, and they are kept in order (Pokémon, then what is played, then Energy). */
import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Thing, usePlay } from '../../kit';
import { useStepsAside } from '../../kit/Hand';
import { makesWay, stepsAside } from '../../kit/read';
import type { Card, PkBeat, PokemonBoard } from './types';
import { handCame } from './arrive';
import { Chosen, inTray } from './lay';
import { Scan } from './Mon';
import { Back } from './signs';

const ORDER: Record<Card['kind'], number> = { 'Pokémon': 0, Supporter: 1, Item: 2, Tool: 3, Stadium: 4, Energy: 5 };
const STAGES = { Basic: 0, 'Stage 1': 1, 'Stage 2': 2 };

interface Size { width: number; card: number; read: number }
interface Heap { id: string; n: number; ghost: boolean; card: Card | undefined }

export function PokemonHand() {
  const { zone, card, raised, hold, laid, bind, board, looking, pointer, preview, table: { moves, step: last, steps, lookingBack } } = usePlay<PokemonBoard>();
  const box = useRef<HTMLDivElement>(null);
  const away = inTray(board);
  const [many, setMany] = useState(false);
  const [sizes, setSizes] = useState<{ open: Size; tray?: Size }>({ open: { width: 0, card: 0, read: 0 } });
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const now: Size = { width: el.clientWidth, card: el.querySelector<HTMLElement>('.t-hand-gauge')?.offsetWidth ?? 0, read: el.querySelector<HTMLElement>('.t-read-gauge')?.offsetWidth ?? 0 };
      const at = el.closest<HTMLElement>('.pk')?.dataset.tray === undefined ? 'open' : 'tray';
      setSizes((was) => (was[at]?.width === now.width && was[at]?.card === now.card && was[at]?.read === now.read ? was : { ...was, [at]: now }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [away, many]); // also as the tray closes: on a phone the row is as wide with it as without, and who had opened the page in a question had all cards on one heap afterwards (2026-12-29)

  // each card goes to its new place by itself (motion.tsx); the row must not go too: they jumped to the right and lay on each other (2026-12-29)
  // Beside a tray it is known at once how small the hand is there (`.pk[data-tray] .pk-hand`): measured a moment later, the cards had set out for other places, and lay on each other on the way.
  const open = sizes.open.width ? sizes.open : sizes.tray ?? sizes.open, size = !away ? open : sizes.tray ?? (typeof window !== 'undefined' && window.innerWidth > 700 ? { ...open, width: (open.card / 150) * 302, card: (open.card / 150) * 112 } : open);
  const boards = useRef({ was: board, now: board });
  if (boards.current.now !== board) boards.current = { was: boards.current.now, now: board };
  const own = new Set(handCame(boards.current.was, board, last).filter((c) => c.from !== 'deck').map((c) => c.id)); // `Lands.tsx` brings them
  const all = zone('you.hand'), { ask } = board;
  const shown = all, several = ask?.where === 'hand' && !!ask.lay?.of && !lookingBack; // several are asked for: cards alike lie beside each other, for each of them can be pressed
  const heaps = useMemo(() => {
    const by = new Map<string, Heap>();
    const named = new Set(moves.flatMap((m) => (m.source === null ? m.targets : [m.source, ...m.targets]))); // of cards alike, a move names one
    for (const s of shown) {
      const c = card(s.id);
      const key = c?.name && !several ? `${c.name}${s.ghost ? '+' : ''}` : s.id;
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
  }, [shown, card, moves, preview, several]);

  // Eight cards against seven, until the match begins: two rounds of new players asked why (2026-12-27 and 29).
  const more = board.phase !== 'setup' || !all.length ? 0 : steps.slice(0, (last?.n ?? 0) + 1).flatMap((s) => s.beats as unknown as PkBeat[]).reduce((sum, b) => sum + (b.kind === 'mulligan' && b.seat === 'foe' ? b.more ?? 0 : 0), 0);
  const n = heaps.length;
  useLayoutEffect(() => setMany(n > 9), [n]); // they are smaller then, on a phone held sideways, and measured again
  const step = n > 1 ? Math.min(size.card + 8, (size.width - size.card - 12) / (n - 1)) : 0;
  const inside = Math.max(0, (size.width - size.card * 1.5) / 2); // one that is raised grows, and stays in the window
  const read = hold === null && looking && !pointer.current.touch ? heaps.findIndex((h) => h.id === looking.id && !h.ghost) : -1; // the others make way for the one that is read
  const way = read < 0 ? null : makesWay({ n, up: read, wide: size.read, card: size.card, box: size.width, step }), lies = heaps.map((_, i) => (i - (n - 1) / 2) * step);
  const asides = useStepsAside(heaps.map((h) => h.id), way ? read : -1, lies, () => (way ? stepsAside({ up: read, wide: size.read, card: size.card, middle: way.middle, lies, box: size.width }) : []));
  return (
    <div ref={box} className="t-hand pk-hand" data-hand="" data-many={heaps.length > 9 ? '' : undefined} role="group" aria-label="Your hand">
      <span className="t-hand-gauge" aria-hidden><i className="t-read-gauge" /></span>
      <span ref={bind('pk:hand:you')} className="pk-hand-mid" aria-hidden />
      {more > 0 && <b className="pk-dealt-more" style={{ '--x': `${((n - 1) / 2) * step + size.card / 2}px` } as CSSProperties} aria-label="More cards for you" data-say={`Their first hand had no Basic Pokémon and was dealt again. You drew ${more} more card${more > 1 ? 's' : ''} for it.`}><Back />+{more}</b>}
      {heaps.map((h, i) => {
        const off = i - (n - 1) / 2;
        return (
          <Thing
            key={h.id} id={h.id} ghost={h.ghost} className="t-hand-card" data-lies={Math.round(asides.lies(i))} data-id={h.id} data-kind={h.card?.kind} data-heap={h.n > 1 ? h.n : undefined} data-own-way={own.has(h.id) ? '' : undefined}
            data-raised={raised === h.id && hold === null ? '' : undefined} data-laid={laid.has(h.id) ? '' : undefined}
            data-goes={hold && hold.source !== h.id && !h.ghost && h.card && /^(leaves|moves)$/.test(preview?.fate(h.id)?.kind ?? '') ? '' : undefined /* with the card that is held: the whole hand, for Iono and Professor's Research */}
            style={{ '--x': `${way ? way.at[i] - asides.by(i) : off * step}px`, '--up-x': `${Math.max(-inside, Math.min(inside, off * step))}px`, '--turn': `${off * (n > 9 ? 0.5 : 0.9)}deg`, '--sink': `${off * off * (n > 9 ? 0.35 : 0.7)}px`, zIndex: i + 1, ...(way && i === read && { '--read-x': `${way.middle}px` }) } as CSSProperties}
          >
            {h.card ? <Scan card={h.card} width={170} /> : <Back />}
            {h.n > 1 && <b className="pk-heap">×{h.n}</b>}
            {laid.has(h.id) && <Chosen />}
          </Thing>
        );
      })}
    </div>
  );
}
