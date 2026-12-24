/** Your cards in a fan: they overlap to stay inside their box, and the one you touch comes up. */
import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { usePlay } from '../here';
import { makesRoom, rowOf, type Row } from './carry';
import { makesWay } from './read';
import type { Shown } from './compare';
import { Thing } from './things';

export interface HandProps {
  /** The zone the hand is: "you.hand". */
  zone?: string;
  className?: string;
  /** Degrees between the outermost cards. 0 lays them flat. */
  fan?: number;
  /** While this holds, a card that goes leaves those on its left where they lie; then the row is in the middle again. Default: it always is. */
  stays?: boolean;
  /** What is drawn on each card. Default: the game's `Face`. */
  children?: (card: Shown) => ReactNode;
}

export function Hand({ zone = 'you.hand', className = '', fan = 16, stays = false, children }: HandProps) {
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
  const cards = play.zone(zone);
  const { hold, raised, carried } = play;
  const n = cards.length;
  const spread = n > 1 ? Math.min(fan, n * 3.2) : 0;
  const lean = size.card * 1.4 * Math.sin((spread / 2) * (Math.PI / 180)); // how far the outer cards lean out of their own width
  const close = n > 1 ? Math.min(size.card * 0.93, (size.width - size.card - 2 * lean) / (n - 1)) : 0;
  const lay = useRef<{ row: Row; size: object } | null>(null);
  const row = rowOf(stays && lay.current?.size === size ? lay.current.row : null, { n, mid: (n - 1) / 2, step: close, deg: n > 1 ? spread / (n - 1) : 0, closed: false }, (size.width - size.card) / 2 - lean);
  const { step } = row, shown = cards.some((c) => c.ghost); // what a move would bring is only looked at
  useLayoutEffect(() => {
    if (!shown) lay.current = { row, size };
  });
  const reach = Math.max(0, (size.width - size.card * 1.5) / 2); // a raised card is larger: the outermost still comes up whole
  const side = Math.max(0, (size.width - size.card) / 2);
  const at = (id: string | null | undefined) => cards.findIndex((c) => c.id === id && !c.ghost);
  const out = at(carried ? hold?.source : play.table.coming?.source); // gone with the pointer, or held up over the board: the others close up behind it
  const up = hold === null ? at(raised) : carried ? -1 : at(hold.source); // one that points at its target stays up, where it lies
  const { looking } = play, read = hold === null && looking && !play.pointer.current.touch ? at(looking.id) : -1;
  const way = read < 0 || step === 0 && n > 1 ? null : makesWay({ n, up: read, wide: size.read, card: size.card, box: size.width - 2 * lean, step, mid: row.mid });
  const { Face } = play.game;
  return (
    <div ref={ref} className={`t-hand ${className}`} data-hand="" role="group" aria-label="Your hand">
      <span className="t-hand-gauge" aria-hidden><i className="t-read-gauge" /></span>
      {cards.map((c, i) => {
        const off = i - row.mid;
        const turn = off * row.deg;
        const x = way ? way.at[i] : off * step + (out < 0 || i === out ? makesRoom(i, up, size.card) : (i < out ? (stays ? 0 : 0.5) : stays ? -1 : -0.5) * step);
        return (
          <Thing
            key={c.id} id={c.id} ghost={c.ghost} className="t-hand-card"
            data-lies={Math.round(off * step)}
            data-raised={i === up && (hold === null || (play.points && play.by !== 'tap')) && !play.ways ? '' : undefined}
            style={{
              '--x': `${Math.max(-side, Math.min(side, x))}px`, '--up-x': `${Math.max(-reach, Math.min(reach, off * step))}px`, '--turn': `${turn}deg`,
              '--sink': `${Math.abs(turn) ** 1.6 * 0.42}px`, zIndex: i + 1, ...(way && i === read && { '--read-x': `${way.middle}px` }),
            } as CSSProperties}
          >
            {children ? children(c) : <Face id={c.id} card={play.card(c.id)} size="hand" />}
          </Thing>
        );
      })}
    </div>
  );
}
