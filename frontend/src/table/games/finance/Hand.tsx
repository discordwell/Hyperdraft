/** Your hand: balloons that wait on the ledge, each tied to its price. The opening hand is shown as whole cards. */
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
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
  const { board: { you } } = usePlay<FinanceBoard>();
  return <Fan className={deals ? 'fi-hand fi-deals' : 'fi-hand'} fan={0} above>{(c) => <Waiting id={c.id} nth={you.hand.indexOf(c.id)} />}</Fan>;
}

/** The first cards, dealt one after another: touch the ones to swap. Kept, each goes down to the ledge from where it lay. */
export function Opening() {
  const { board, table, bind } = usePlay<FinanceBoard>();
  const [lie, setLie] = useState(false), last = board.you.hand[board.you.hand.length - 1];
  return (
    <div className="fi-opening" data-dealing={!lie && table.yours ? '' : undefined} style={{ '--n': board.you.hand.length } as CSSProperties}>
      <h2>{table.yours ? 'Touch the cards you want to swap' : 'They look at their cards'}</h2>
      <div>
        {board.you.hand.map((id, i) => {
          const move = table.moves.find((m) => m.kind === 'swap' && m.source === id);
          const face = <span ref={bind(`thing:${id}`)} className="fi-dealt" style={{ '--nth': i } as CSSProperties} data-look={id} onAnimationEnd={id === last ? () => setLie(true) : undefined}><Face id={id} card={board.cards[id]} size="large" /></span>;
          return move
            ? <MoveButton key={id} move={move} className={board.swapping.includes(id) ? 'fi-first fi-swapped' : 'fi-first'}><span className="fi-unseen">{move.label}</span>{face}</MoveButton>
            : <span key={id} className="fi-first">{face}</span>;
        })}
      </div>
    </div>
  );
}

/** How long the cards that came for those given back are held out to you, so many of them, in ms; `leaves` in index.tsx keeps the first turn waiting as long. */
export const freshMs = (n: number): number => 900 + 330 * n;
/** Those you gave back in the first hand, and what came for them: the rules draw it behind the cards you kept. */
export const freshIn = (before: FinanceBoard, now: FinanceBoard): string[] => {
  const gone = before.you.hand.filter((id) => !now.you.hand.includes(id)).length;
  return before.phase === 'deal' && gone ? now.you.hand.slice(before.you.hand.length - gone, before.you.hand.length) : [];
};
/** What came for the cards you gave back is shown large, one beside the other, and goes down to its place in the hand: nobody knew what he had got (2026-12-29). */
export function Fresh() {
  const { board, table: { lookingBack }, el } = usePlay<FinanceBoard>(), was = useRef(board), own = useRef<HTMLDivElement>(null), [came, setCame] = useState<string[]>([]);
  useLayoutEffect(() => {
    const ids = lookingBack ? [] : freshIn(was.current, board);
    was.current = board;
    if (ids.length) setCame(ids);
  }, [board, lookingBack]);
  useLayoutEffect(() => {
    if (!came.length) return;
    const all = freshMs(came.length), done = setTimeout(() => setCame([]), all), press = () => setCame([]);
    window.addEventListener('pointerdown', press);
    const moves: Animation[] = [];
    if (!still()) [...own.current?.children ?? []].forEach((it, i) => {
      const lies = el(`thing:${came[i]}`), a = it.getBoundingClientRect(), b = lies?.getBoundingClientRect(), at = (ms: number) => Math.min(1, ms / all);
      if (!lies || !b?.width || typeof it.animate !== 'function') return;
      moves.push(lies.animate([{ opacity: 0 }, { opacity: 0 }], { duration: all - 60 }));
      moves.push(it.animate([
        { translate: '0 -46vh', rotate: `${i % 2 ? 9 : -9}deg`, scale: '.5', opacity: 0, easing: 'cubic-bezier(.2,.7,.3,1)' }, { translate: '0 -46vh', opacity: 0, offset: at(i * 110) }, { translate: '0 0', rotate: '0deg', scale: '1.04', opacity: 1, offset: at(330 + i * 110), easing: 'ease-out' }, { translate: '0 0', scale: '1', opacity: 1, offset: at(430 + i * 110) },
        { translate: '0 0', rotate: '0deg', scale: '1', opacity: 1, offset: at(all - 330), easing: 'cubic-bezier(.5,0,.9,.6)' }, { translate: `${b.left + b.width / 2 - a.left - a.width / 2}px ${b.top + b.height / 2 - a.top - a.height / 2}px`, scale: String(b.width * 0.7 / a.width), opacity: 0.2 },
      ], { duration: all, fill: 'both' }));
    });
    return () => {
      clearTimeout(done);
      window.removeEventListener('pointerdown', press);
      moves.forEach((one) => one.cancel());
    };
  }, [came, el]);
  return came.length ? <div ref={own} className="fi-fresh" style={{ '--n': came.length } as CSSProperties} aria-hidden>{came.map((id) => <span key={id}><Face id={id} card={board.cards[id]} size="large" /></span>)}</div> : null;
}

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
