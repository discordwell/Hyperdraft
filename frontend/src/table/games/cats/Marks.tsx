/** The signs of the rules on the page (`paint/marks.ts` paints them): one by itself, a row of them, or in the middle of a sentence. */
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import { Painted, pxFor } from './Drawn';
import { LEAST } from './layout';
import { markBox, markOf } from './paint/marks';
import type { PlaceName } from './types';

const SIGN = /\{([^{}]+)\}/;

/** The signs of a sentence, in their order. */
export const marksIn = (says = ''): string[] => [...says.matchAll(new RegExp(SIGN, 'g'))].map((m) => m[1]);

export const markJob = (of: string, size: number) => ({ what: 'mark', of, px: pxFor(size / 100) }) as const;

/** One sign, `size` px high. */
export function Mark({ of, size, label, className = '', style }: { of: string; size: number; label?: string; className?: string; style?: CSSProperties }) {
  return (
    <span className={`cats-mark ${className}`} data-mark={of} role={label ? 'img' : undefined} aria-label={label} style={{ width: (markBox(of)[2] * size) / 100, height: size, ...style }}>
      <Painted job={markJob(of, size)} style={{ width: '100%', height: '100%' }} />
    </span>
  );
}

const GAP = 0.05;
/** How large the signs of a row are, at most `high`, and how far each lies over the one before it, so that it is no wider than `wide`: down to `least` they get smaller, and from there they lie over one another. */
export function rowOf(marks: readonly string[], high: number, wide: number, least = LEAST): { size: number; over: number } {
  const all = marks.reduce((sum, of) => sum + markBox(of)[2] / 100, 0), gaps = marks.length - 1;
  const size = Math.max(Math.min(high, least), Math.min(high, wide / (all + gaps * GAP)));
  return { size, over: gaps ? Math.max(-GAP * size, (all * size - wide) / gaps) : 0 };
}

/** Where the row under each cat of a hand stands: its middle, how wide it is, and one size for all of them. Cats sit closer than a long row is wide,
 *  so each row takes the room its neighbours leave, at least `AIR` from them and inside the window, and is never so far off that a finger on
 *  one of its signs touches the next cat. Where that is not enough the signs are smaller, down to LEAST, and then they lie closer. */
export function rowsUnder(says: readonly (string | undefined)[], middles: readonly number[], step: number, high: number, [left, right]: readonly [number, number]): { x: number; w: number; size: number }[] {
  const units = says.map((s) => marksIn(s).reduce((sum, of, i) => sum + markBox(of)[2] / 100 + (i ? GAP : 0), 0));
  for (let size = high, close = 1; ; size > LEAST ? size = Math.max(LEAST, size - 1) : close -= 0.04) {
    const w = units.map((u) => u * size * close), x = apart(middles, w, left, right);
    const fits = x[x.length - 1] + w[w.length - 1] / 2 <= right + 0.01 && x.every((at, i) => Math.abs(at - middles[i]) + w[i] / 2 <= (step + size) / 2 - 1);
    if (fits || close < 0.5) return x.map((at, i) => ({ x: at, w: w[i], size }));
  }
}
const AIR = 7;
/** As near to where they want to be as they can, in their order, `AIR` between them, from `left` to `right`. */
function apart(want: readonly number[], w: readonly number[], left: number, right: number): number[] {
  let at = 0;
  const off = w.map((wide, i) => (at += i ? (w[i - 1] + wide) / 2 + AIR : 0)), runs: { sum: number; n: number }[] = [];
  want.forEach((x, i) => { // whoever would stand in the next one's place shares the middle with it
    runs.push({ sum: x - off[i], n: 1 });
    for (let k = runs.length - 1; k > 0 && runs[k - 1].sum / runs[k - 1].n > runs[k].sum / runs[k].n; k--) { runs[k - 1].sum += runs[k].sum; runs[k - 1].n += runs[k].n; runs.pop(); }
  });
  const last = w.length - 1, from = left + w[0] / 2, until = right - w[last] / 2 - off[last];
  return runs.flatMap(({ sum, n }) => Array<number>(n).fill(Math.max(from, Math.min(until, sum / n)))).map((x, i) => x + off[i]);
}

/** What a sentence says in its signs alone, from left to right. `told`: whether it comes true, once one knows.
 *  owner 2026-12-23: "an icon with numbers is all you need". No sentence stands beside it, however short: the pointer or a resting finger brings that. */
export function Marks({ says, high, wide, told, className = '', style }: { says: string | undefined; high: number; wide: number; told?: boolean | null; className?: string; style?: CSSProperties }) {
  const marks = marksIn(says), { size, over } = rowOf(marks, high, wide);
  return (
    <span className={`cats-marks ${className}`} data-true={told === true ? '' : undefined} data-idle={told === false ? '' : undefined} style={style} aria-hidden>
      {marks.map((of, i) => <Mark key={i} of={of} size={size} style={i ? { marginLeft: -over } : undefined} />)}
    </span>
  );
}

/** A sentence with its signs in it (`GameModule.signs`). A sign and the word after it stay on one line. */
export function withSigns(text: string): ReactNode {
  if (!SIGN.test(text)) return text;
  const parts = text.split(SIGN); // words, sign, words, sign, words
  return parts.map((part, i) => {
    if (i % 2) return null;
    const of = parts[i - 1], [, word = '', rest = ''] = /^(\S*)([\s\S]*)$/.exec(part) ?? [];
    return of ? <Fragment key={i}><span className="cats-inline"><Mark of={of} size={26} />{word}</span>{rest}</Fragment> : <Fragment key={i}>{part}</Fragment>;
  });
}

/** What is known of a cat in a trick. `won` null: nobody can say yet. `counts`: its own power is a part of its number. `by`: its power won, whatever the numbers. */
export interface Fared { won: boolean | null; leads: boolean; place: PlaceName | null; counts: boolean; by: boolean; hushed: boolean }

const PLACE: Readonly<Record<string, PlaceName>> = { sofa: 'couch', sun: 'sunbeam', dish: 'bowl', room: 'bowl' };

/** Whether what a cat's signs say comes true in this trick, by the one that says when; null while that hangs on who wins, or on a place nobody has named. */
export function comesTrue(says: string | undefined, { won, leads, place, counts, by, hushed }: Fared): boolean | null {
  const [first, ...rest] = marksIn(says).map(markOf);
  if (!first) return null;
  const inTrick = /^(rosette|torn|arrow|behind|brass|hushed)$/.test(first.name);
  if (hushed && inTrick) return false;
  switch (first.name) {
    case 'rosette': return won;
    case 'torn': return won === null ? null : !won;
    case 'arrow': return leads;
    case 'behind': return counts;
    case 'brass': return rest.some((m) => m.name === 'rosette') ? (won === null ? null : by && won) : counts;
    case 'nap': return rest[0]?.name === 'sofa' ? place && place === 'couch' : true;
    case 'sofa': case 'sun': case 'dish': case 'room': return ['theirs', 'to', 'also'].some((w) => first.also.has(w)) ? true : place && PLACE[first.name] === place;
    default: return true;
  }
}
