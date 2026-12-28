/** Magic's five colours: their signs, a cost, and the colour of a card's frame. */
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import type { Card, Colour } from './shape';

const SIGNS: Record<string, string> = {
  W: 'M12 7.4a4.6 4.6 0 1 1 0 9.2 4.6 4.6 0 0 1 0-9.2ZM12 1.6l1.9 4.2h-3.8L12 1.6Zm0 20.8-1.9-4.2h3.8L12 22.4ZM1.6 12l4.2-1.9v3.8L1.6 12Zm20.8 0-4.2 1.9v-3.8l4.2 1.9ZM4.6 4.6l4.4 1.7-2.7 2.7-1.7-4.4Zm14.8 14.8L15 17.7l2.7-2.7 1.7 4.4ZM4.6 19.4l1.7-4.4L9 17.7l-4.4 1.7ZM19.4 4.6 17.7 9 15 6.3l4.4-1.7Z',
  U: 'M13 1.8c.6 4.4 6.2 7.6 6.2 13a7.2 7.2 0 0 1-14.4 0c0-4.4 5.6-7.6 8.2-13Zm-4.7 13c-.2 2.2 1.2 4 3.3 4.4-1.4-1-2-2.7-1.7-4.8.1-.8-1.4-.6-1.6.4Z',
  B: 'M12 2.4c-5 0-8.4 3.5-8.4 8 0 2.7 1.2 4.5 3 5.7l.3 3.7c0 .7.6 1.2 1.3 1.2h1v-2.2h1.6V21h2.4v-2.2h1.6V21h1c.7 0 1.3-.5 1.3-1.2l.3-3.7c1.8-1.2 3-3 3-5.7 0-4.5-3.4-8-8.4-8ZM8.3 13.6a2.3 2.3 0 1 1 0-4.6 2.3 2.3 0 0 1 0 4.6Zm7.4 0a2.3 2.3 0 1 1 0-4.6 2.3 2.3 0 0 1 0 4.6ZM12 13.3l1.2 2.5h-2.4l1.2-2.5Z',
  R: 'M13.4 1.6c.5 3.3-1.6 4.7-2.8 6.7-.7-1-.8-2-.7-3.2C6.6 7.4 4.3 10.8 4.3 14.6a7.7 7.7 0 0 0 15.4 0c0-2.6-1-4.6-2.4-6.5-.1 1.7-.7 2.9-1.7 3.7.5-3.8-.1-7.8-2.2-10.2Zm-1.3 18.2a3.5 3.5 0 0 1-3.5-3.5c0-2.3 1.7-3.4 2.9-5.3.6 1.3.4 2.3 1 3.3.6-.3.9-.8 1.1-1.5 1.1 1 2 2 2 3.5a3.5 3.5 0 0 1-3.5 3.5Z',
  G: 'M12 1.8c-2.7 0-4.6 1.7-4.9 4C4.8 6 3 7.9 3 10.3c0 2.7 2.1 4.7 4.7 4.7.9 0 1.7-.2 2.4-.6l.5 1v4.2l-3 2.2h8.8l-3-2.2v-4.2l.5-1c.7.4 1.5.6 2.4.6 2.6 0 4.7-2 4.7-4.7 0-2.4-1.8-4.3-4.1-4.5-.3-2.3-2.2-4-4.9-4Z',
  X: 'M3.6 3.4h5L12 8.700l3.400-5.300h5L14.700 12l5.700 8.600h-5L12 15.300l-3.400 5.300h-5L9.300 12Z',
  C: 'M12 1.8 21 12l-9 10.2L3 12 12 1.800Zm0 4.700L7.200 12l4.800 5.500 4.800-5.500L12 6.500Z',
};

/** What a word of a cost is, for a reader. */
const SAID: Record<string, string> = { W: 'white', U: 'blue', B: 'black', R: 'red', G: 'green', C: 'colourless', T: 'tap' };

export const Sign = ({ of }: { of: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden><path d={SIGNS[of]} fillRule="evenodd" fill="currentColor" /></svg>
);

export function Pip({ of }: { of: string }) {
  const both = of.includes('/') ? of.split('/') : null;
  return (
    <i className="mx-pip" data-of={both ? undefined : of in SIGNS ? of : 'n'} style={both ? { '--a': `var(--pip-${both[0]})`, '--b': `var(--pip-${both[1]})` } as CSSProperties : undefined}
      data-two={both ? '' : undefined}>
      {both ? <><Sign of={both[0]} /><Sign of={both[1]} /></> : of in SIGNS ? <Sign of={of} /> : of === 'T' ? '↷' : of}
    </i>
  );
}

export const symbols = (cost: string | undefined): string[] => [...(cost ?? '').matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);

/** A cost as its signs. */
export function Cost({ of, className = '' }: { of?: string; className?: string }) {
  const all = symbols(of);
  return all.length ? (
    <span className={`mx-cost ${className}`} style={{ '--n': all.length } as CSSProperties} role="img" aria-label={all.map((s) => s.split('/').map((p) => SAID[p] ?? p).join(' or ')).join(', ')}>
      {all.map((s, i) => <Pip key={i} of={s} />)}
    </span>
  ) : null;
}

/** A sign and what follows it without a space, on one line: the bracket after "kicker {4}" does not begin the next one (a player, 2026-12-28). */
export function holding(sign: ReactNode, after: string, always = false): ReactNode {
  const [word] = /^\S*/.exec(after)!;
  return word || always ? <><span className="t-whole">{sign}{word || '\u2060'}</span>{after.slice(word.length)}</> : <>{sign}{after}</>;
}

/** Rules text with its symbols drawn. */
export function withSigns(text: string) {
  return text.split(/\{([^}]+)\}/).map((part, i, all) => (i % 2 ? null : <Fragment key={i}>{i ? holding(<Pip of={all[i - 1]} />, part) : part}</Fragment>)); // words, sign, words
}

/** What colour a card's frame is: its own, "M" for more than one, "C" for none. */
export function frameOf(card: Card | undefined): Colour | 'M' | 'C' | 'L' {
  const own = card?.colors ?? [];
  if (card?.types?.includes('Land')) return 'L';
  return own.length > 1 ? 'M' : own[0] ?? 'C';
}

const LANDS: Record<string, Colour> = { Plains: 'W', Island: 'U', Swamp: 'B', Mountain: 'R', Forest: 'G' };
export const NAMES: Record<Colour, string> = { W: 'Plains', U: 'Island', B: 'Swamp', R: 'Mountain', G: 'Forest' };
export const landColour = (name: string | undefined): Colour | null => LANDS[name ?? ''] ?? null;

/** The colour of the ground a deck stands on: one, or one going over into the other. */
export function ground(colours: readonly string[]): CSSProperties {
  const [a = 'C', b = a] = colours;
  return { '--ga': `var(--land-${a})`, '--gb': `var(--land-${b})` } as CSSProperties;
}
