/** A card: in the hand and on its way a strip of cloth with its painting, looked at closely the real one as it is printed.
 * One of theirs that is held up is the strip of cloth: what one reads is what then lies on the table and is woven in. */
import type { CSSProperties } from 'react';
import type { FaceProps } from '../../module';
import { Painting } from '../../kit';
import { Cost, MagicFace, Moon, SignOf, drawn, frameOf, signsOf, type Card } from '../../magic';
import { Back } from './Signs';

const RIM: Record<string, string> = { W: '#efe4c4', U: '#a9c9d2', B: '#a897a9', R: '#d99a80', G: '#a9bf90', M: '#dcb965', L: '#c9b795', C: '#c4bdb4' };

export function Face(props: FaceProps<Card>) {
  const { card, size } = props;
  if (typeof card?.name !== 'string') return <Back />;
  if (size === 'large') return <><span className="ty-shown"><Strip card={card} width={640} /></span><MagicFace {...props} /></>;
  if (size === 'tiny') return <span className="ty-tiny"><Painting art={drawn(card.art)} width={160} /></span>;
  return <Strip card={card} width={320} />;
}

function Strip({ card, width }: { card: Card; width: 320 | 640 }) {
  const long = card.name.length, signs = card.power === undefined ? [] : signsOf(card);
  return (
    <span className="ty-face" style={{ '--rim': RIM[frameOf(card)] } as CSSProperties}>
      <span className="ty-face-in">
        <span className="ty-pic"><Painting art={drawn(card.art)} width={width} alt={card.name} /></span>
        {card.warped ? <span className="ty-also" data-paid="" title="Warp: it leaves at end of turn"><i className="mx-pip"><Moon /></i><Cost of={card.warped} /></span>
          : <Cost of={card.also?.some((a) => a.how === 'spree') ? `${card.cost}{+}` : card.cost} className={card.printed ? 'ty-changed' : ''} />}
        {card.also?.filter((a) => a.cost).map((a) => <span key={a.how} className="ty-also" title={a.how === 'warp' ? 'Or for its warp cost: then it leaves at end of turn' : `Or ${a.name}`}>{a.how === 'warp' ? <i className="mx-pip"><Moon /></i> : <em>or</em>}<Cost of={a.cost} /></span>)}
        <b className="ty-name" data-long={long > 24 ? 2 : long > 15 ? 1 : 0} style={{ '--word': Math.max(...card.name.split(/[ -]/).map((w) => w.length)) } as CSSProperties}>{card.name}</b>
        {card.power !== undefined && <span className="ty-pt">{card.power}<i>/</i>{card.toughness}</span>}
        {signs.length > 0 && <span className="ty-keys">{signs.map((w) => <i key={w}><SignOf word={w} /></i>)}</span>}
        {typeof card.loyalty === 'number' && <span className="ty-pt">{card.loyalty}</span>}
      </span>
    </span>
  );
}
