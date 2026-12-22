/** A card as it is printed: the real one. In a hand its cost stands at the edge that is always in view. */
import type { FaceProps } from '../module';
import { CardBack, Painting } from '../kit';
import { Cost, frameOf } from './mana';
import { drawn, type Card } from './shape';

const WIDTH = { tiny: 80, hand: 190, unit: 190, large: 320 } as const;

/** Whether this card can be known: a preview that turns something up may only say that it is there. */
export const known = (card: Card | undefined): card is Card => typeof card?.name === 'string';

export function Face({ card, size }: FaceProps<Card>) {
  if (!known(card)) return <CardBack className="mx-back" />;
  if (size === 'tiny') return <div className="mx-tiny" data-frame={frameOf(card)}><Painting art={drawn(card.art)} width={WIDTH.tiny} /></div>;
  return (
    <div className="mx-face" data-size={size} data-frame={frameOf(card)}>
      <Painting art={drawn(card.face)} width={WIDTH[size]} alt={card.name}>
        <span className="mx-blank"><b>{card.name}</b><Cost of={card.cost} /><small>{card.line}</small><p>{card.text}</p>{card.power !== undefined && <strong>{card.power}/{card.toughness}</strong>}</span>
      </Painting>
      {size === 'hand' && card.cost && <Cost of={card.cost} className={`mx-face-cost ${card.printed ? 'mx-changed' : ''}`} />}
    </div>
  );
}
