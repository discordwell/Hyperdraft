/** A card held up: its balloon against the sky, its name, and what it does. */
import type { FaceProps } from '../../module';
import { toReader } from '../../kit/sides';
import { ifAsked, printedSays } from './says';
import { Coin, Fitted, Patch, Pin, Sign, Slip } from './signs';
import type { Card } from './types';

const WORDS: Record<string, string> = { fast: 'Fast', slips: 'Slips past', tramples: 'Tramples', insured: 'Insured' };

export function Face({ card, size }: FaceProps<Card>) {
  if (!card?.draw || card.face_down) return <div className="fi-card" data-back=""><div><Fitted name={card?.face_down ? 'face-down' : 'balloon'} /></div></div>;
  const body = card.kind === 'trader' || card.kind === 'gear';
  const keys = (card.keywords ?? []).filter((k) => k in WORDS); // what it can do stands on it, with its sign as on the street: a Phoenix did not say that it is Fast (2026-12-28)
  const worn = card.kind === 'gear', plus = worn ? '+' : '';
  const credit = card.credit ?? 0, attack = card.printed_attack ?? card.attack ?? 0, health = card.printed_health ?? card.health ?? 0;
  return (
    <div className="fi-card" data-house={card.house ?? 'none'} data-kind={card.kind} data-size={size}>
      <div>
        <span className="fi-card-sky"><Fitted name={card.draw} debt={card.debt ?? 0} /></span>
        <span className="fi-card-name">{card.name}</span>
        {size !== 'tiny' && <span className="fi-card-text" data-long={body && (card.text?.length ?? 0) > 70 ? '' : undefined}>{keys.length > 0 && <span className="fi-card-keys">{keys.map((k) => <span key={k}><Sign of={k} />{WORDS[k]}</span>)}</span>}{toReader(card)}</span>}
        {body && (
          <span className="fi-card-row">
            <Pin {...ifAsked(printedSays.attack(attack, worn))}>{plus}{attack}</Pin>
            <span className="fi-card-credit" {...(credit ? ifAsked(printedSays.credit(credit, worn)) : {})}>{credit > 5 ? <><Slip open /><b>{credit}</b></> : Array.from({ length: credit }, (_, i) => <Slip key={i} open />)}</span>
            <Patch {...ifAsked(printedSays.health(health, worn))}>{plus}{health}</Patch>
          </span>
        )}
        {card.cost !== undefined && <Coin {...ifAsked(printedSays.cost(card.cost))}>{card.cost}</Coin>}
      </div>
    </div>
  );
}
