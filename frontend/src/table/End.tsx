/** Won or lost, by what, and the last blow; then again. */
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import type { GameModule } from './module';
import { causeOf, insideOf, nameOf, type Teller } from './Log';
import type { Table } from './useTable';

export interface EndProps {
  table: Table;
  game: GameModule;
  tell: Teller;
  onAgain: () => void;
  onDecks: () => void;
  onLookBack: () => void;
  again: 'ready' | 'busy' | 'failed';
}

export function End({ table, game, tell, onAgain, onDecks, onLookBack, again }: EndProps) {
  const go = useNavigate();
  const main = useRef<HTMLButtonElement>(null);
  useEffect(() => main.current?.focus({ preventScroll: true }), []);
  const { over, page, steps } = table;
  if (!over || !page) return null;
  const blow = [...steps].reverse().find((s) => s.by !== null && s.undoes === null);
  const last = steps[steps.length - 1];
  const cards = blow ? { ...steps[blow.n - 1]?.board.cards, ...blow.board.cards } : {};
  const face = blow?.source ? cards[blow.source] : undefined;
  const { Face } = game;
  const after = page.run ? game.after?.(page) : null;
  const cause = causeOf(game, over, last, page);
  // The last blow is a move of somebody's; where a turn only ended, it is the last thing that came of it.
  const before = blow ? steps[blow.n - 1]?.board ?? blow.board : null;
  const told = !blow || !before ? null : blow.source ? tell(blow, before) : insideOf(blow, before, game, page).pop()?.says ?? null;
  return (
    <div className="t-shade t-end-shade">
      <div className="t-sheet t-over" role="dialog" aria-label="The match is over" data-won={over.won === null ? 'none' : String(over.won)}>
        <h2>{over.won === null ? 'Nobody won' : page.watch ? `${nameOf(page, 'you')} ${over.won ? 'won' : 'lost'}` : over.won ? 'You won' : 'You lost'}</h2>
        <p className="t-over-cause">{cause}</p>
        {told && over.cause !== 'conceded' && (
          <div className="t-over-blow">
            {face && <div className="t-over-face"><Face id={blow!.source!} card={face} size="hand" /></div>}
            <p>{told}</p>
          </div>
        )}
        <div className="t-over-ways">
          {after ? <button ref={main} type="button" className="t-button t-main" onClick={() => go(after.to)}>{after.word}</button> : (
            <>
              <button ref={main} type="button" className="t-button t-main" disabled={again === 'busy'} onClick={onAgain}>Rematch</button>
              <button type="button" className="t-button" onClick={onDecks}>Other decks</button>
            </>
          )}
          <button type="button" className="t-button" onClick={onLookBack}>Look back</button>
        </div>
        {again === 'failed' && <p role="alert">The server did not answer. Try again.</p>}
      </div>
    </div>
  );
}
