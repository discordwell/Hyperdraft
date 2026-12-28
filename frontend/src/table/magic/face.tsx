/** A card as it is printed: the real one, and its words in its colour until its picture has come. In a hand its cost stands at the edge that is always in view;
 *  elsewhere only one that is not the printed one, over that: what an X was, a kicker, a discount. */
import type { FaceProps } from '../module';
import { CardBack, Painting } from '../kit';
import { Cost, Pip, frameOf, landColour, withSigns } from './mana';
import { drawn, isRoom, type Card } from './shape';

const WIDTH = { tiny: 80, hand: 190, unit: 190, large: 320 } as const;

/** Whether this card can be known: a preview that turns something up may only say that it is there. */
export const known = (card: Card | undefined): card is Card => typeof card?.name === 'string';

export function Face({ card, size }: FaceProps<Card>) {
  if (!known(card)) return <CardBack className="mx-back" />;
  if (size === 'tiny') return <div className="mx-tiny" data-frame={frameOf(card)} data-won={card.prize ? '' : undefined}><Painting art={drawn(card.art)} width={WIDTH.tiny} /></div>;
  const land = size === 'large' ? null : landColour(card.name);
  if (land) {
    return (
      <div className="mx-face" data-size={size} data-frame="L">
        <span className="mx-landcard"><Painting art={drawn(card.art)} width={WIDTH[size]} alt={card.name} /><Pip of={land} /><b>{card.name}</b></span>
      </div>
    );
  }
  // Its words stand in the lower part, as on most cards: where they are said beside it in large, the painting alone is shown.
  const usual = !/Saga|Room|Class|Case|Planeswalker/.test(card.line ?? '') && !card.name.includes(' // '), room = isRoom(card);
  return (
    <div className="mx-face" data-size={size} data-frame={frameOf(card)} data-usual={size === 'large' && usual ? '' : undefined} data-lies={size === 'large' && room ? '' : undefined}>
      <span className="mx-blank" aria-hidden><b>{card.name}</b><Cost of={card.cost} /><small>{card.line}</small><p>{withSigns(card.text)}</p>{card.power !== undefined && <strong>{card.power}/{card.toughness}</strong>}</span>
      <Painting art={drawn(card.face)} width={WIDTH[size]} alt={card.name} />
      {size === 'hand' && card.cost && <Cost of={card.cost} className={`mx-face-cost ${card.printed ? 'mx-changed' : ''}`} />}
      {size !== 'hand' && card.printed && <Cost of={card.cost} className="mx-face-paid mx-changed" />}
      {(size === 'hand' || (size === 'large' && usual)) && card.power !== undefined && <strong className="mx-face-pt">{card.power}/{card.toughness}</strong>}
      {size === 'hand' && card.prize && <span className="mx-won">Won</span>}
    </div>
  );
}
