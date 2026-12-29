/** The last page: the words come as balloons, one for each letter, into the half of the street that is empty now: up there in gold when theirs
 *  have flown, down here in their blue and in the rain when yours have. Why, and the ways on, stand on the ledge, which comes up for them. */
import { useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import type { EndingProps } from '../../module';
import { imageOf } from './art';
import { lastBlow } from './last';
import { Fitted } from './signs';
import { Air } from './Sky';
import type { FinanceBoard } from './types';
import WIDE from './letters/wide.json';
import './ending.css';

/** Drawn by `scripts/art/finance/letters.py`: every capital in both colours, all as high as each other. */
const files = import.meta.glob<string>('./letters/*.webp', { eager: true, query: '?url', import: 'default' });
type Colour = 'gold' | 'blue';
const fileOf = (letter: string, colour: Colour): string | undefined => files[`./letters/${colour}-${letter}.webp`];
const wide = (letter: string): number => (WIDE as Record<string, number>)[letter] ?? 0.62;
const colourOf = (won: boolean | null): Colour => (won === false ? 'blue' : 'gold');

const kept = new Map<string, HTMLImageElement>();
/** While the banner falls: so that they are there when they are let up. */
export function blowUp(won: boolean) {
  if (typeof Image === 'undefined') return;
  imageOf('bell');
  for (const letter of won ? 'YOUWN' : 'YOULST') {
    const src = fileOf(letter, colourOf(won));
    if (!src || kept.has(src)) continue;
    const img = new Image();
    img.src = src;
    img.decode?.().catch(() => {});
    kept.set(src, img);
  }
}

/** In widths of its own height: how long the letters are side by side. */
const long = (word: string): number => [...word].reduce((sum, letter) => sum + wide(letter), 0);

function Letters({ text, colour }: { text: string; colour: Colour }) {
  const words = text.toUpperCase().split(' ');
  let nth = 0;
  return (
    <h2 className="fi-last-words" aria-label={text} style={{ '--all': long(words.join('')) + (words.length - 1) * 0.36, '--word': Math.max(...words.map(long)), '--words': words.length } as CSSProperties}>
      {words.map((word, i) => (
        <span key={i} aria-hidden>
          {[...word].map((letter, k) => {
            const src = fileOf(letter, colour);
            return <i key={k} style={{ '--nth': nth++, '--wide': wide(letter) } as CSSProperties}>{src ? <img src={src} alt="" decoding="sync" draggable={false} /> : <b>{letter}</b>}</i>;
          })}
        </span>
      ))}
    </h2>
  );
}

const RINGS_MS = 460;
export function Ending({ won, words, cause, told, did, table, record, again, decks, back }: EndingProps<FinanceBoard>) {
  const [rung, ring] = useState(false), goes = useRef(false);
  /** The bell one presses is the one that rings: it stood still, and then everything dissolved at once (two who saw it for the first time, 2026-12-29). The next match is asked for as the street
   *  has been left. */
  const rings = (e: MouseEvent) => {
    const button = (e.target as HTMLElement).closest('button');
    if (!button || button.disabled || goes.current || still()) return;
    e.stopPropagation();
    if (rung) return;
    ring(true);
    say('bell');
    setTimeout(() => {
      goes.current = true;
      button.click();
      setTimeout(() => { // no match came of it
        goes.current = false;
        ring(false);
      }, 4000);
    }, RINGS_MS);
  };
  const last = table.page?.watch ? null : lastBlow(table.steps, won), its = last ? last.card : did?.card, says = last?.says ?? told;
  return (
    <div className="fi-last" data-mood={won === null ? 'none' : won ? 'won' : 'lost'} data-rung={rung ? '' : undefined}>
      <Letters text={words} colour={colourOf(won)} />
      {won === false && <div className="fi-last-rain" aria-hidden><Air rate={2} /></div>}
      <div className="fi-last-ledge">
        <div className="fi-last-why">
          {its?.draw && <span className="fi-last-did"><Fitted name={its.draw} debt={its.debt ?? 0} /></span>}
          <div><p>{cause}</p>{says && <p>{says}</p>}</div>
        </div>
        <span className="fi-last-again" onClickCapture={rings}>{again}</span>
        <div className="fi-last-ways"><span>{decks}{back}</span>{record}</div>
      </div>
    </div>
  );
}
