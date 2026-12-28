/** Every sign of the tapestry in the middle of a sentence (`magic/told.tsx`): the chapter "The signs" of the wiki, and the signs over a card's words there. */
import type { ReactNode } from 'react';
import { Skull } from '../../kit';
import { Moon, Out, Pip, SignOf, printed, signsWith, wordsAs, type Draw } from '../../magic';
import type { Who } from '../../types';
import { BEADS } from './Cord';
import type { Dye } from './cloth/dye';
import { SNAIL } from './Figure';
import { Blade, Blossom, DoesSign, Flag, Palm, Standard, type Does } from './Signs';

const told = (how: string, inside: ReactNode, more = {}) => <span className={`ty-told ty-told-${how}`} {...more}>{inside}</span>;
const sign = (inside: ReactNode) => told('sign', <i className="ty-sign">{inside}</i>);

const pair: Draw = (value = '', how) => {
  const [power, toughness] = value.split('/');
  return told('plate', <span className="ty-pt"><b data-way={how}>{power}</b><i>/</i><b data-way={how}>{toughness}</b></span>);
};
const does = (of: Does): Draw => (n) => told('bead', <span className="ty-bead"><DoesSign of={of} />{n}</span>);
const flower = (dye: Dye | null, tapped = false): Draw => () => told('land', <span className="ty-land" data-tapped={tapped ? '' : undefined}><Blossom dyes={dye ? [dye] : []} /></span>);
const bead = (step: string): Draw => () => told('step', <span className="mg-bead-in"><svg viewBox="0 0 24 24" aria-hidden><path d={BEADS.find((b) => b.step === step)!.sign} /></svg></span>, { 'data-large': '' });
const mast = (who: Who): Draw => () => told('mast', <i className="mg-flag" data-who={who} data-up="" />);
const button = (inside: ReactNode): Draw => () => told('button', inside);

export const SIGNS: Readonly<Record<string, Draw>> = {
  ...wordsAs(sign),
  flag: (n, how) => told('flag', <span className="ty-life" data-who={how ?? 'you'}><Standard mine={how !== 'foe'} short={false} /><span className="ty-num"><b>{n}</b></span></span>),
  later: (n, how) => told('later', n, { 'data-way': how }),
  speed: (n) => told('speed', <span className="ty-speed">{[1, 2, 3, 4].map((i) => <i key={i} data-on={i <= Number(n) ? '' : undefined} />)}<b>{n}</b></span>),
  open: flower('G'),
  closed: flower('G', true),
  fetches: flower(null),
  cheaper: (n) => told('price', <><i className="mx-pip"><Moon /></i><Pip of={n!} /></>),
  either: (n) => told('price', <><em>or</em><Pip of={n!} /></>),
  plate: pair,
  after: (value = '') => told('after', value),
  falls: () => told('falls', <Skull />),
  gone: () => told('falls', <Out />),
  coin: (n) => told('coin', n),
  alike: (n) => told('alike', `×${n}`),
  snail: () => told('snail', SNAIL),
  leaves: () => told('leaves', <Moon />),
  loyal: (n) => told('loyal', <span className="ty-loyalty">{n}</span>),
  seal: (n) => told('seal', <span className="ty-marks">{n}</span>),
  blade: (n) => told('blade', <><Blade />{n}</>),
  tick: () => told('tick', '✓'),
  doesBurn: does('burn'),
  doesKill: does('kill'),
  doesCounter: does('counter'),
  doesBack: does('back'),
  doesGrow: does('grow'),
  doesAim: does('aim'),
  dawn: bead('upkeep'),
  first: bead('main1'),
  swords: bead('attackers'),
  second: bead('main2'),
  dusk: bead('end'),
  mine: mast('you'),
  theirs: mast('foe'),
  palm: button(<Palm />),
  staff: button(<Flag />),
};

export const withSigns = signsWith(SIGNS);

/** What a card has printed on it as words, as the signs it will wear on the table. */
export function uses({ text }: { text: string }): ReactNode {
  const words = printed(text);
  return words.length > 0 && words.map((w) => <span key={w}>{sign(<SignOf word={w} />)}</span>);
}
