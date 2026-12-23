/** Your cards in a fan: they overlap to stay inside their box, and the one you touch comes up. */
import { useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { usePlay } from '../here';
import type { Shown } from './compare';
import { Thing } from './things';

export interface HandProps {
  /** The zone the hand is: "you.hand". */
  zone?: string;
  className?: string;
  /** Degrees between the outermost cards. 0 lays them flat. */
  fan?: number;
  /** What is drawn on each card. Default: the game's `Face`. */
  children?: (card: Shown) => ReactNode;
}

export function Hand({ zone = 'you.hand', className = '', fan = 16, children }: HandProps) {
  const play = usePlay();
  const box = useRef<HTMLDivElement | null>(null);
  const { bind } = play;
  const ref = useCallback((el: HTMLDivElement | null) => {
    box.current = el;
    bind('hand')(el);
  }, [bind]);
  const [size, setSize] = useState({ width: 0, card: 0 });
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const card = el.querySelector<HTMLElement>('.t-hand-gauge')?.offsetWidth ?? 0;
      setSize((was) => (was.width === el.clientWidth && was.card === card ? was : { width: el.clientWidth, card }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const cards = play.zone(zone);
  const n = cards.length;
  const spread = n > 1 ? Math.min(fan, n * 3.2) : 0;
  const lean = size.card * 1.4 * Math.sin((spread / 2) * (Math.PI / 180)); // how far the outer cards lean out of their own width
  const step = n > 1 ? Math.min(size.card * 0.93, (size.width - size.card - 2 * lean) / (n - 1)) : 0;
  const reach = Math.max(0, (size.width - size.card * 1.5) / 2); // a raised card is larger: the outermost still comes up whole
  const { Face } = play.game;
  return (
    <div ref={ref} className={`t-hand ${className}`} data-hand="" role="group" aria-label="Your hand">
      <span className="t-hand-gauge" aria-hidden />
      {cards.map((c, i) => {
        const off = i - (n - 1) / 2;
        const turn = n > 1 ? (off / (n - 1)) * spread : 0;
        return (
          <Thing
            key={c.id} id={c.id} ghost={c.ghost} className="t-hand-card"
            data-raised={play.raised === c.id && play.hold === null ? '' : undefined}
            style={{
              '--x': `${off * step}px`, '--up-x': `${Math.max(-reach, Math.min(reach, off * step))}px`, '--turn': `${turn}deg`,
              '--sink': `${Math.abs(turn) ** 1.6 * 0.42}px`, zIndex: i + 1,
            } as CSSProperties}
          >
            {children ? children(c) : <Face id={c.id} card={play.card(c.id)} size="hand" />}
          </Thing>
        );
      })}
    </div>
  );
}
