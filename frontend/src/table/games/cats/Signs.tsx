/**
 * The numbers of the room, each kind with a form of its own: brass on a collar is how strong a cat is, white on blue
 * enamel is points, a crimson ticket is what a move would bring, and green is sick.
 */
import type { CSSProperties, ReactNode } from 'react';
import { usePlay } from '../../kit';
import { Drawing, Num } from './Drawn';
import type { CatsBoard, PlaceName, Who } from './types';

export const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);

/** A collar tag. `won` puts it into a show rosette. */
export function Tag({ children, r, won, className = '', style }: { children: string | number; r: number; won?: boolean; className?: string; style?: CSSProperties }) {
  const text = String(children);
  return (
    <span className={`cats-tag ${className}`} data-won={won ? '' : undefined} style={{ '--r': `${r}px`, ...style } as CSSProperties}>
      {won && <Rosette />}
      <i />
      <Num size={r * (text.length > 2 ? 0.86 : text.length > 1 ? 1.06 : 1.24)}>{text}</Num>
    </span>
  );
}

function Rosette() {
  return (
    <svg className="cats-rosette" viewBox="-60 -60 120 160" aria-hidden>
      <path d="M-6 24 -46 92 -24 84 -10 98 18 30Z" fill="#a92c55" />
      <path d="M6 24 46 92 24 84 10 98 -18 30Z" fill="#e04b72" />
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2;
        return <circle key={i} cx={Math.cos(a) * 44} cy={Math.sin(a) * 44} r="13" fill={i % 2 ? '#e04b72' : '#ec7f9b'} />;
      })}
      <circle r="42" fill="#a92c55" />
    </svg>
  );
}

/** A ticket with what a move would change here. Good for the house it hangs at or not is told by its colour. */
export function Ticket({ by, kind = 'points', className = '' }: { by: number | null; kind?: 'points' | 'better'; className?: string }) {
  return (
    <span className={`cats-ticket ${className}`} data-way={by === null ? 'open' : by < 0 ? 'down' : 'up'} data-kind={kind}>
      <Num size="1em">{by === null ? '?' : signed(by)}</Num>
    </span>
  );
}

/** What a preview would change at a path: a number, null when nobody can say yet, undefined when nothing changes. */
export function useChange(path: string): number | null | undefined {
  const change = usePlay<CatsBoard>().preview?.change(path);
  return !change ? undefined : change.unsure || change.by === null ? null : change.by;
}

const NUMBER: Record<PlaceName, string> = { couch: 'couch_better', sunbeam: 'points.sunbeam', bowl: 'points.bowl' };

/** What a place is worth now, and beside it what the move in the hand would make of it. */
export function PlaceSign({ who, place, size, stake, style }: { who: Who; place: PlaceName; size: number; stake: boolean; style?: CSSProperties }) {
  const { board, bind, preview } = usePlay<CatsBoard>(), house = board[who], path = `${who}.${NUMBER[place]}`;
  const change = useChange(path), stakes = board.stakes[place][who], sick = place === 'bowl' && house.sick;
  const value = place === 'couch' ? house.couch_better : house.points[place];
  const might = place === 'couch' ? stakes.better : stakes.points;
  const eats = (preview?.board as CatsBoard | undefined)?.[who].counts.bowl;
  return (
    <span className="cats-sign" data-place-sign={place} data-sick={sick ? '' : undefined} style={{ '--h': `${size}px`, ...style } as CSSProperties}>
      <span ref={bind(`stat:${path}`)} className={place === 'couch' ? 'cats-brass' : 'cats-plate'} aria-label={`${place}: ${value}`}>
        <Num size="calc(var(--h) * .66)">{place === 'couch' ? signed(value) : value}</Num>
      </span>
      {change !== undefined ? <Ticket by={change} kind={place === 'couch' ? 'better' : 'points'} />
        : stake && <Ticket by={might} kind={place === 'couch' ? 'better' : 'points'} />}
      {place === 'bowl' && <Mouths eat={house.counts.bowl} then={typeof eats === 'number' ? eats : stake ? house.counts.bowl + 2 : null} holds={house.holds} />}
    </span>
  );
}

/** One pip for each cat the bowl can feed, filled by those who eat there; those it cannot feed stand red beside them. */
function Mouths({ eat, then, holds }: { eat: number; then: number | null; holds: number }) {
  const n = Math.max(holds, eat, then ?? 0);
  return (
    <span className="cats-mouths" aria-label={`${eat} of ${holds}`}>
      {Array.from({ length: n }, (_, i) => (
        <i key={i} data-on={i < eat ? '' : undefined} data-soon={i >= eat && then !== null && i < then ? '' : undefined} data-over={i >= holds ? '' : undefined} />
      ))}
    </span>
  );
}

/** The house number: its points. */
export function Score({ who, size, style }: { who: Who; size: number; style?: CSSProperties }) {
  const { board, bind } = usePlay<CatsBoard>(), change = useChange(`${who}.score`), score = board[who].score;
  return (
    <span className="cats-score" style={{ '--h': `${size}px`, ...style } as CSSProperties}>
      <span ref={bind(`stat:${who}.points.more`)} className="cats-plate" key={score} aria-label={`${who === 'you' ? 'Your' : 'Their'} points: ${score}`}>
        <Num size="calc(var(--h) * .7)">{score}</Num>
      </span>
      {change !== undefined && <Ticket by={change} />}
    </span>
  );
}

/** The place a trick is about, as a thing. */
export function Token({ place, size, className = '' }: { place: PlaceName | null; size: number; className?: string }) {
  if (!place) return <span className={`cats-token ${className}`} style={{ width: size, height: size }}><Num size={size * 0.7}>?</Num></span>;
  const mid = { couch: [60, 58], sunbeam: [54, 54], bowl: [60, 62] }[place];
  return (
    <span className={`cats-token ${className}`} style={{ width: size, height: size }}>
      <Drawing name={place} u={size / 118} style={{ left: `calc(50% - ${(mid[0] - 60) * (size / 118)}px)`, top: place === 'sunbeam' ? '50%' : `calc(50% + ${26 * (size / 118)}px)` }} />
    </span>
  );
}

export function Paper({ children, className = '', style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return <span className={`cats-paper ${className}`} style={style}>{children}</span>;
}
