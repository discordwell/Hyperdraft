/** A card as it is printed: the real one, and its words in its colour until its picture has come. In a hand its cost stands at the edge that is always in view;
 *  elsewhere only one that is not the printed one, over that: what an X was, a kicker, a discount. */
import { useSyncExternalStore, type CSSProperties } from 'react';
import type { FaceProps } from '../module';
import { CardBack, Painting } from '../kit';
import { Cost, Pip, frameOf, landColour, withSigns } from './mana';
import { drawn, isRoom, type Card } from './shape';

const WIDTH = { tiny: 80, hand: 190, unit: 190, large: 320 } as const;

/** Whether this card can be known: a preview that turns something up may only say that it is there. */
export const known = (card: Card | undefined): card is Card => typeof card?.name === 'string';

/** By this a name stands as large as its plate has room for it on one line, or on the two that come out most alike: so many letters has the longer one. */
export function named(name: string): CSSProperties {
  const words = name.split(' '), two = words.slice(1).map((_, i) => Math.max(words.slice(0, i + 1).join(' ').length, words.slice(i + 1).join(' ').length));
  return { '--one': name.length, '--two': Math.min(name.length, ...two) } as CSSProperties;
}

const asks = (query: string) => (typeof matchMedia === 'function' ? matchMedia(query) : null);
const useMedia = (query: string): boolean => useSyncExternalStore((told) => {
  const is = asks(query);
  is?.addEventListener?.('change', told);
  return () => is?.removeEventListener?.('change', told);
}, () => !!asks(query)?.matches);
/** A phone held sideways: a printed card has no room there to be read in. */
export const useFlat = (): boolean => useMedia('(max-height: 500px) and (orientation: landscape)');
/** A finger held on any card, wherever it lies, brings the same: the card itself, large, and its words. On a creature it brought a page of words without its card (2026-12-29). */
export const useLarge = (): { 'data-small'?: string } => (useMedia('(pointer: coarse)') ? { 'data-small': '' } : {});

const LONG = [70, 130, 210]; // letters of a text, and by them its size
/** The same card set anew, in the type and the words of the table: a phone held sideways and the prints of before 2003 leave nothing to be read. `magic.css` says where it stands in place of the printed one, and
 *  how it is laid out there: upright, as a tall strip in the first hand, lying in the hand one holds, or without its words where those stand beside it. */
function Anew({ card }: { card: Card }) {
  const text = card.text.replace(/ ?\([^)]*\)/g, '').trim().replace(/([^.—:)"\n])\n(?!•)/g, '$1.\n'), many = text.split('\n').reduce((n, line) => n + Math.ceil(line.length / 70), 0) > 4, size = LONG.findIndex((n) => text.length <= n);
  return (
    <span className="mx-anew" aria-hidden data-many={many ? '' : undefined} data-long={size < 0 ? LONG.length : size} style={named(card.name)}>
      <span className="mx-anew-art"><Painting art={drawn(card.art)} width={250} /></span>
      <b>{card.name}</b><span className="mx-anew-cost"><Cost of={card.cost} className={card.printed ? 'mx-changed' : ''} /></span>
      <small>{card.line}</small>
      <p>{withSigns(text)}</p>
      {card.power !== undefined && <strong>{card.power}/{card.toughness}</strong>}
    </span>
  );
}

export function Face({ card, size }: FaceProps<Card>) {
  const flat = useFlat();
  if (!known(card)) return <CardBack className="mx-back" />;
  if (size === 'tiny') return <div className="mx-tiny" data-frame={frameOf(card)} data-won={card.prize ? '' : undefined}><Painting art={drawn(card.art)} width={WIDTH.tiny} /></div>;
  const land = size === 'large' ? null : landColour(card.name), anew = (flat || card.old) && <Anew card={card} />;
  if (land) {
    return (
      <div className="mx-face" data-size={size} data-frame="L">
        {flat && anew}
        <span className="mx-landcard"><Painting art={drawn(card.art)} width={WIDTH[size]} alt={card.name} /><Pip of={land} /><b>{card.name}</b></span>
      </div>
    );
  }
  // Its words stand in the lower part, as on most cards: where they are said beside it in large, the painting alone is shown.
  const usual = !/Saga|Room|Class|Case|Planeswalker/.test(card.line ?? '') && !card.name.includes(' // '), room = isRoom(card);
  return (
    <div className="mx-face" data-size={size} data-frame={frameOf(card)} data-usual={size === 'large' && usual ? '' : undefined} data-lies={size === 'large' && room ? '' : undefined} data-old={card.old ? '' : undefined}>
      {anew}
      <span className="mx-blank" aria-hidden><b>{card.name}</b><Cost of={card.cost} /><small>{card.line}</small><p>{withSigns(card.text)}</p>{card.power !== undefined && <strong>{card.power}/{card.toughness}</strong>}</span>
      <Painting art={drawn(card.face)} width={WIDTH[size]} alt={card.name} />
      {size === 'hand' && card.cost && <Cost of={card.cost} className={`mx-face-cost ${card.printed ? 'mx-changed' : ''}`} />}
      {size !== 'hand' && card.printed && <Cost of={card.cost} className="mx-face-paid mx-changed" />}
      {(size === 'hand' || (size === 'large' && usual)) && card.power !== undefined && <strong className="mx-face-pt">{card.power}/{card.toughness}</strong>}
      {size === 'hand' && card.prize && <span className="mx-won">Won</span>}
    </div>
  );
}
