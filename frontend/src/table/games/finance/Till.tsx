/** Your ledge on the left. Cash is a coin, credit is a pump: a Trader brought to the pump borrows, brought to the coin it pays back. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from 'react';
import { say } from '../../audio';
import { Pile, Place, Stat, usePlay } from '../../kit';
import { read, write } from '../../memory';
import type { Move } from '../../types';
import { pumped } from './blow';
import { strokeCoin } from './Life';
import { RESTS_MS, STILL_PX, downBy, laidOn, moved, rested } from './pull';
import { Crate, Fitted, Slip, minus } from './signs';
import { Discard } from './Street';
import { KINDS, useTool, type Way } from './tool';
import TERMS from './terms.json';
import type { FinanceBoard } from './types';

/** One that hardly moves for so long, or turns there, has been laid on; any other is carried past. */
const LAID_MS = 110;
/** One who rests there and has never pulled is shown which way; this browser remembers that they have. */
const ASKS_MS = 550, PULLED = 'hyperdraft:finance:pulled';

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
  /** A stroke is felt and heard: higher as the rubber gets tighter; a coin comes out for it, or goes in. */
  const stroke = useCallback((k: number, back: boolean) => {
    pumped.at = performance.now();
    say(back ? 'vent' : `pump${Math.min(5, k)}`, { pan: -0.6 });
    say('coin', { after: 0.23, gain: -2, pan: -0.7 });
    strokeCoin(el('place:pump')?.closest('.fi')?.querySelector<HTMLElement>('.fi-coins') ?? null, el('place:pump'), el('place:cash'), back);
  }, [el]);
  useEffect(() => {
    const strokes = into ? moves.filter((m) => m.source === source && m.kind === KINDS[into] && m.why_not === null).sort((a, b) => a.x! - b.x!) : [];
    const on = into && el(`place:${into}`);
    if (!on || !strokes.length) return;
    if (strokes.length > 1) for (const m of strokes) void look.current(m); // each is known by the time its stroke comes
    let k = 0, y = pointer.current.y, x = pointer.current.x, handle = laidOn(y), held = false, stood = { x, y }, laid: ReturnType<typeof setTimeout>, timer: ReturnType<typeof setTimeout>, asking: ReturnType<typeof setTimeout>;
    const shows = () => on.style.setProperty('--down', String(k < strokes.length ? downBy(handle, y) : 1));
    const pull = () => {
      poured.current = strokes[k++];
      rest(poured.current);
      setN(k);
      stroke(k, into === 'cash');
    };
    /** It is in the hand once the hand has come to it, not from a fingertip away. */
    const comes = () => {
      const r = on.getBoundingClientRect();
      held ||= x >= r.left && x <= r.right && y >= r.top - r.height * 0.35 && y <= r.bottom;
      if (!held) handle = laidOn(y);
    };
    const rests = () => {
      if (!held || !k) return;
      handle = rested(handle, y);
      shows();
    };
    const waits = () => {
      clearTimeout(timer);
      clearTimeout(asking);
      timer = setTimeout(rests, RESTS_MS);
      if (k < strokes.length && !read(PULLED, false)) asking = setTimeout(() => setAsks(true), ASKS_MS);
    };
    const lies = () => {
      clearTimeout(laid);
      pull();
      shows();
      waits();
    };
    const comesOn = () => {
      clearTimeout(laid);
      laid = setTimeout(lies, LAID_MS);
    };
    const move = (e: PointerEvent) => {
      ({ clientX: x, clientY: y } = e);
      comes();
      if (Math.hypot(x - stood.x, y - stood.y) > STILL_PX) {
        stood = { x, y };
        if (k) waits();
        else comesOn();
      }
      const next = moved(handle, y);
      handle = next.handle;
      if (!k && handle.up !== null) lies();
      else if (next.stroke) {
        write(PULLED, true);
        setAsks(false);
        if (k < strokes.length) pull();
        else say('refuse', { pan: -0.6 });
      }
      if (k) shows();
    };
    comes();
    comesOn();
    window.addEventListener('pointermove', move);
    return () => {
      window.removeEventListener('pointermove', move);
      for (const t of [laid, timer, asking]) clearTimeout(t);
      on.style.removeProperty('--down');
      setN(0);
      setAsks(false);
      if (poured.current) rest(null, poured.current);
      poured.current = null;
    };
  }, [into, source, moves, rest, stroke, el, pointer]);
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
  const { n, into, asks } = usePouring(), tool = useTool();
  const ask = (e: MouseEvent) => {
    const way = (e.target as HTMLElement).closest<HTMLElement>('[data-place=pump], [data-place=cash]')?.dataset.place as Way | undefined;
    if (hold || !table.yours || !way) return;
    const can = table.moves.some((m) => m.kind === KINDS[way] && m.why_not === null);
    note(way === 'pump' ? (can ? 'Bring a Trader to the pump' : 'None of your Traders can take more Debt now')
      : can ? 'Bring a Trader to the coin: it pays back a Debt' : table.moves.find((m) => m.kind === 'repay' && m.x)?.why_not ?? 'None of your Traders has a Debt', `place:${way}`);
  };
  /** What it does there, and how often it has. */
  const says = (way: Way, word: string) => <>{word}{into === way && n > 0 && ` ${n}`}{into === way && asks && <em aria-label="Pull down for more"><svg viewBox="0 0 24 24" aria-hidden><path d="M4 3l8 8 8-8M4 12l8 8 8-8" /></svg></em>}</>;
  return (
    <div className="fi-till" data-pouring={n ? into : undefined} data-pulling={tool.pulled ?? undefined} data-poured={sent && (aim === 'place:pump' || aim === 'place:cash') ? '' : undefined} onClick={ask}>
      <Place name="cash" exact meant className="fi-cash" {...tool.on('cash')} label="Your Cash" title={TERMS.Cash}>
        <Stat of="you.cash" floats={false} label="Your Cash" />
        <small data-now={pay || tool.pulled === 'cash' ? '' : undefined}>{says('cash', pay || tool.pulled === 'cash' ? 'Pay back' : 'Cash')}</small>
      </Place>
      <Pile of="you.library" label="Your library" className="fi-pile"><Crate />{board.you.library === 0 && <span className="fi-dry" title={`With no card left to draw you lose ${board.you.empty_draw_costs} Capital`}><Slip>{minus(-board.you.empty_draw_costs)}</Slip></span>}</Pile>
      <Discard who="you" />
      <Place name="pump" exact meant className="fi-pump" {...tool.on('pump')} label="Borrow" title="A Trader laid on it takes 1 Debt: 1 Cash now, and 1 more Attack. Each pull down is 1 Debt more." data-pumping={pumping && !n ? '' : undefined}>
        <Fitted name="handle" className="fi-handle" /><Fitted name="pump" />
        <small data-now={air || tool.pulled === 'pump' ? '' : undefined}>{says('pump', 'Borrow')}</small>
      </Place>
    </div>
  );
}
