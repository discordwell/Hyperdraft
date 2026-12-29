/** Your hand: balloons that wait on the ledge, each tied to its price. The opening hand is shown as whole cards. */
import { useState, type CSSProperties } from 'react';
import { Hand as Fan, MoveButton, Stat, Thing, usePlay } from '../../kit';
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
