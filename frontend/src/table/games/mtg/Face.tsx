/** A card: a strip of cloth with its painting, in the hand, on its way and held up. One that is looked at closely is the same strip with all of its painting and
 * its words sewn on: it has one face for as long as it is seen (somebody who came from Arena, 2026-12-29: in the hand it was one card, pointed at another). */
import type { CSSProperties, ReactNode } from 'react';
import type { FaceProps } from '../../module';
import { Painting } from '../../kit';
import { Cost, Moon, SignOf, drawn, frameOf, signsOf, withSigns, type Card } from '../../magic';
import { Back } from './Signs';

const RIM: Record<string, string> = { W: '#efe4c4', U: '#a9c9d2', B: '#a897a9', R: '#d99a80', G: '#a9bf90', M: '#dcb965', L: '#c9b795', C: '#c4bdb4' };

/** On a phone what a card says stands beside it, in letters that can be read there. */
export const beside = (): boolean => window.innerWidth < 700 || window.innerHeight < 500;

export function Face({ card, size }: FaceProps<Card>) {
  if (typeof card?.name !== 'string') return <Back />;
  if (size === 'large') return <><span className="ty-shown"><Strip card={card} width={640} /></span>{beside() ? <Strip card={card} width={320} /> : <Whole card={card} />}</>;
  if (size === 'tiny') return <span className="ty-tiny"><Painting art={drawn(card.art)} width={160} /></span>;
  return <Strip card={card} width={320} />;
}

/** What is printed on it, without what the words in it mean: that is told under it. */
function Whole({ card }: { card: Card }) {
  const words = card.text.replace(/ ?\([^)]*\)/g, '').split(/\n(?:\/\/\n)?/).filter(Boolean), much = words.join('').length;
  return <Strip card={card} width={320}><small className="ty-line">{card.line}</small>{words.length > 0 && <span className="ty-words" data-much={much > 300 ? 2 : much > 90 ? 1 : 0}>{words.map((line, i) => (line.startsWith('// ') ? <b key={i}>{withSigns(line.slice(3))}</b> : <span key={i}>{withSigns(line)}</span>))}</span>}</Strip>;
}

function Strip({ card, width, children }: { card: Card; width: 320 | 640; /** Its words. */ children?: ReactNode }) {
  const long = card.name.length, signs = card.power === undefined ? signsOf(card).filter((w) => w === "can't be countered") : signsOf(card);
  return (
    <span className={`ty-face ${children ? 'ty-whole' : ''}`} style={{ '--rim': RIM[frameOf(card)] } as CSSProperties}>
      <span className="ty-face-in">
        <span className="ty-pic"><Painting art={drawn(card.art)} width={width} alt={card.name} /></span>
        {card.warped ? <span className="ty-also" data-paid="" title="Warp"><i className="mx-pip"><Moon /></i><Cost of={card.warped} /></span>
          : <Cost of={card.also?.some((a) => a.how === 'spree') ? `${card.cost}{+}` : card.cost} className={card.printed ? 'ty-changed' : ''} />}
        {card.also?.filter((a) => a.cost).map((a) => <span key={a.how} className="ty-also" title={a.how === 'warp' ? 'Warp' : `Or ${a.name}`}>{a.how === 'warp' ? <i className="mx-pip"><Moon /></i> : <em>or</em>}<Cost of={a.cost} /></span>)}
        <b className="ty-name" data-long={long > 24 ? 2 : long > 15 ? 1 : 0} style={{ '--word': Math.max(...card.name.split(/[ -]/).map((w) => w.length)) } as CSSProperties}>{card.name}</b>
        {card.power !== undefined && <span className="ty-pt">{card.power}<i>/</i>{card.toughness}</span>}
        {signs.length > 0 && <span className="ty-keys">{signs.map((w) => <i key={w}><SignOf word={w} /></i>)}</span>}
        {typeof card.loyalty === 'number' && <span className="ty-pt">{card.loyalty}</span>}
        {children}
      </span>
    </span>
  );
}
