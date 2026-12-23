/** A card on paper: its painting, its name, and the numbers a move turns on. */
import type { ReactNode } from 'react';
import { Painting } from '../../kit';
import type { FaceProps } from '../../module';
import { Sign } from './marks';
import { known, type Card } from './types';

const cut = import.meta.glob<string>('./people/*.webp', { eager: true, query: '?url', import: 'default' });
export const PEOPLE_FILES = Object.values(cut);
/** The paintings that have been cut out with scissors, by the end of their file's name. */
const PEOPLE: Record<string, string> = {
  'chief-sato-lastdoor': 'sato', 'captain-crowbar-venn': 'venn', 'marshal-rane-cross': 'cross', 'd-0001-volunteer-king': 'king',
  'agent-no-name': 'noname', 'agent-lucid-marr': 'lucid', 'the-defector-in-blue': 'defector', 'rook-team-helix': 'helix',
  'agent-felicity-graves': 'graves', 'sister-redline': 'redline', 'captain-ferro-kane': 'kane', 'serpent-speaker-ilya': 'ilya',
};
export const whoIs = (art: string): string | null => PEOPLE[/hero-(.+)\.png$/.exec(art)?.[1] ?? ''] ?? null;
export function personOf(art: string): string | null {
  const key = whoIs(art);
  return key ? cut[`./people/${key}.webp`] ?? null : null;
}

/** Where to look in a painting that is cropped wide. */
export const focusOf = (card: Card): string => (card.kind === 'boss' || card.kind === 'crew' ? '50% 22%' : card.name === 'The Concrete Saint' ? '50% 30%' : '50% 45%');

/** The signs and numbers of a card, by its kind. */
export function Numbers({ card }: { card: Card }): ReactNode {
  if (card.kind === 'monster') return <><span className="scp-n-heat"><Sign is="heat" />{card.need}</span><span><Sign is="lock" />{card.worth}</span></>;
  if (card.door) return <><span><Sign is={card.door} />{card.strength}</span>{!!card.bite && (card.door === 'shot' ? <span className="scp-n-burn"><Sign is="burn" />{card.bite}</span> : <span className="scp-n-heat"><Sign is="heat" />{card.bite}</span>)}</>;
  if (card.kind === 'crew') return <span>{(card.breaks ?? []).map((b) => <Sign key={b} is={b} />)}{card.power}</span>;
  return null;
}

export const KIND_WORD: Record<Card['kind'], string> = {
  monster: 'Monster', door: 'Door', post: 'Post', order: 'Order', trap: 'Trap', crew: 'Crew', gear: 'Gear', job: 'Job', boss: 'Leader',
};

export function Back({ side }: { side?: string }) {
  return <div className="scp-card" data-side={side}><div className="scp-card-in scp-back"><svg viewBox="0 0 100 140" aria-hidden>{side === 'thieves'
    ? <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"><path d="M50 36C54 56 74 62 74 84A24 23 0 0 1 26 84C26 70 36 64 39 52 46 57 48 62 49 68 54 60 55 48 50 36Z" /></g>
    : <g fill="none" stroke="currentColor" strokeWidth="6"><circle cx="50" cy="70" r="27" /><circle cx="50" cy="70" r="12" /><path d="M50 36V54M21 88L36 79M79 88L64 79" strokeWidth="8" /></g>}
  </svg></div></div>;
}

/** `short`: there is not the money for it now, and its price says so. */
export function Face({ card, size, short }: FaceProps<Card> & { short?: boolean }) {
  const side = card?.side;
  if (!known(card)) return <Back side={side} />;
  const large = size === 'large', numbers = <Numbers card={card} />;
  return (
    <div className="scp-card" data-size={size} data-kind={card.kind} data-side={card.side} data-short={short ? '' : undefined}><div className="scp-card-in">
      <Painting className="scp-card-art" art={card.art} width={large ? 320 : 160} focus={focusOf(card)} alt="" />
      {card.kind !== 'monster' && card.kind !== 'trap' && card.kind !== 'boss' && !card.shut && <span className="scp-card-cost" aria-label={`Costs ${card.cost}`}>{card.cost}</span>}
      <div className="scp-card-foot">
        <b>{card.name}</b>
        <span className="scp-card-n">{numbers}</span>
        {size === 'hand' && <span className="scp-card-text">{card.text}</span>}
      </div>
    </div></div>
  );
}
