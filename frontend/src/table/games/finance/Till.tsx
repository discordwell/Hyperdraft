/** Your ledge on the left. Cash is a coin, credit is a pump: a Trader brought to the pump borrows, brought to the coin it pays back. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { say } from '../../audio';
import { Pile, Place, Stat, usePlay } from '../../kit';
import type { Move } from '../../types';
import { pumped } from './blow';
import { handAt } from './pull';
import { Coin, Crate, Fitted, Slip, minus } from './signs';
import { Discard } from './Street';
import { KINDS, doesOn, refusal, stroke, useTool, type Way } from './tool';
import TERMS from './terms.json';
import type { FinanceBoard } from './types';

/** Laid on the pump, a Trader borrows one Debt, and one more for each pull down on the handle; the board shows each. Let go, it
 *  has borrowed that many. On the coin it pays back the same way. Tapped there, it is asked how much. Gives back the strokes so far. */
function usePouring(): { n: number; into: Way | null; asks: boolean } {
  const { hold, by, aim, ways, rest, make, table, sent, el, pointer } = usePlay<FinanceBoard>();
  const [n, setN] = useState(0), [asks, setAsks] = useState(false);
  const into = !ways && by !== 'tap' && hold?.source ? (aim === 'place:pump' ? 'pump' : aim === 'place:cash' ? 'cash' : null) : null;
  const source = hold?.source;
  const { moves } = table;
  const look = useRef(table.look);
  look.current = table.look;
  /** The amount that letting go would make. `tapped`: with a finger or a key, which are asked. */
  const poured = useRef<Move | null>(null), tapped = useRef(false);
  if (!ways) tapped.current = by === 'tap';
  useEffect(() => {
    const strokes = into && source ? doesOn(moves, into, source).filter((m) => m.why_not === null) : [], on = into && el(`place:${into}`);
    if (!on || !strokes.length) return;
    if (strokes.length > 1) for (const m of strokes) void look.current(m); // each is known by the time its stroke comes
    const hand = handAt(pointer.current, {
      most: strokes.length,
      reached: (x, y) => { const r = on.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top - r.height * 0.35 && y <= r.bottom; },
      pull: (k) => {
        poured.current = strokes[k - 1];
        rest(poured.current);
        setN(k);
        stroke(el, into, k);
      },
      refuse: () => say('refuse', { pan: -0.6 }),
      down: (part) => on.style.setProperty('--down', String(part)),
      asks: setAsks,
    });
    const move = (e: PointerEvent) => hand.to(e.clientX, e.clientY);
    window.addEventListener('pointermove', move);
    return () => {
      window.removeEventListener('pointermove', move);
      hand.gone();
      on.style.removeProperty('--down');
      setN(0);
      setAsks(false);
      if (poured.current) rest(null, poured.current);
      poured.current = null;
    };
  }, [into, source, moves, rest, el, pointer]);
  /** It stood in the street all the while: the frame has nothing to bring home from the pump. */
  const stays = useCallback((id: string | null | undefined) => {
    const it = id ? el(`thing:${id}`) : null;
    if (!it) return;
    it.dataset.ownWay = '';
    setTimeout(() => delete it.dataset.ownWay, 1500);
  }, [el]);
  useLayoutEffect(() => {
    if (!sent || (aim !== 'place:pump' && aim !== 'place:cash')) return;
    stays(source);
    if (n) pumped.at = performance.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sent, aim, stays]);
  // Laid on and let go, it is as many as were pulled; let go at once, one.
  useLayoutEffect(() => {
    if (!ways || tapped.current || !ways.every((m) => m.source === source && (m.kind === 'borrow' || m.kind === 'repay'))) return;
    const move = poured.current ?? ways.filter((m) => m.why_not === null).sort((a, b) => a.x! - b.x!)[0];
    if (!move) return;
    if (poured.current) pumped.at = performance.now();
    poured.current = null;
    stays(source);
    make(move);
  }, [ways, make, stays, source]);
  return { n, into, asks };
}

export function Till({ pumping }: { pumping: boolean }) {
  const { open, board, hold, note, table, sent, aim } = usePlay<FinanceBoard>();
  const air = open('place:pump'), pay = open('place:cash');
  const laid = usePouring(), tool = useTool(), { n, into, asks } = tool.n ? { ...tool, into: tool.pulled } : laid;
  const brought = useRef<string | null>(null); // who was held as it was pressed: the frame has put him back by the time of the click
  const ask = (e: MouseEvent) => {
    const way = (e.target as HTMLElement).closest<HTMLElement>('[data-place=pump], [data-place=cash]')?.dataset.place as Way | undefined;
    if (hold || !table.yours || !way) return;
    const why = brought.current && refusal(board, table.moves, way, brought.current);
    if (why) return note(why, `place:${way}`); // "Bring a Trader to the pump" was said to who had just done it (2026-12-29)
    const can = table.moves.some((m) => m.kind === KINDS[way] && m.why_not === null);
    note(way === 'pump' ? (can ? 'Bring a Trader to the pump' : 'None of your Traders can take more Debt now')
      : can ? 'Bring a Trader to the coin: it pays back a Debt' : table.moves.find((m) => m.kind === 'repay' && m.x)?.why_not ?? 'None of your Traders has a Debt', `place:${way}`);
  };
  /** What it does there, and how often it has. */
  const says = (way: Way, word: string) => <>{word}{into === way && n > 0 && ` ${n}`}{into === way && asks && <em aria-label="Pull down for more"><svg viewBox="0 0 24 24" aria-hidden><path d="M4 3l8 8 8-8M4 12l8 8 8-8" /></svg></em>}</>;
  return (
    <div className="fi-till" data-pouring={n ? into : undefined} data-pulling={tool.pulled ?? undefined} data-poured={sent && (aim === 'place:pump' || aim === 'place:cash') ? '' : undefined} onPointerDownCapture={() => { brought.current = hold?.source ?? null; }} onClick={ask}>
      <Place name="cash" exact meant className="fi-cash" {...tool.on('cash')} label="Your Cash" title={TERMS.Cash}>
        <Stat of="you.cash" floats={false} label="Your Cash" />
        <small data-now={pay || tool.pulled === 'cash' ? '' : undefined}>{says('cash', pay || tool.pulled === 'cash' ? 'Pay back' : 'Cash')}</small>
      </Place>
      <Coin className="fi-next-cash" data-say={`Your next turn begins with ${board.you.cash_next_turn} Cash. What is left now is gone by then.`}>{board.you.cash_next_turn}</Coin>
      {table.yours && !pay && table.moves.some((m) => m.kind === 'repay' && m.why_not === null) && <span className="fi-owed" data-say="A Trader laid on the Cash pays back its Debt, 1 Cash for each."><Slip /></span>}
      <Pile of="you.library" label="Your library" className="fi-pile"><Crate />{board.you.library === 0 && <span className="fi-dry" title={`With no card left to draw you lose ${board.you.empty_draw_costs} Capital`}><Slip>{minus(-board.you.empty_draw_costs)}</Slip></span>}</Pile>
      <Discard who="you" />
      <Place name="pump" exact meant className="fi-pump" {...tool.on('pump')} label="Borrow" title="A Trader laid on it takes 1 Debt: 1 Cash now, and 1 more Attack. Each pull down is 1 Debt more." data-pumping={pumping && !n ? '' : undefined}>
        <Fitted name="handle" className="fi-handle" /><Fitted name="pump" />
        <small data-now={air || tool.pulled === 'pump' ? '' : undefined}>{says('pump', 'Borrow')}</small>
      </Place>
    </div>
  );
}
