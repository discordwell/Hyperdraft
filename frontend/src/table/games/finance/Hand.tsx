/** Your hand: balloons that wait on the ledge, each tied to its price. The opening hand is shown as whole cards. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { Hand as Fan, MoveButton, Stat, Thing, usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { sprite } from './art';
import { Face } from './Face';
import { Coin, Fitted } from './signs';
import { drawn, type FinanceBoard } from './types';

function Waiting({ id, nth }: { id: string; nth: number }) {
  const { card: find, board, table } = usePlay<FinanceBoard>();
  const card = drawn(find(id)), own = (table.page?.moves ?? []).filter((m) => m.source === id);
  if (!card) return null;
  const s = sprite(card.draw);
  const dear = (card.cost ?? 0) > board.you.cash || (own.length > 0 && own.every((m) => m.why_not !== null)); // too dear, or nothing it could do now: a second Poison Pill stood as bright as what could be played (2026-12-28)
  return (
    <div className="fi-waiting" data-kind={card.kind} data-dear={dear ? '' : undefined} style={{ '--limp': 0.8 + 0.1 * Math.min(7, card.cost ?? 1), '--nth': nth } as CSSProperties}>
      <i className="fi-string" />
      <span className="fi-waiting-air" style={{ aspectRatio: `${s.w} / ${s.h}` }}><Fitted name={card.draw} /></span>
      {card.kind === 'trader' && (
        <span className="fi-row"><span className="fi-pin"><Fitted name="pin" /><b>{card.attack}</b></span><span className="fi-patch"><b>{card.health}</b></span></span>
      )}
      <Coin><Stat of={`${id}.cost`} floats={false} good="down" label="Costs" /></Coin>
      <span className="fi-waiting-name" data-long={card.name.length > 13 ? '' : undefined}>{card.name}</span>
    </div>
  );
}

/** `deals`: the match begins with these, and nobody is asked which to keep (a lesson): they are dealt here. */
export function Hand({ deals = false }: { deals?: boolean }) {
  const { board: { you }, el } = usePlay<FinanceBoard>();
  useLayoutEffect(() => { // each goes down from where it lay in the first hand
    const from = laidAt.current;
    laidAt.current = new Map();
    if (still()) return;
    you.hand.forEach((id, i) => {
      const it = el(`thing:${id}`), a = from.get(id), b = it?.getBoundingClientRect();
      if (!a?.width || !it || !b?.width || typeof it.animate !== 'function') return;
      const x = a.left + a.width / 2 - b.left - b.width / 2, y = a.top + a.height * 0.35 - b.top - b.height / 2;
      it.animate([{ translate: `${x}px ${y}px`, scale: String(a.width / b.width * 0.9), easing: 'cubic-bezier(.4,0,.3,1)' }, { translate: '0 0', scale: '1' }], { duration: 380, delay: i * 35, fill: 'backwards' });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <Fan className={`fi-hand${deals ? ' fi-deals' : ''}${you.hand.length > 7 ? ' fi-many' : ''}`} fan={0} above>{(c) => <Waiting id={c.id} nth={you.hand.indexOf(c.id)} />}</Fan>;
}

/** So long the first hand is held out once more, with what came for the cards that were given back, in ms; `leaves` in index.tsx keeps the first turn waiting as long. */
export const freshMs = (n: number): number => 1250 + 260 * n;
/** What came for those you gave back in the first hand: the rules draw it behind the cards you kept. */
export const freshIn = (before: FinanceBoard, now: FinanceBoard): string[] => {
  const gone = before.you.hand.filter((id) => !now.you.hand.includes(id)).length;
  return before.phase === 'deal' && gone ? now.you.hand.slice(before.you.hand.length - gone, before.you.hand.length) : [];
};
/** The first hand as it lies before you: each card once, and what comes for one that is given back comes into its gap. It is held out for a moment longer than the question,
 *  also where the first turn begins at once, and only then goes down to the ledge (it lay there twice, over the cards that were kept, 2026-12-29). */
export function useFirstHand(board: FinanceBoard, lookingBack: boolean): string[] | null {
  const was = useRef(board), lies = useRef(board.phase === 'deal' ? board.you.hand : []), until = useRef(0), [, again] = useState(0);
  if (was.current !== board) {
    const fresh = lookingBack ? [] : freshIn(was.current, board), kept = new Set(board.you.hand);
    if (fresh.length) {
      const next = [...fresh];
      lies.current = lies.current.map((id) => (kept.has(id) ? id : next.shift() ?? id));
      until.current = performance.now() + freshMs(fresh.length);
    } else if (board.phase === 'deal' && (lies.current.length !== board.you.hand.length || lies.current.some((id) => !kept.has(id)))) lies.current = board.you.hand;
    was.current = board;
  }
  const left = until.current - performance.now(), waits = left > 0;
  useEffect(() => {
    if (!waits) return;
    const timer = setTimeout(() => again((n) => n + 1), left + 5);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waits, until.current]);
  return !lookingBack && (board.phase === 'deal' || waits) ? lies.current : board.phase === 'deal' ? board.you.hand : null;
}

/** The first cards, dealt one after another: touch the ones to swap. Kept, each goes down to the ledge from where it lay. */
export function Opening({ cards }: { cards: readonly string[] }) {
  const { board, table, bind } = usePlay<FinanceBoard>(), own = useRef<HTMLDivElement>(null);
  const [lie, setLie] = useState(false), last = cards[cards.length - 1], first = useRef(cards);
  useLayoutEffect(() => { // where they lay when the street takes over (`Hand` below)
    const row = own.current;
    return () => { if (row) laidAt.current = new Map([...row.querySelectorAll<HTMLElement>('[data-look]')].map((it) => [it.dataset.look!, it.getBoundingClientRect()])); };
  }, []);
  const asks = board.phase === 'deal';
  return (
    <div className="fi-opening" data-dealing={!lie && table.yours && asks ? '' : undefined} style={{ '--n': cards.length } as CSSProperties}>
      <h2>{!asks ? '\u00a0' : table.yours ? 'Touch the cards you want to swap' : 'They look at their cards'}</h2>
      <div ref={own}>
        {cards.map((id, i) => {
          const move = table.moves.find((m) => m.kind === 'swap' && m.source === id), came = !first.current.includes(id);
          const face = <span ref={bind(`thing:${id}`)} className="fi-dealt" data-came={came ? '' : undefined} style={{ '--nth': i } as CSSProperties} data-look={id} onAnimationEnd={id === last ? () => setLie(true) : undefined}><Face id={id} card={board.cards[id]} size="large" /></span>;
          return move
            ? <MoveButton key={i} move={move} className={board.swapping.includes(id) ? 'fi-first fi-swapped' : 'fi-first'}><span className="fi-unseen">{move.label}</span>{face}</MoveButton>
            : <span key={i} className="fi-first">{face}</span>;
        })}
      </div>
    </div>
  );
}
/** Where each card of the first hand lay a moment ago. */
const laidAt: { current: Map<string, DOMRect> } = { current: new Map() };

/** Traders in a discard that a card of the hand can bring back: they lie spread out while that card is held. */
export function Grave() {
  const { board, table, hold } = usePlay<FinanceBoard>();
  const gone = new Set([...board.you.discard, ...board.foe.discard]);
  const aims = table.moves.filter((m) => m.why_not === null && m.targets.some((t) => gone.has(t)));
  const ids = [...new Set(aims.flatMap((m) => m.targets))].filter((t) => gone.has(t));
  if (!ids.length) return null;
  const open = !!hold && aims.some((m) => m.source === hold.source);
  return (
    <div className="fi-grave" data-open={open ? '' : undefined} aria-hidden={!open}>
      {ids.map((id) => <Thing key={id} id={id} className="fi-buried"><Face id={id} card={board.cards[id]} size="hand" /></Thing>)}
    </div>
  );
}
