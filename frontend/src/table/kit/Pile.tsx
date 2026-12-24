/** A pile of cards: how many, the top one to be read by pointing at it, and all of them when it is opened. */
import { useState, type CSSProperties, type ReactNode } from 'react';
import { usePlay } from '../here';
import { UNSEEN, valueAt } from './compare';
import { CardBack } from './face';
import { Sheet } from './Sheet';
import { numberFirst } from './signs';

export interface PileProps {
  /** The zone or the count: "you.graveyard" (a list of ids, can be opened) or "you.library" (a number, cannot). */
  of: string;
  label: string;
  className?: string;
  /** What lies there. With a card on top its number says it, and the picture tells of that card. */
  says?: string;
  /** So many more lie there face down, and nobody may look at them: they are counted. */
  down?: number;
  /** What the pile looks like. Default: the top card's face, or a card back. */
  children?: ReactNode;
}

const DECK = /(library|deck)/i;
const LOW = 5; // cards left, from where on a deck says so
/** How crooked each card of an open pile lies, for a game whose cards are laid down by hand (`--lean`). */
const LEANS = [-0.7, 0.9, -0.2, 0.5, -1, 0.3, 0.8, -0.5, 0.1];

export function Pile({ of, label, says, down = 0, className = '', children }: PileProps) {
  const play = usePlay();
  const { board, game, bind, look } = play;
  const [open, setOpen] = useState(false);
  const count = Number(valueAt(board, of) ?? 0) + down;
  const cards = play.zone(of).filter((c) => !c.ghost);
  const change = play.preview?.change(of) ?? null;
  const { Face } = game;
  const top = cards[cards.length - 1];
  const low = DECK.test(of) && !top && count <= LOW;
  return (
    <>
      <button
        type="button" ref={bind(`zone:${of}`)} className={`t-pile ${className}`} aria-label={`${label}: ${count}`} data-pile={of} data-called={label}
        data-look={top?.id} data-say={top ? undefined : UNSEEN.test(of) ? game.emptyDeck : says} data-empty={count === 0 ? '' : undefined} data-open={open ? '' : undefined} data-low={low ? (game.calmDeck ? 'calm' : 'warn') : undefined} aria-disabled={!cards.length || undefined}
        onClick={(e) => (top ? setOpen(true) : look('', true, e.currentTarget))} // one that nobody may look through is a sign: how many it holds, and what it means when there are none
      >
        {children ?? (top ? <Face id={top.id} card={board.cards[top.id]} size="tiny" /> : <CardBack />)}
        <span className="t-pile-count" data-own-touch={top && ''} data-say={top && `${numberFirst(`${label}: ${count}`, says ?? '')}${says ?? ''}`.trim()} data-change={change ? 'unsure' : undefined}>{!low ? count : count === 0 ? 'Empty' : `${count} left`}</span>
      </button>
      {open && (
        <Sheet title={label} count={count} onClose={() => setOpen(false)} from={`zone:${of}`} lies={cards.length}>
          <div className="t-sheet-cards">
            {[...cards].reverse().map((c, i) => (
              <button key={c.id} type="button" className="t-sheet-card" data-look={c.id} style={{ '--nth': Math.min(i, 12), '--lean': LEANS[i % LEANS.length] } as CSSProperties} onClick={(e) => look(c.id, true, e.currentTarget)}>
                <Face id={c.id} card={board.cards[c.id]} size="hand" />
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </>
  );
}
