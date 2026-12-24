/** The match is over, and the curtains that never opened open: what lay behind each, and where the thieves turned back. */
import type { ReactNode } from 'react';
import { standing } from '../../Log';
import type { Step } from '../../types';
import { Painting } from '../../kit';
import { focusOf } from './Face';
import { Sign } from './marks';
import { known, placeNumber, sideOf, type Card, type Scp } from './types';

interface Behind {
  place: string;
  heat: number;
  card: Card;
}
type Raw = { what: string; winner?: string; card?: string | null; worth?: number; behind?: Behind[] };

/** The last step in which the thieves stood at this curtain and turned back, since the card that is there now was laid. */
export function turnedBack(steps: readonly Step<Scp>[], place: string): Step<Scp> | null {
  let found: Step<Scp> | null = null;
  for (const step of standing(steps) as Step<Scp>[]) {
    const run = steps[step.n - 1]?.board.run;
    if (step.board.cells[placeNumber(place) - 1]?.card === null) found = null;
    else if (step.kind === 'back' && run?.place === place && run.door === null) found = step;
  }
  return found;
}

/** One curtain, opened: the card, and a line or two under it. */
function Opened({ card, late, children }: { card: Card; late: number; children: ReactNode }) {
  return <span className="scp-story-one" style={{ animationDelay: `${1.3 + late * 0.28}s` }}><Painting art={card.art} width={240} focus={focusOf(card)} alt="" /><em>{card.name}</em>{children}</span>;
}

export function Story({ steps, onRound }: { steps: readonly Step<Scp>[]; onRound: (n: number) => void }) {
  const last = steps[steps.length - 1]?.board, raws = steps.flatMap((s) => s.beats as unknown as Raw[]);
  const told = raws.filter((b) => b.what === 'over').pop();
  if (!last || !told) return null; // given up
  const guards = sideOf(last, 'guards') === 'you', behind = told.behind ?? [];
  if (!behind.length) { // every curtain has been opened: then the last one
    const open = raws.filter((b) => b.what === 'steal' || b.what === 'lock' || b.what === 'lie').pop(), card = open?.card ? last.cards[open.card] : undefined;
    if (!open || !known(card) || (told.winner === 'you' && open.what !== 'lie')) return null; // what won it hangs on the wall itself (`Ending`)
    return <div className="scp-story"><p>The last curtain</p><div><Opened card={card} late={0}><b data-lie={open.what === 'lie' ? '' : undefined}>{open.what === 'lie' ? 'A lie' : `${open.what === 'steal' ? 'Stolen' : 'Locked up'} +${open.worth}`}</b></Opened></div></div>;
  }
  return (
    <div className="scp-story">
      <p>{guards ? 'What they never opened' : 'Behind the other curtains'}</p>
      <div>
        {behind.map(({ place, heat, card }, i) => {
          const back = turnedBack(steps, place), lie = card.kind !== 'monster';
          return (
            <Opened key={place} card={card} late={i}>
              <b data-lie={lie ? '' : undefined}>{lie ? 'A lie' : `Worth ${card.worth}`}{heat > 0 && <span><Sign is="heat" />{heat}</span>}</b>
              {back && <button type="button" onClick={() => onRound(back.n)}>{guards ? 'They' : 'You'} turned back in round {back.board.turn}</button>}
            </Opened>
          );
        })}
      </div>
    </div>
  );
}
