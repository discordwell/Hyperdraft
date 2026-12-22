/** A card: in the hand and on its way a strip of cloth with its painting, held up the real one as it is printed. */
import type { CSSProperties } from 'react';
import type { FaceProps } from '../../module';
import { Painting } from '../../kit';
import { Cost, MagicFace, drawn, frameOf, type Card } from '../../magic';
import { Back } from './Signs';

const RIM: Record<string, string> = { W: '#efe4c4', U: '#a9c9d2', B: '#a897a9', R: '#d99a80', G: '#a9bf90', M: '#dcb965', L: '#c9b795', C: '#c4bdb4' };

export function Face(props: FaceProps<Card>) {
  const { card, size } = props;
  if (typeof card?.name !== 'string') return <Back />;
  if (size === 'large') return <MagicFace {...props} />;
  if (size === 'tiny') return <span className="ty-tiny"><Painting art={drawn(card.art)} width={160} /></span>;
  const long = card.name.length;
  return (
    <span className="ty-face" style={{ '--rim': RIM[frameOf(card)] } as CSSProperties}>
      <span className="ty-face-in">
        <span className="ty-pic"><Painting art={drawn(card.art)} width={320} alt={card.name} /></span>
        <Cost of={card.cost} className={card.printed ? 'ty-changed' : ''} />
        <b className="ty-name" data-long={long > 24 ? 2 : long > 15 ? 1 : 0}>{card.name}</b>
        {card.power !== undefined && <span className="ty-pt">{card.power}<i>/</i>{card.toughness}</span>}
        {typeof card.loyalty === 'number' && <span className="ty-pt">{card.loyalty}</span>}
      </span>
    </span>
  );
}
