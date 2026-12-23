/**
 * The last page: the words hang across the wall of whoever lost, a lantern for each letter, cut out of its paper. When you have won
 * they are lit; when you have lost nobody lights them. Under them stands a small theatre with the match in it (`Story`).
 */
import { useId, type CSSProperties } from 'react';
import type { EndingProps } from '../../module';
import { measure } from './figures';
import { usePlanOfWindow, type Plan } from './layout';
import type { KinBoard } from './types';
import './ending.css';

/** So many letters hang on one thread of a phone, a gap counts half. On a desk all of them hang on one, unless a large winner stands in the way. */
const MOST = 10;
const GAP = 0.5;
const long = (line: string) => [...line].reduce((sum, c) => sum + (c === ' ' ? GAP : 1), 0);

function threads(words: string, most: number): string[] {
  const lines: string[] = [];
  for (const word of words.split(' ')) {
    const last = lines[lines.length - 1];
    if (last !== undefined && long(`${last} ${word}`) <= most) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** On a desk, in units of the board: where the middle of the words hangs, and how large they are at most. */
const DESK = { x: { won: 0.636, lost: 0.364, none: 0.5 }, y: 142, letter: 108, tall: 1.76, more: 1.41, foot: 318 };
/** Every thread, how large a letter on it is, where the first hangs and how far the middle is moved, so that no lantern hangs over the face of whoever won. */
export function hung(words: string, plan: Plan, won: boolean | null, board: KinBoard): { lines: string[]; cell: number; top: number; moved: number } {
  const whole = [words], w = won === null ? null : won ? 'you' : 'foe', c = w && board.cards[board[w].front ?? ''];
  const room = (lines: string[]) => Math.min(DESK.letter, 860 / Math.max(...lines.map(long)));
  if (!w || !c?.form) return { lines: whole, cell: room(whole), top: DESK.y, moved: 0 };
  const [x, feet] = plan.half[w].front, tall = plan.half[w].tall[c.size ?? 'small'];
  const aside = Math.abs(x - DESK.x[won ? 'won' : 'lost'] * plan.w) - (tall * measure(c.form).r) / 2 - 8, over = feet - tall - DESK.y; // beside the winner, and over it
  const beside = (lines: string[]) => Math.min(room(lines), (2 * aside) / Math.max(...lines.map(long)));
  const one = Math.min(room(whole), Math.max(beside(whole), over / DESK.tall));
  if (one > 0.7 * room(whole)) return { lines: whole, cell: one, top: DESK.y, moved: 0 };
  const lines = threads(words, 0), high = DESK.tall + DESK.more * (lines.length - 1);
  const cell = Math.max(64, Math.min(beside(lines), (DESK.foot - 56) / high));
  const juts = Math.max(0, (Math.max(...lines.map(long)) * cell) / 2 - aside); // smaller than that they are no lanterns: they make way
  return { lines, cell, top: DESK.foot - high * cell, moved: won ? juts : -juts };
}

/** In hundredths of the room a letter takes; the thread hangs from two pins beyond the first and the last. Every lantern is a picture of its own, so that it can sway for nothing. */
function Garland({ line, first }: { line: string; first: number }) {
  const id = useId(), wide = long(line) * 100, ends = 60;
  const sag = (x: number) => { const t = (x + ends) / (wide + 2 * ends); return 272 * t * (1 - t) - 34; };
  let at = 0;
  return (
    <span className="kin-garland" style={{ '--all': wide / 100 } as CSSProperties} aria-hidden>
      <svg className="kin-garland-thread" viewBox={`0 0 ${wide} 176`}>
        <path d={`M${-ends} -34Q${wide / 2} 102 ${wide + ends} -34`} />
        {[-ends, wide + ends].map((x) => <g key={x}><circle cx={x} cy="-34" r="7" /><circle cx={x - 2} cy="-36" r="2.4" /></g>)}
      </svg>
      {[...line].map((letter, i) => {
        const x = at + 50;
        at += letter === ' ' ? GAP * 100 : 100;
        if (letter === ' ') return null;
        const own = `${id}${i}`, text = <text x="0" y="87" textAnchor="middle">{letter}</text>;
        return (
          <svg key={i} className="kin-lantern" viewBox="-50 0 100 150" style={{ '--i': first + i, '--x': x / 100, '--y': sag(x) / 100 } as CSSProperties}>
            <clipPath id={own}>{text}</clipPath>
            <ellipse className="kin-lantern-halo" cx="0" cy="64" rx="92" ry="96" />
            <path className="kin-lantern-cord" d="M0 0V13M0 117V127M-6 127L-8 146M0 127V149M6 127L8 146" />
            <path className="kin-lantern-paper" d="M-31 14C-47 34 -49 90 -31 116H31C49 90 47 34 31 14Z" />
            <path className="kin-lantern-light" d="M-31 14C-47 34 -49 90 -31 116H31C49 90 47 34 31 14Z" />
            <path className="kin-lantern-rib" d="M-38 27Q0 34 38 27M-43 45Q0 53 43 45M-44 66Q0 74 44 66M-43 87Q0 94 43 87M-37 104Q0 110 37 104" />
            <g clipPath={`url(#${own})`}><rect className="kin-lantern-edge" x="-60" y="0" width="120" height="130" /><g transform="translate(1.6 2.4)" className="kin-lantern-hole">{text}</g></g>
            <path className="kin-lantern-cap" d="M-33 8H33V17H-33ZM-33 112H33V121H-33Z" />
          </svg>
        );
      })}
    </span>
  );
}

export function Ending({ won, words, cause, told, story, record, again, decks, back, board }: EndingProps<KinBoard>) {
  const plan = usePlanOfWindow(), { wide } = plan, desk = wide ? hung(words, plan, won, board) : null, lines = desk?.lines ?? threads(words, MOST);
  return (
    <div className="kin-end" data-mood={won === null ? 'none' : won ? 'won' : 'lost'} data-wide={wide ? '' : undefined}>
      <h2 aria-label={words} style={{ '--most': Math.max(...lines.map(long)), '--lines': lines.length, ...(desk && { '--cell': `calc(${desk.cell.toFixed(1)} * var(--u))`, top: `calc(100% * ${desk.top.toFixed(1)} / ${plan.h})`, marginLeft: `calc(${desk.moved.toFixed(1)} * var(--u))` }) } as CSSProperties}>
        {lines.map((line, i) => <Garland key={line} line={line} first={lines.slice(0, i).join('').length} />)}
      </h2>
      <div className="kin-theatre">
        <i className="kin-theatre-arch" aria-hidden />
        <div className="kin-theatre-stage">{story}<i className="kin-theatre-drape" aria-hidden /></div>
        <div className="kin-theatre-front">
          <p>{cause}</p>
          {!story && told && <p>{told}</p>}
          {again}
          <div className="kin-theatre-small">{decks}{back}</div>
          {record}
        </div>
      </div>
    </div>
  );
}
