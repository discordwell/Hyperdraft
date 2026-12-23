/** Won or lost, by what, and the last blow; then again. */
import { useEffect, useRef } from 'react';
import { useTurning } from '../turning';
import type { GameModule } from './module';
import { causeOf, insideOf, resultOf, type Teller } from './Log';
import { LEVEL_WORDS } from './types';
import type { Table } from './useTable';
import { GuestRecord, YourRecord } from './YourRecord';

export interface EndProps {
  table: Table;
  game: GameModule;
  tell: Teller;
  onAgain: () => void;
  onDecks: () => void;
  /** At one step of the match, or with the whole log beside it. */
  onLookBack: (n?: number) => void;
  again: 'ready' | 'busy' | 'failed';
  /** It has been seen, and is asked for again. */
  seen?: boolean;
}

export function End({ table, game, tell, onAgain, onDecks, onLookBack, again, seen = false }: EndProps) {
  const go = useTurning();
  const main = useRef<HTMLButtonElement>(null);
  useEffect(() => main.current?.focus({ preventScroll: true }), []);
  const { over, page, steps } = table;
  if (!over || !page) return null;
  const blow = [...steps].reverse().find((s) => s.by !== null && s.undoes === null);
  const last = steps[steps.length - 1];
  const cards = blow ? { ...steps[blow.n - 1]?.board.cards, ...blow.board.cards } : {};
  const face = blow?.source ? cards[blow.source] : undefined;
  const { Face, Story } = game;
  const after = page.run ? game.after?.(page) : null;
  const cause = causeOf(game, over, last, page);
  // The last blow is a move of somebody's; where a turn only ended, it is the last thing that came of it.
  const before = blow ? steps[blow.n - 1]?.board ?? blow.board : null;
  // In a fight of many that is what did it, not whoever came after: what is named as the cause, or what the loser was hit by.
  const inside = blow && before && !blow.source ? insideOf(blow, before, game, page) : [];
  const hits = over.won === null ? [] : inside.filter((line) => line.hurt.includes(over.won ? 'foe' : 'you'));
  const did = inside.filter((line) => line.says.includes(over.cause)).pop() ?? null;
  const blows = hits.length > 3 && blow && before && !/^(end|pass|done)/.test(blow.kind) ? tell(blow, before) : hits.slice(-3).map((line) => line.says).join(', '); // of many, the step says how much it was
  const told = !blow || !before ? null : blow.source ? tell(blow, before) : did?.says ?? (blows || inside.pop()?.says) ?? null;
  return (
    <div className="t-shade t-end-shade" data-again={seen ? '' : undefined}>
      <div className="t-sheet t-over" role="dialog" aria-label="The match is over" data-won={over.won === null ? 'none' : String(over.won)}>
        <h2>{resultOf(over, page)}</h2>
        <p className="t-over-cause">{cause}</p>
        {Story && !over.broke ? <Story steps={steps} onRound={onLookBack} /> : told && over.cause !== 'conceded' && (
          <div className="t-over-blow">
            {face && <div className="t-over-face"><Face id={blow!.source!} card={face} size="hand" /></div>}
            <p>{told}</p>
          </div>
        )}
        {!page.watch && !page.run && <div className="t-over-record">{page.guest ? <GuestRecord game={page.game} /> : <YourRecord game={page.game} of="matches" level={page.level} />}</div>}
        <div className="t-over-ways">
          {after ? <button ref={main} type="button" className="t-button t-main" onClick={() => go(after.to)}>{after.word}</button> : (
            <>
              <button ref={main} type="button" className="t-button t-main" disabled={again === 'busy'} onClick={onAgain}>{page.watch ? 'Watch another' : `Again ${page.guest ? `against ${page.guest.name ?? 'your AI'}` : `on ${LEVEL_WORDS[page.level]}`}`}</button>
              <button type="button" className="t-button" onClick={onDecks}>Other decks</button>
            </>
          )}
          <button type="button" className="t-button" onClick={() => onLookBack()}>Look back</button>
        </div>
        {again === 'failed' && <p role="alert">The server did not answer. Try again.</p>}
      </div>
    </div>
  );
}
