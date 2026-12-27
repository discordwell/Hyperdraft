/** Cards in rows, as large as they all go into their box, and a card with what the road says of it. */
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { usePlay } from '../here';
import { Painting } from '../kit/face';
import { Thing } from '../kit/things';
import type { FaceSize } from '../module';
import type { Deck } from '../types';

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
  const own = useRef<HTMLDivElement>(null), [wide, setWide] = useState(60);
  useLayoutEffect(() => {
    const box = own.current;
    if (!box) return;
    const fit = () => {
      const face = box.querySelector<HTMLElement>('.rd-face'), tall = face?.offsetWidth ? face.offsetHeight / face.offsetWidth : 1.35;
      setWide(Math.max(30, Math.min(most, widest(n, { width: box.clientWidth, height: box.clientHeight }, tall))));
    };
    fit();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(fit);
    watch.observe(box);
    return () => watch.disconnect();
  }, [n, most]);
  return <div ref={own} className={`rd-rows ${className}`} style={{ '--w': `${wide}px`, '--gap': `${wide * GAP}px` } as CSSProperties}>{children}</div>;
}

/** Whose card it was: the face of that deck, small. */
export function Whose({ deck }: { deck: Deck }) {
  return <span className="rd-whose" role="img" aria-label={`Taken from ${deck.name}`} title={`Taken from ${deck.name}`}><Painting art={deck.art} width={60}><b>{deck.name.charAt(0)}</b></Painting></span>;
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
