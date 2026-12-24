/** A card on paper: its painting, its name, and the numbers a move turns on. */
import type { ReactNode } from 'react';
import { Painting } from '../../kit';
import type { FaceProps } from '../../module';
import { Mark, Sign } from './marks';
import { known, type Card } from './types';
import { Uses } from './Uses';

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

/** Who looks to the left in their cut-out, and turns round to run off to the right. */
export const looksLeft = (art: string): boolean => ['ilya', 'kane', 'graves', 'venn'].includes(whoIs(art) ?? '');

/** Where the head is across each cut-out, in hundredths of its width; it is at the top of all of them. */
const HEADS: Record<string, number> = { cross: 38, defector: 84, graves: 48, helix: 55, ilya: 16, kane: 34, king: 32, lucid: 64, noname: 47, redline: 38, sato: 49, venn: 55 };

/** Who does something, or with what: a head, or the tool's painting, as large as a letter. */
export function By({ card }: { card: Card }) {
  const cut = personOf(card.art);
  return cut ? <span className="scp-by"><img src={cut} alt={card.name} style={{ translate: `-${HEADS[whoIs(card.art)!]}% 0` }} /></span>
    : <Painting className="scp-by" art={card.art} width={60} focus={focusOf(card)} alt={card.name} />;
}

/** Where to look in a painting that is cropped wide. */
export const focusOf = (card: Card): string => (card.kind === 'boss' || card.kind === 'crew' ? '50% 22%' : card.name === 'The Concrete Saint' ? '50% 30%' : '50% 45%');

/** What a card has, in signs and numbers, by its kind. What it does is told by `Uses`. */
export function Numbers({ card }: { card: Card }): ReactNode {
  if (card.kind === 'monster') return <><Mark is="heat" n={card.need} /><Mark is="lock" n={card.worth} /></>;
  if (card.door) return <><span className="scp-mark"><Sign is={card.door} />{card.strength}{!card.shut && <Closes at={card.cost} />}</span>{!!card.bite && <Mark is={card.door === 'shot' ? 'burn' : 'heat'} n={card.bite} />}</>;
  if (card.breaks?.length) return <span className="scp-mark">{card.breaks.map((b) => <Sign key={b} is={b} />)}{card.power}</span>;
  return null;
}

/** What closing a door takes, beside its strength: on its card and where it stands. */
export const Closes = ({ at }: { at: ReactNode }) => <span className="scp-door-price"><Sign is="coin" />{at}</span>;

export const KIND_WORD: Record<Card['kind'], string> = {
  monster: 'Monster', door: 'Door', post: 'Post', order: 'Order', trap: 'Trap', crew: 'Crew', gear: 'Gear', job: 'Job', boss: 'Leader',
};

export function Back({ side }: { side?: string }) {
  return <div className="scp-card" data-side={side}><div className="scp-card-in scp-back"><svg viewBox="0 0 100 140" aria-hidden>{side === 'thieves'
    ? <g fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round"><path d="M50 36C54 56 74 62 74 84A24 23 0 0 1 26 84C26 70 36 64 39 52 46 57 48 62 49 68 54 60 55 48 50 36Z" /></g>
    : <g fill="none" stroke="currentColor" strokeWidth="6"><circle cx="50" cy="70" r="27" /><circle cx="50" cy="70" r="12" /><path d="M50 36V54M21 88L36 79M79 88L64 79" strokeWidth="8" /></g>}
  </svg></div></div>;
}

/** How wide a card is painted in the hand, and where it is read: there the small painting lies under the large one until that has come (2026-12-24). */
export const SMALL = 160, LARGE = 320;

/** `short`: there is not the money for it now, and its price says so. */
export function Face({ card, size, short }: FaceProps<Card> & { short?: boolean }) {
  const side = card?.side;
  if (!known(card)) return <Back side={side} />;
  return (
    <div className="scp-card" data-size={size} data-kind={card.kind} data-side={card.side} data-short={short ? '' : undefined}><div className="scp-card-in">
      <div className="scp-card-art">
        <Painting art={card.art} width={SMALL} focus={focusOf(card)} />
        {size === 'large' && <Painting art={card.art} width={LARGE} focus={focusOf(card)} />}
      </div>
      {card.kind !== 'monster' && card.kind !== 'trap' && card.kind !== 'boss' && card.kind !== 'door' && <span className="scp-card-cost" aria-label={`Costs ${card.cost}`}>{card.cost}</span>}
      <div className="scp-card-foot">
        <b>{card.name}</b>
        <span className="scp-card-n"><Numbers card={card} /><Uses of={card} /></span>
      </div>
    </div></div>
  );
}
