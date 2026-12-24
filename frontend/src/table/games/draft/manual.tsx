/** Every sign of the match in the middle of a sentence (`magic/told.tsx`): the chapter "The signs" of the wiki, and the signs over a card's words there. */
import type { ReactNode } from 'react';
import { Question, Skull } from '../../kit';
import { Tick } from '../../kit/icons';
import { CROSS, Out, SignOf, Snail, printed, signsWith, wordsAs, type Draw } from '../../magic';
import { Rip } from '../../magic/rip';
import { Die, Lamp, Pane } from './car';

const told = (how: string, inside: ReactNode, more = {}) => <span className={`dc-told dc-told-${how}`} {...more}>{inside}</span>;
const sign = (inside: ReactNode) => told('sign', inside);
/** The tag of damage, green where it is dealt to them. */
const tag: Draw = (n, how) => told('tag', n, { 'data-to': how });

export const SIGNS: Readonly<Record<string, Draw>> = {
  ...wordsAs(sign),
  die: (n, how) => told('die', <Die tone={how === 'foe' ? 'foe' : 'you'}>{n}</Die>),
  later: (n, how) => told('later', n, { 'data-way': how }),
  ends: () => told('later', <Skull />, { 'data-way': 'down' }),
  lamp: () => told('lamp', <Lamp lit />),
  open: () => told('pane', <Pane of="G" />),
  shut: () => told('pane', <Pane of="G" blind />),
  plate: (value = '', how) => {
    const [power, toughness] = value.split('/');
    return told('plate', <><b>{power}</b><i>/</i><b>{toughness}</b></>, { 'data-way': how });
  },
  ball: (n) => told('ball', n),
  wound: (n) => told('wound', n),
  takes: (n) => told('wound', `−${n}`),
  damage: tag,
  crack: () => told('card', <Rip />),
  gone: () => told('tick', <Out />, { 'data-of': 'gone' }),
  perhaps: () => told('card', <Question />),
  snail: () => told('snail', <Snail />),
  tick: () => told('tick', <Tick />),
  crossed: () => told('crossed', <svg viewBox="0 0 24 24" aria-hidden><path d={CROSS} fill="currentColor" /></svg>),
};

export const withSigns = signsWith(SIGNS);

/** What a card has printed on it as words, as the signs it will wear on the table. */
export function uses({ text }: { text: string }): ReactNode {
  const words = printed(text);
  return words.length > 0 && words.map((w) => <span key={w}>{sign(<SignOf word={w} />)}</span>);
}
