/** Your cards in a fan: they overlap to stay inside their box, and the one you touch comes up. */
import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { usePlay } from '../here';
import { makesRoom } from './carry';
import { still } from './motion';
import { makesWay } from './read';
import type { Shown } from './compare';
import { Thing } from './things';

const ASIDE_MS = 240;
/** The hand gives its place to cards that are to be chosen from, and comes back: the board's style says where to, this makes it a way and not a jump. What flies to
 * the hand is measured in the same moment, so it sets off only after that. */
export function useAside(box: RefObject<HTMLElement | null>, away: boolean): void {
  const middle = useRef<number | null>(null);
  useLayoutEffect(() => {
    const el = box.current, was = middle.current, r = el?.getBoundingClientRect();
    if (!el || !r?.width) return;
    const now = (middle.current = r.left + r.width / 2);
    if (was !== null && Math.abs(was - now) > 1 && !still()) queueMicrotask(() => el.animate?.([{ translate: `${was - now}px` }, { translate: '0' }], { duration: ASIDE_MS, easing: 'cubic-bezier(.3, .7, .2, 1)' }));
  }, [away, box]);
}

export interface HandProps {
  /** The zone the hand is: "you.hand". */
  zone?: string;
  className?: string;
  /** Degrees between the outermost cards. 0 lays them flat. */
  fan?: number;
  /** It lies elsewhere for now: other cards are to be chosen from where it lies (`useAside`). */
  aside?: boolean;
  /** Cards of it that stand elsewhere for now: raised to answer a question, say. The others close up. */
  without?: readonly string[];
  /** What is drawn on each card. Default: the game's `Face`. */
  children?: (card: Shown) => ReactNode;
}

export function Hand({ zone = 'you.hand', className = '', fan = 16, aside = false, without, children }: HandProps) {
  const play = usePlay();
  const box = useRef<HTMLDivElement | null>(null);
  const { bind } = play;
  const ref = useCallback((el: HTMLDivElement | null) => {
    box.current = el;
    bind('hand')(el);
  }, [bind]);
  const [size, setSize] = useState({ width: 0, card: 0, read: 0 });
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const card = el.querySelector<HTMLElement>('.t-hand-gauge')?.offsetWidth ?? 0, read = el.querySelector<HTMLElement>('.t-read-gauge')?.offsetWidth ?? 0;
      setSize((was) => (was.width === el.clientWidth && was.card === card && was.read === read ? was : { width: el.clientWidth, card, read }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  useAside(box, aside);
  const all = play.zone(zone), cards = without?.length ? all.filter((c) => !without.includes(c.id)) : all;
  const { hold, raised, carried } = play;
  const n = cards.length;
  const spread = n > 1 ? Math.min(fan, n * 3.2) : 0;
  const lean = size.card * 1.4 * Math.sin((spread / 2) * (Math.PI / 180)); // how far the outer cards lean out of their own width
  // So much of a card is free beside the next one: a game that has numbers there lays them by it (`--t-step`).
  const step = n > 1 ? Math.min(size.card * 0.93, (size.width - size.card - 2 * lean) / (n - 1)) : 0;
  const reach = Math.max(0, (size.width - size.card * 1.5) / 2); // a raised card is larger: the outermost still comes up whole
  const side = Math.max(0, (size.width - size.card) / 2 - lean); // pushed aside by one that comes up, they stay in the window
  const at = (id: string | null | undefined) => cards.findIndex((c) => c.id === id && !c.ghost);
  const out = at(carried ? hold?.source : play.table.coming?.source); // gone with the pointer, or held up over the board: the others close up behind it
  const up = hold === null ? at(raised) : carried ? -1 : at(hold.source); // one that points at its target stays up, where it lies
  const { looking } = play, read = hold === null && looking && !play.pointer.current.touch ? at(looking.id) : -1;
  const way = read < 0 || step === 0 && n > 1 ? null : makesWay({ n, up: read, wide: size.read, card: size.card, box: size.width - 2 * lean, step });
  const { Face } = play.game;
  return (
    <div ref={ref} className={`t-hand ${className}`} style={{ '--t-step': `${Math.max(0, step)}px` } as CSSProperties} data-hand="" role="group" aria-label="Your hand">
      <span className="t-hand-gauge" aria-hidden><i className="t-read-gauge" /></span>
      {cards.map((c, i) => {
        const off = i - (n - 1) / 2;
        const turn = n > 1 ? (off / (n - 1)) * spread : 0;
        const x = way ? way.at[i] : off * step + (out < 0 || i === out ? makesRoom(i, up, size.card) : (i < out ? 0.5 : -0.5) * step);
        return (
          <Thing
            key={c.id} id={c.id} ghost={c.ghost} className="t-hand-card"
            data-lies={Math.round(off * step)}
            data-raised={i === up && (hold === null || (play.points && play.by !== 'tap')) && !play.ways ? '' : undefined}
            style={{
              '--x': `${Math.max(-side, Math.min(side, x))}px`, '--up-x': `${Math.max(-reach, Math.min(reach, off * step))}px`, '--turn': `${turn}deg`,
              '--sink': `${Math.abs(turn) ** 1.6 * 0.42}px`, zIndex: i + 1, ...(way && i === read && { '--read-x': `${way.middle}px` }),
              ...(i === out && play.sent && { visibility: 'hidden' }), // played: what is pressed here is the card beside it
            } as CSSProperties}
          >
            {children ? children(c) : <Face id={c.id} card={play.card(c.id)} size="hand" />}
          </Thing>
        );
      })}
    </div>
  );
}
