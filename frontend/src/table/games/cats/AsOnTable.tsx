/** The signs of the table that are not painted by `paint/marks.ts`, as they stand there: `withSigns` puts both kinds into the sentences that tell of them (the wiki's "{ticket:+4}"). */
import { Fragment, type CSSProperties, type ReactNode } from 'react';
import type { Span } from './bets';
import { Drawing, Head, Num } from './Drawn';
import { Mark, SIGN } from './Marks';
import { markOf } from './paint/marks';
import { Deeds, Mouths, Patch, Tag, Ticket } from './Signs';

const HIGH = 26; // px, about what they are on a phone
const FACE = 56; // a cat one has to know by its face, as on the plate over the hedge
const mid: CSSProperties = { left: '50%', top: '50%' };
const patch = (of: 'sleek' | 'fluffy' | 'scrappy' | 'sneaky') => () => <Patch of={of} size={HIGH} style={{ rotate: 'none' }} />;
const spanOf = (n: string): Span => { const by = Number(n.replace('~', '')); return n.startsWith('~') ? [0, by, by + 3] : [by, by, by]; };

/** By name: with what stands after the colon. None is called like a word of the rules, which the wiki marks before it draws. */
export const ON_TABLE: Record<string, (n: string) => ReactNode> = {
  tag: (n) => <span style={{ position: 'relative', display: 'block', width: HIGH, height: HIGH }}><Tag r={HIGH * 0.44} style={mid}>{n}</Tag></span>,
  swift: patch('sleek'), heavy: patch('fluffy'), alley: patch('scrappy'), masked: patch('sneaky'),
  points: (n) => <span className="cats-plate"><Num size="calc(var(--h) * .66)">{n}</Num></span>,
  helps: (n) => <span className="cats-brass"><Num size="calc(var(--h) * .6)">{n}</Num></span>,
  deeds: (n) => <span className="cats-more"><Deeds n={Number(n)} /></span>,
  mouths: () => <Mouths eat={3} then={null} holds={4} />,
  ring: () => <i className="cats-place cats-ring" data-over="" />,
  ticket: (n) => <Ticket by={spanOf(n)} who="you">{n}</Ticket>,
  beats: (n) => <b className="cats-beats"><Mark of="rosette" size={HIGH - 4} /><Num size={HIGH * 0.6}>{n}</Num></b>,
  face: (of) => { const [key, n] = of.split(' '); return <span className="cats-rival" data-beats="open" style={{ '--r': `${FACE}px` } as CSSProperties}><Head k={key} u={FACE / 72} style={{ left: '50%', top: '54%' }} /><Tag r={FACE * 0.19} style={{ left: '80%', top: '80%' }}>{n}</Tag></span>; },
  basket: (n) => <span className="cats-basket" style={{ position: 'relative', display: 'block', width: 44, height: 32 }}><Drawing name="basket" u={0.25} style={{ left: '50%', top: '92%' }} /><span className="cats-basket-count">{n}</span></span>,
  clock: () => <span style={{ position: 'relative', display: 'block', width: HIGH, height: 30 }}><Drawing name="clock" n={3} u={0.25} style={{ left: '50%', top: '56%' }} /></span>,
};

const signOf = (of: string) => {
  const { name } = markOf(of), draws = ON_TABLE[name];
  return draws ? <span className="cats-as" data-sign={name} style={{ '--h': `${HIGH}px`, '--k': 0.68 } as CSSProperties}>{draws(of.slice(name.length + 1))}</span> : <Mark of={of} size={HIGH} />;
};

/** A sentence with its signs in it (`GameModule.signs`). A sign and the word after it stay on one line. */
export function withSigns(text: string): ReactNode {
  if (!SIGN.test(text)) return text;
  const parts = text.split(SIGN); // words, sign, words, sign, words
  return parts.map((part, i) => {
    if (i % 2) return null;
    const of = parts[i - 1], [, word = '', rest = ''] = /^(\S*)([\s\S]*)$/.exec(part) ?? [];
    return of ? <Fragment key={i}><span className="cats-inline">{signOf(of)}{word}</span>{rest}</Fragment> : <Fragment key={i}>{part}</Fragment>;
  });
}
