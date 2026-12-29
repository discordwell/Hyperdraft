/** A card: a strip of cloth with its painting, in the hand, on its way and held up. One that is looked at closely is the same strip with all of its painting and
 * its words sewn on: it has one face for as long as it is seen (somebody who came from Arena, 2026-12-29: in the hand it was one card, pointed at another). */
import type { CSSProperties, ReactNode } from 'react';
import type { FaceProps } from '../../module';
import { Painting } from '../../kit';
import { Cost, Moon, SignOf, drawn, frameOf, signsOf, withSigns, type Card } from '../../magic';
import { Back } from './Signs';
import type { Layout } from './layout';

const RIM: Record<string, string> = { W: '#efe4c4', U: '#a9c9d2', B: '#a897a9', R: '#d99a80', G: '#a9bf90', M: '#dcb965', L: '#c9b795', C: '#c4bdb4' };

/** On a phone what a card says stands beside it, in letters that can be read there. */
export const beside = (): boolean => window.innerWidth < 700 || window.innerHeight < 500;

export function Face({ card, size }: FaceProps<Card>) {
  if (typeof card?.name !== 'string') return <Back />;
  if (size === 'large') return <><span className="ty-shown"><Strip card={card} width={640} /></span>{beside() ? <Strip card={card} width={320} /> : <Whole card={card} />}</>;
  if (size === 'tiny') return <span className="ty-tiny"><Painting art={drawn(card.art)} width={160} /></span>;
  return <Strip card={card} width={320} />;
}

/** One of the hand that is being chosen: it says in words what it does. The owner, 2026-12-29: "It is the one quiet moment in which one reads one's cards, nothing moves, and nobody can choose what to
 * give back without knowing what it does." At a desk a long card, on a phone its painting and its words beside each other (`first.css`). */
export const Reads = ({ card, on: { lies, w, h }, u }: { card: Card | undefined; on: Layout['first']; u: number }) => (typeof card?.name === 'string' ? <Whole card={card} size={lies === 'row' ? fits(card, w - 30, h * 0.6, 14.4, 20) : fits(card, w * u - 20, h * u - 62, 10, 13)} /> : <Back />);
/** How large its words may be written so that all of them stand in `wide` by `high`, and the painting keeps the rest. A letter is .46 of its size wide, and half of a paragraph's last line stays empty. */
const fits = (card: Card, wide: number, high: number, least: number, most: number): number => { const words = wordsOf(card), n = words.join('').length + words.length * (wide / most) * 0.8; return Math.max(least, Math.min(most, 0.94 * Math.sqrt((wide * high) / (0.55 * n)))); };

/** What is printed on it, without what the words in it mean: that is told under it. */
const wordsOf = (card: Card): string[] => card.text.replace(/ ?\([^)]*\)/g, '').split(/\n(?:\/\/\n)?/).filter(Boolean);
function Whole({ card, size }: { card: Card; /** Of its letters, where there is a measure for them (`Reads`). */ size?: number }) {
  const words = wordsOf(card), much = words.join('').length, [kind, ...of] = card.line.split(' — ');
  return <Strip card={card} width={320}><small className="ty-line">{kind}{of.length > 0 && <i> — {of.join(' — ')}</i>}</small>{words.length > 0 && <span className="ty-words" data-much={much > 300 ? 2 : much > 90 ? 1 : 0} style={size === undefined ? undefined : { '--f': size.toFixed(1) } as CSSProperties}>{words.map((line, i) => (line.startsWith('// ') ? <b key={i}>{withSigns(line.slice(3))}</b> : <span key={i}>{withSigns(line)}</span>))}</span>}</Strip>;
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
