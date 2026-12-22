/** A pile of cards: how many, the top one, and all of them when it is opened. */
import { useState, type ReactNode } from 'react';
import { usePlay } from '../here';
import { valueAt } from './compare';
import { CardBack } from './face';
import { Sheet } from './Sheet';

export interface PileProps {
  /** The zone or the count: "you.graveyard" (a list of ids, can be opened) or "you.library" (a number, cannot). */
  of: string;
  label: string;
  className?: string;
  /** What the pile looks like. Default: the top card's face, or a card back. */
  children?: ReactNode;
}

export function Pile({ of, label, className = '', children }: PileProps) {
  const play = usePlay();
  const { board, game, bind, look } = play;
  const [open, setOpen] = useState(false);
  const count = Number(valueAt(board, of) ?? 0);
  const cards = play.zone(of).filter((c) => !c.ghost);
  const change = play.preview?.change(of) ?? null;
  const { Face } = game;
  const top = cards[cards.length - 1];
  return (
    <>
      <button
        type="button" ref={bind(`zone:${of}`)} className={`t-pile ${className}`} aria-label={`${label}: ${count}`} title={label}
        data-empty={count === 0 ? '' : undefined} aria-disabled={!cards.length || undefined} onClick={() => cards.length && setOpen(true)}
      >
        {children ?? (top ? <Face id={top.id} card={board.cards[top.id]} size="tiny" /> : <CardBack />)}
        <span className="t-pile-count" data-change={change ? 'unsure' : undefined}>{count}</span>
      </button>
      {open && (
        <Sheet title={label} count={count} onClose={() => setOpen(false)}>
          <div className="t-sheet-cards">
            {[...cards].reverse().map((c) => (
              <button key={c.id} type="button" className="t-sheet-card" data-look={c.id} onClick={(e) => look(c.id, true, e.currentTarget)}>
                <Face id={c.id} card={board.cards[c.id]} size="hand" />
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </>
  );
}
