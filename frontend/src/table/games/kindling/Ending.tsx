/**
 * The last page: the words hang across the wall of whoever lost, a lantern for each letter, cut out of its paper. When you have won
 * they are lit; when you have lost nobody lights them. Under them stands a small theatre with the match in it (`Story`).
 */
import { useId, type CSSProperties } from 'react';
import type { EndingProps } from '../../module';
import { usePlanOfWindow } from './layout';
import type { KinBoard } from './types';
import './ending.css';

/** So many letters hang on one thread of a phone, a gap counts half. On a desk all of them hang on one. */
const MOST = 10;
const GAP = 0.5;
const long = (line: string) => [...line].reduce((sum, c) => sum + (c === ' ' ? GAP : 1), 0);

function threads(words: string, wide: boolean): string[] {
  if (wide) return [words];
  const lines: string[] = [];
  for (const word of words.split(' ')) {
    const last = lines[lines.length - 1];
    if (last !== undefined && long(`${last} ${word}`) <= MOST) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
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

export function Ending({ won, words, cause, told, story, record, again, decks, back }: EndingProps<KinBoard>) {
  const { wide } = usePlanOfWindow(), lines = threads(words, wide);
  return (
    <div className="kin-end" data-mood={won === null ? 'none' : won ? 'won' : 'lost'} data-wide={wide ? '' : undefined}>
      <h2 aria-label={words} style={{ '--most': Math.max(...lines.map(long)), '--lines': lines.length } as CSSProperties}>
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
