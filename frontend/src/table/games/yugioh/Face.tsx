/** One card as a slab in the hand, in a panel, or held up to be read. */
import type { CSSProperties } from 'react';
import type { FaceProps } from '../../module';
import { artWidth } from './first';
import { Sign } from './signs';
import { Chip, Top, Waits, toneOf, useCourt } from './Slab';
import type { Card } from './types';

const WIDTH = { tiny: 80, unit: 200, large: 300 } as const;

const SUBS: Record<string, string> = { quick: 'Quick', continuous: 'Continuous', equip: 'Equip', field: 'Field', counter: 'Counter', normal: '' };
/** What a card is, in a line. */
export function lineOf(card: Card): string {
  if (card.hidden) return card.kind === 'monster' ? 'In defence' : card.live ? '' : 'Works from the next turn on';
  if (card.kind === 'monster') return [`Level ${card.level}`, card.attribute, card.race].filter(Boolean).join(' · ');
  return `${SUBS[card.sub] ? `${SUBS[card.sub]} ` : ''}${card.kind === 'trap' ? 'Trap' : 'Spell'}`.replace(/ (.)/, (m) => m.toLowerCase());
}

/** What a card of the hand is called; its longest word (`--long`) says how large it can be written. */
const Title = ({ name }: { name: string }) => <span className="yg-face-title" style={{ '--long': Math.max(...name.split(/[\s-]/).map((w) => w.length)) } as CSSProperties}>{name}</span>;

export function Face({ card, size }: FaceProps<Card>) {
  const large = size === 'large', monster = card?.kind === 'monster' && !card.hidden;
  const numbers = monster && size !== 'tiny' && (
    <span className="yg-face-numbers" data-low="">
      <Chip tone="attack"><Sign name="blade" /><b>{card.atk}</b></Chip>
      {large && <Chip tone="guard"><Sign name="shield" /><b>{card.def}</b></Chip>}
      {!!card.tributes && !card.own_way && card.stands === undefined && <Chip className="yg-cost" tone="plain">{Array.from({ length: card.tributes }, (_, i) => <Sign key={i} name="give" />)}</Chip>}
    </span>
  );
  return (
    <span className="yg-face" data-size={size} data-tone={toneOf(card, card && !card.yours ? 'foe' : 'you')}>
      <span className="yg-face-art"><Top card={card} width={size === 'hand' ? artWidth(useCourt().phone) : WIDTH[size]} /></span>
      {!large && numbers}
      {card && !card.hidden && card.answers.length > 0 && size !== 'tiny' && <span className="yg-face-numbers"><Chip className="yg-waits" tone="plain"><Waits answers={card.answers} /></Chip></span>}
      {(size === 'hand' || size === 'unit') && card && !card.hidden && <Title name={card.name.replace(/ - .*/, '')} />}
      {large && card && !card.hidden && <span className="yg-face-foot">{numbers}<span className="yg-face-name">{card.name}</span></span>}
    </span>
  );
}
