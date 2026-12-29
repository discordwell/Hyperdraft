/** Your own card that does something: you have just read it, so it is not held up once more. It stays at the place it is for while it does
 *  it, and goes to its pile from there; into what it heats it burns. */
import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import type { BoardProps } from '../../module';
import { usePlay } from '../../kit';
import { thing } from '../../kit/acting';
import { still } from '../../kit/motion';
import { Face } from './Face';
import { box, type Site } from './plan';
import { Fire } from './Reveal';
import { cellOf, placeNumber, type Card, type Scp } from './types';
import { useLeaving } from './useLeaving';

export interface Spent {
  id: string;
  card: Card;
  /** The middle of the place it is for, or of the house. */
  at: [x: number, y: number];
  burns: boolean;
  /** The pointer has laid it there; one that was only tapped comes out of the hand. */
  laid: boolean;
}
/** It comes to rest there, and is burnt (`scp-spent`), whether or not the next thing has begun. */
const BURNS_MS = 620;

/** What is being spent, and until its fire is out. */
export function useSpent(own: RefObject<HTMLElement | null>, s: Site, { coming, shows }: BoardProps<Scp>['table']): Spent | null {
  const { by, sent, hold, landed } = usePlay<Scp>(), grip = useRef(by);
  if (by) grip.current = by;
  useLayoutEffect(() => { // it goes on from where it was let go, not out of the hand once more
    const held = sent ? document.querySelector('.t-held[data-card]:not([hidden]) .t-held-card')?.getBoundingClientRect() : undefined;
    if (held?.width && hold?.source) landed.current = { id: hold.source, rect: held };
  }, [sent]); // eslint-disable-line react-hooks/exhaustive-deps
  const id = coming?.by === 'you' && coming.kind === 'play' && coming.source !== null && shows?.id === coming.source && coming.board.you.graveyard.includes(coming.source) ? coming.source : null;
  useEffect(() => { if (id && landed.current?.id === id) landed.current = null; }, [id, landed]); // held up from there now, and to its pile from where it is held
  const cell = id && cellOf(coming!.board, coming!), place = cell ? s.house.places[placeNumber(cell)] : undefined;
  const has = (what: string) => coming!.beats.some((b) => (b as unknown as { what: string }).what === what);
  const now: Spent | null = id ? {
    id, card: coming!.board.cards[id] as Card, at: place ? [(place[0] + place[2]) / 2, (place[1] + place[3]) / 2] : [s.house.size[0] * 0.5, s.house.size[1] * (!s.phone && has('burn') ? 0.8 : 0.58)], // what it burns of theirs is held up over it: it lay on what those cards do (2026-12-29)
    burns: !!place && !still() && has('heat'),
    laid: grip.current !== 'tap',
  } : null;
  const { shown } = useLeaving(now, BURNS_MS), [x, y] = shown?.at ?? [0, 0];
  useLayoutEffect(() => { // where the frame holds it up (`.t-announce-card`)
    const top = own.current?.closest<HTMLElement>('.t-table');
    top?.style.setProperty('--spent-x', String(x - s.house.size[0] / 2));
    top?.style.setProperty('--spent-y', String(s.house.size[1] - y));
  }, [own, s, x, y]);
  return shown;
}

/** It burns into the cell it heats. */
export function Burns({ s, spent: { id, card, at: [x, y], laid } }: { s: Site; spent: Spent }) {
  const play = usePlay<Scp>(), own = useRef<HTMLDivElement>(null), [w, h] = s.phone ? [42, 59] : [77, 108];
  useLayoutEffect(() => {
    const from = laid ? null : play.el(thing(id))?.getBoundingClientRect(), to = own.current?.getBoundingClientRect();
    if (from?.width && to?.width) own.current!.animate?.([{ transform: `translate(${from.x + from.width / 2 - to.x - to.width / 2}px, ${from.y + from.height / 2 - to.y - to.height / 2}px) scale(${from.width / to.width})` }, { transform: 'none' }], { duration: 170, easing: 'cubic-bezier(.3, .2, .2, 1)' });
    // Once, as it is let go.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <div ref={own} className="scp-spent" style={box([x - w, y - h, x + w, y + h])} aria-hidden><Face id={id} card={card} size="hand" /><Fire /></div>;
}
