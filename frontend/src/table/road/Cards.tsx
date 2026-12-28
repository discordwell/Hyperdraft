/** Cards in rows, as large as they all go into their box, and a card with what the road says of it. */
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { usePlay } from '../here';
import { Painting } from '../kit/face';
import { Thing } from '../kit/things';
import type { FaceSize, GameModule } from '../module';
import type { Deck } from '../types';
import type { Road } from './api';

/** A kind of card in a deck: which, how many, and out of whose deck it came. */
export interface Pile { id: string; card: string; n: number; whose: string | null }
export function pilesOf(where: string, cards: readonly (readonly [string, string | null])[], faces: Road['faces']): Pile[] {
  const piles = new Map<string, Pile>();
  for (const [card, whose] of cards) {
    const id = `${where}:${card}${whose ? `<${whose}` : ''}`, was = piles.get(id);
    piles.set(id, { id, card, whose, n: (was?.n ?? 0) + 1 });
  }
  const cost = ({ card }: Pile) => (typeof faces[card].cost === 'number' ? faces[card].cost as number : 0);
  return [...piles.values()].sort((a, b) => cost(a) - cost(b) || (faces[a.card].name < faces[b.card].name ? -1 : 1));
}

const GAP = 0.14; // of a card's width, between two of them

/** How wide each of `n` cards may be in a box, where a card is `tall` times as high as it is wide. */
export function widest(n: number, box: { width: number; height: number }, tall: number): number {
  let best = 0;
  for (let across = 1; across <= n; across++) {
    const down = Math.ceil(n / across);
    best = Math.max(best, Math.min(box.width / (across + GAP * (across + 1)), box.height / (down * tall + GAP * (down + 1))));
  }
  return Math.floor(best);
}

/** A box full of cards. `n`: how many there is to be room for. */
export function Rows({ n, most = 170, className = '', children }: { n: number; most?: number; className?: string; children: ReactNode }) {
  const own = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = own.current;
    if (!box) return;
    // How high a card is for its width changes with the width, since its words wrap: so each width is tried on, from the largest
    // down to the first one that has room, and never up again. Two widths that ask for each other flickered without end.
    const fit = () => {
      for (let wide = most, last = Infinity; wide < last;) {
        box.style.setProperty('--w', `${wide}px`);
        box.style.setProperty('--gap', `${wide * GAP}px`);
        const face = box.querySelector<HTMLElement>('.rd-face'), tall = face?.offsetWidth ? face.offsetHeight / face.offsetWidth : 1.35;
        [last, wide] = [wide, Math.max(30, Math.min(wide, widest(n, { width: box.clientWidth, height: box.clientHeight }, tall)))];
      }
    };
    fit();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(fit);
    watch.observe(box, { box: 'border-box' }); // its rim is a part of the card's width: that is no other room
    return () => watch.disconnect();
  }, [n, most]);
  return <div ref={own} className={`rd-rows ${className}`}>{children}</div>;
}

/** What stands for a deck: small in a circle, or `large` behind the words of whom one may meet. */
export function DeckArt({ deck, game: { RoadDeck }, large }: { deck: Deck; game: GameModule; large?: boolean }) {
  if (RoadDeck) return <RoadDeck deck={deck} large={large} />;
  return <Painting art={deck.art} width={large ? 1280 : 60} focus="50% 20%">{!large && <b>{deck.name.charAt(0)}</b>}</Painting>;
}

/** Whose card it was: the face of that deck, small. */
export function Whose({ deck }: { deck: Deck }) {
  const { game } = usePlay();
  return <span className="rd-whose" role="img" aria-label={`Taken from ${deck.name}`} title={`Taken from ${deck.name}`}><DeckArt deck={deck} game={game} /></span>;
}

export function RoadCard({ id, n = 1, whose, size = 'hand', gone = false }: { id: string; n?: number; whose?: Deck; size?: FaceSize; gone?: boolean }) {
  const { game: { Face }, card } = usePlay();
  if (gone) return <span className="rd-card rd-hole" aria-hidden><span className="rd-face"><Face id={id} card={card(id)} size={size} /></span></span>;
  return (
    <Thing id={id} className="rd-card" label={`${card(id)?.name}${n > 1 ? `, ${n} of them` : ''}${whose ? `, taken from ${whose.name}` : ''}`}>
      <span className="rd-face"><Face id={id} card={card(id)} size={size} /></span>
      {n > 1 && <b className="rd-n" aria-hidden>×{n}</b>}
      {whose && <Whose deck={whose} />}
    </Thing>
  );
}
