/** A card held up: its balloon against the sky, its name, and what it does. */
import type { FaceProps } from '../../module';
import { toReader } from '../../kit/sides';
import { Coin, Fitted, Patch, Pin, Slip } from './signs';
import type { Card } from './types';

export function Face({ card, size }: FaceProps<Card>) {
  if (!card?.draw || card.face_down) return <div className="fi-card" data-back=""><div><Fitted name={card?.face_down ? 'face-down' : 'balloon'} /></div></div>;
  const body = card.kind === 'trader' || card.kind === 'gear';
  const plus = card.kind === 'gear' ? '+' : '';
  const credit = card.credit ?? 0;
  return (
    <div className="fi-card" data-house={card.house ?? 'none'} data-kind={card.kind} data-size={size}>
      <div>
        <span className="fi-card-sky"><Fitted name={card.draw} debt={card.debt ?? 0} /></span>
        <span className="fi-card-name">{card.name}</span>
        {size !== 'tiny' && <span className="fi-card-text">{toReader(card) || (card.kind === 'trader' ? '' : wordsOf(card))}</span>}
        {body && (
          <span className="fi-card-row">
            <Pin>{plus}{card.printed_attack ?? card.attack}</Pin>
            <span className="fi-card-credit">{credit > 5 ? <><Slip open /><b>{credit}</b></> : Array.from({ length: credit }, (_, i) => <Slip key={i} open />)}</span>
            <Patch>{plus}{card.printed_health ?? card.health}</Patch>
          </span>
        )}
        {card.cost !== undefined && <Coin>{card.cost}</Coin>}
      </div>
    </div>
  );
}

const WORDS: Record<string, string> = { fast: 'Fast.', slips: 'Slips past.', tramples: 'Tramples.', insured: 'Insured.' };
const wordsOf = (card: Card) => (card.keywords ?? []).map((k) => WORDS[k] ?? '').join(' ');
