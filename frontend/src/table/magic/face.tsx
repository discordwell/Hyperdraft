/** A card as it is printed: the real one, and its words in its colour until its picture has come. In a hand its cost stands at the edge that is always in view;
 *  elsewhere only one that is not the printed one, over that: what an X was, a kicker, a discount. */
import { useLayoutEffect, useRef, useSyncExternalStore, type CSSProperties } from 'react';
import type { FaceProps } from '../module';
import { CardBack, Painting } from '../kit';
import { Cost, Pip, frameOf, landColour, withSigns } from './mana';
import { plainly } from './plainly';
import { drawn, isRoom, type Card, type Colour } from './shape';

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
const sizeOf = (letters: number) => { const at = LONG.findIndex((n) => letters <= n); return at < 0 ? LONG.length : at; };
/** Words that would run over the edge of their card are set a little smaller, until all of them stand on it: seven of seventeen ended in the middle of a sentence (2026-12-29). */
function useFits() {
  const own = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const card = own.current, words = card?.querySelector<HTMLElement>(':scope > p');
    if (!card || !words) return;
    const fits = () => {
      words.style.removeProperty('font-size');
      if (!words.offsetWidth) return;
      for (let px = parseFloat(getComputedStyle(words).fontSize), n = 0; n < 12 && card.scrollHeight > card.clientHeight + 1; n++) words.style.fontSize = `${(px *= 0.95)}px`;
    };
    fits();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(fits);
    watch.observe(card);
    return () => watch.disconnect();
  }, []);
  return own;
}

function Sheet({ card, land }: { card: Card; land: Colour | null }) {
  const own = useFits();
  const lines = plainly(card), text = lines.filter((l) => !l.also).map((l) => l.lead ?? l.text!).join('\n'), many = text.split('\n').reduce((n, line) => n + Math.ceil(line.length / 70), 0) > 4;
  const all = lines.reduce((n, l) => n + (l.lead ?? '').length + (l.text ?? '').length + (l.means ?? '').length + 1, 0), pips = card.cost?.match(/\{[^}]+\}|\d+|[A-Z]/g)?.length ?? 0;
  return (
    <span ref={own} className="mx-anew" aria-hidden data-many={many ? '' : undefined} data-long={sizeOf(text.length)} data-all={sizeOf(all)} style={{ ...named(card.name), '--pips': pips, '--kind': card.line?.length ?? 1 } as CSSProperties}>
      <span className="mx-anew-art"><Painting art={drawn(card.art)} width={250} /></span>
      <b>{card.name}</b><span className="mx-anew-cost">{land ? <Pip of={land} /> : <Cost of={card.cost} className={card.printed ? 'mx-changed' : ''} />}</span>
      <small>{card.line}</small>
      <p>{lines.map((l, i) => <span key={i} data-also={l.also ? '' : undefined}>{i > 0 && '\n'}{l.lead ? <><b>{withSigns(l.lead)}{!l.means && '.'}</b>{l.means && <span className="mx-means">: {l.means}</span>}</> : withSigns(l.text!)}</span>)}</p>
      {card.power !== undefined && <strong>{card.power}/{card.toughness}</strong>}
    </span>
  );
}

/** A card set anew, in the type and the words of the table: every card of the draft, wherever it lies, wears this one dress. Decided by the coordinator, 29 December 2026, for every hand that is being chosen, the packs of a draft with it:
 *  "nobody can choose what to give back without knowing what it does"; and since the same day for the hand one plays from, where the same card had come back as a scan of its print, its name gold on gold.
 *  `anew.css` says how it is laid out: upright, as a strip where little of it is free, lying where a finger has taken it up, without its words where those stand beside it. */
export function Anew({ card, size }: FaceProps<Card>) {
  if (!known(card)) return <CardBack className="mx-back" />;
  if (size === 'tiny') return <Tiny card={card} />;
  const land = landColour(card.name);
  return (
    <div className="mx-face" data-anew="" data-size={size} data-frame={land ? 'L' : frameOf(card)} data-usual={size === 'large' ? '' : undefined}>
      <Sheet key={card.text} card={card} land={land} />
      {land && size !== 'large' && <span className="mx-landcard"><Painting art={drawn(card.art)} width={WIDTH[size]} alt={card.name} /><Pip of={land} /><b>{card.name}</b></span>}
      {size === 'hand' && card.prize && <span className="mx-won">Won</span>}
    </div>
  );
}

const Tiny = ({ card }: { card: Card }) => <div className="mx-tiny" data-frame={frameOf(card)} data-won={card.prize ? '' : undefined}><Painting art={drawn(card.art)} width={WIDTH.tiny} /></div>;

/** The card as it is printed. */
export function Face({ card, size }: FaceProps<Card>) {
  if (!known(card)) return <CardBack className="mx-back" />;
  if (size === 'tiny') return <Tiny card={card} />;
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
