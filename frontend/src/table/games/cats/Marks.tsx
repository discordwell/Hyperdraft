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
