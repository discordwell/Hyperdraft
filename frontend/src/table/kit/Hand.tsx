/** Your cards in a fan: they overlap to stay inside their box, and the one you touch comes up. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { usePlay } from '../here';
import { makesRoom } from './carry';
import { still } from './motion';
import { makesWay, stepsAside } from './read';
import type { Shown } from './compare';
import { Thing } from './things';

const ASIDE_MS = 240;
const ON_IT = 0.17; // of its width: so much of a card is seen under the next one of the same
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

const RESTED_MS = 320;
/** Those before the card that is read (`read`, -1: none) step aside once the pointer has rested there, and lie so for the pointer too until it rests elsewhere: `by` is how far each does so
 * (`stepsAside`), `lies` what is asked for the card under the pointer (`data-lies`). */
export function useStepsAside(ids: readonly string[], read: number, lies: readonly number[], far: () => number[]): { by: (i: number) => number; lies: (i: number) => number } {
  const [aside, setAside] = useState<{ up: string; by: Record<string, number> } | null>(null), up = ids[read] as string | undefined, now = useRef(far), had = useRef(aside);
  now.current = far;
  had.current = aside;
  useEffect(() => {
    if (up === undefined) return setAside(null);
    const rests = setTimeout(() => {
      const by = now.current();
      setAside({ up, by: { ...Object.fromEntries(ids.map((id, i) => [id, by[i]])), [up]: had.current?.by[up] ?? 0 } }); // its own place is where the pointer came to it
    }, RESTED_MS);
    return () => clearTimeout(rests);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [up, ids.join()]);
  return { by: (i) => (aside && aside.up === up && i !== read ? aside.by[ids[i]] ?? 0 : 0), lies: (i) => lies[i] - (up === undefined ? 0 : aside?.by[ids[i]] ?? 0) };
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
  /** Cards for which it says the same lie on one another, each a little to the right of the one before, and take the room of one: a long hand can be read then. */
  alike?: (card: Shown) => string | null;
  /** Its cards lie beside each other with nothing behind them (balloons, tokens): the one that is read under a mouse stands over the row, which stays as it is. Standing in
   *  the row it pushed the next one onto the one after it, and two names could not be read (Finance, 2026-12-29). */
  above?: boolean;
  /** Its cards lie where the board's style puts them for now, and not in this row (a first hand held up to be read): the one under the finger is the one that is meant. */
  placed?: boolean;
  /** Nothing makes room for one that comes up: they have gaps between them, and stay where they are read (Magic's first hand). */
  fixed?: boolean;
  /** What is drawn on each card. Default: the game's `Face`. */
  children?: (card: Shown) => ReactNode;
}

export function Hand({ zone = 'you.hand', className = '', fan = 16, aside = false, without, alike, above = false, placed = false, fixed = false, children }: HandProps) {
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
    // A card may grow as the hand empties, and the hand stays as wide: spread by the old width the outer ones stood 3 px off a phone (Clankers, 2026-12-29).
    for (const it of [el, ...el.querySelectorAll('.t-hand-gauge, .t-read-gauge')]) watch.observe(it);
    return () => watch.disconnect();
  }, []);
  useAside(box, aside);
  const all = play.zone(zone), here = without?.length ? all.filter((c) => !without.includes(c.id)) : all;
  const same = here.map((c, i) => (alike && !c.ghost ? alike(c) : null) ?? i), cards = alike ? here.filter((_, i) => same.indexOf(same[i]) === i).flatMap((c) => here.filter((_, i) => same[i] === same[here.indexOf(c)])) : here;
  const { hold, raised, carried } = play;
  const n = cards.length;
  const spread = n > 1 ? Math.min(fan, n * 3.2) : 0;
  const lean = size.card * 1.4 * Math.sin((spread / 2) * (Math.PI / 180)); // how far the outer cards lean out of their own width
  // So much of a card is free beside the next one: a game that has numbers there lays them by it (`--t-step`).
  const heaps = new Set(same).size, on = (n - heaps) * size.card * ON_IT, step = heaps > 1 ? Math.min(size.card * 0.93, (size.width - size.card - 2 * lean - on) / (heaps - 1)) : 0;
  const lies: number[] = [];
  cards.forEach((c, i) => lies.push(i ? lies[i - 1] + (same[here.indexOf(c)] === same[here.indexOf(cards[i - 1])] ? size.card * ON_IT : step) : -((heaps - 1) * step + on) / 2));
  const reach = Math.max(0, (size.width - size.card * 1.5) / 2); // a raised card is larger: the outermost still comes up whole
  const side = Math.max(0, (size.width - size.card) / 2 - lean); // pushed aside by one that comes up, they stay in the window
  const at = (id: string | null | undefined) => cards.findIndex((c) => c.id === id && !c.ghost);
  const out = at(carried ? hold?.source : play.table.coming?.source); // gone with the pointer, or held up over the board: the others close up behind it
  const up = hold === null ? at(raised) : carried ? -1 : at(hold.source); // one that points at its target stays up, where it lies
  const { looking } = play, read = hold === null && looking && !play.pointer.current.touch ? at(looking.id) : -1;
  const way = above || read < 0 || !size.card && n > 1 ? null : makesWay({ n, up: read, wide: size.read, card: size.card, box: size.width - 2 * lean, lies });
  const steps = useStepsAside(cards.map((c) => c.id), way ? read : -1, lies, () => (way ? stepsAside({ up: read, wide: size.read, card: size.card, middle: way.middle, lies, box: size.width - 2 * lean }) : []));
  const left = out < 0 ? 0 : out < n - 1 ? lies[out + 1] - lies[out] : out ? lies[out] - lies[out - 1] : 0; // the room of the one that is gone
  const { Face } = play.game;
  return (
    <div ref={ref} className={`t-hand ${className}`} style={{ '--t-step': `${Math.max(0, step)}px` } as CSSProperties} data-hand="" data-above={above ? '' : undefined} role="group" aria-label="Your hand">
      <span className="t-hand-gauge" aria-hidden><i className="t-read-gauge" /></span>
      {cards.map((c, i) => {
        const long = lies[n - 1] - lies[0], turn = long ? (lies[i] / long) * spread : 0;
        const x = way ? way.at[i] - steps.by(i) : lies[i] + (out < 0 || i === out ? (fixed ? 0 : makesRoom(i, up, size.card)) : (i < out ? 0.5 : -0.5) * left);
        return (
          <Thing
            key={c.id} id={c.id} ghost={c.ghost} className="t-hand-card"
            data-lies={placed ? undefined : Math.round(steps.lies(i))}
            data-raised={i === up && (hold === null || (play.points && play.by !== 'tap')) && !play.ways ? '' : undefined}
            style={{
              '--x': `${Math.max(-side, Math.min(side, x))}px`, '--up-x': `${Math.max(-reach, Math.min(reach, lies[i]))}px`, '--turn': `${turn}deg`,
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
