/**
 * What a card does, in twelve signs that say themselves, each with its number, and never more than two on a card. Five rounds of new players met 39 pictures
 * and 13 more on brass discs for when, and nobody could read them (2026-12-29): what none of the twelve says is told where one points at the card, or holds it.
 * They stand on the programs, which have no other number, and before the words of a card that is held. At rest the table has a coin, a blade and a nut.
 * (The owner, 2026-12-23: on the page an icon and its number, no sentence beside it; pointing at it explains it. That the first hand has words, and no signs, was decided by the coordinator, 29 December 2026.)
 */
import { Fragment, type ReactNode } from 'react';
import { toReader } from '../../kit/sides';
import DOES from './does.json';
import SAID from './said.json';
import { Crate, Digits, Hours, Lock, Papers, Sign, SMALL_HEX, SMALL_SAW, wideOf } from './signs';
import type { Card } from './types';

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 3.4, strokeLinejoin: 'miter' } as const;
/** Each in a box of 24. */
const PATHS = {
  /** A blow. */
  hit: <path fill="currentColor" d="M12 0 14.6 6 20.5 3.5 18 9.4 24 12 18 14.6 20.5 20.5 14.6 18 12 24 9.4 18 3.5 20.5 6 14.6 0 12 6 9.4 3.5 3.5 9.4 6Z" />,
  /** It can neither attack nor stand in the way. */
  lock: <><path {...line} d="M6.6 11V7.4A5.4 5.4 0 0 1 17.4 7.4V11" /><path fill="currentColor" fillRule="evenodd" d="M2.6 10.4H21.4V23.4H2.6ZM10.4 14V19.6H13.6V14Z" /></>,
  /** Hits are smaller, or go no further. */
  blocks: <path fill="currentColor" d="M2 1.6H22C23 13 18.6 20 12 24 5.4 20 1 13 2 1.6Z" />,
  /** Cards drawn. */
  card: <><path {...line} strokeWidth="2.8" d="M4 1.6H20V22.4H4Z" /><path {...line} strokeWidth="3" d="M12 7V17M7 12H17" /></>,
  /** It goes into a hand, or over to this one. */
  takes: <><path {...line} strokeWidth="5.6" d="M4.8 7V12.6A7.2 7.2 0 0 0 19.2 12.6V7" /><path {...line} stroke="#fff3d8" strokeWidth="5.6" d="M4.8 1V5M19.2 1V5" /></>,
  /** More power. */
  surge: <path {...line} strokeWidth="5" d="M2.4 17 12 7.4 21.6 17" />,
  /** Whole again. */
  repairs: <><path {...line} strokeWidth="5.4" d="M2.6 21.4 13 11" /><path {...line} strokeWidth="4.4" d="M16.6 2.6A5.6 5.6 0 1 0 21.4 7.4" /></>,
  /** Compute: more to spend, or less to pay. */
  gauge: <><circle cx="12" cy="12" r="11.4" fill="url(#clk-brass)" /><circle cx="12" cy="12" r="8" fill="#f8f0dc" /><path stroke="#20292c" strokeWidth="2.6" d="M12 12 16.6 7M12 5V7.4M5 12H7.4M16.6 12H19" /></>,
  /** Ready at once, or again. */
  wakes: <path fill="currentColor" d="M15 0 3 13.8H10.2L7.6 24 21 9.4H13.6Z" />,
  /** Robots more. */
  builds: <path fill="currentColor" fillRule="evenodd" d="M6.4 1H17.6V10.4H21.4V23H2.6V10.4H6.4ZM8.8 4V7.4H11V4ZM13 4V7.4H15.2V4Z" />,
  /** A part comes off. */
  cuts: <><path {...line} strokeWidth="3" d="M8.4 16.2 17.6 1M15.6 16.2 6.4 1" /><circle {...line} strokeWidth="3" cx="6" cy="18.8" r="3.4" /><circle {...line} strokeWidth="3" cx="18" cy="18.8" r="3.4" /></>,
  /** Once more. */
  again: <><path {...line} strokeWidth="3.2" d="M20.6 7.4A9.6 9.6 0 1 0 21.8 13.4M21.8 1.4V8.2H15" /><path fill="currentColor" d="M9.2 7.4 16.6 12.2 9.2 17Z" /></>,

  // And three that are no words about a card: what is left in a machine, and where one takes hold of a drone or a gun that can be moved.
  water: <><path fill="currentColor" d="M12 0C16.6 6.4 20.4 10.6 20.4 15.6A8.4 8.4 0 0 1 3.6 15.6C3.6 10.6 7.4 6.4 12 0Z" /><path fill="none" stroke="#2a3338" strokeWidth="2.8" strokeLinecap="round" d="M8 15.6A4.2 4.2 0 0 0 12 19.6" /></>,
  rotor: <path fill="currentColor" fillRule="evenodd" d="M2 5H22V20H2ZM6 9V14.6H10V9ZM14 9V14.6H18V9Z" />,
  moves: <path {...line} strokeWidth="3.2" d="M1 7H20M14.6 1 20.6 7 14.6 13M23 17H4M9.4 11 3.4 17 9.4 23" />,
} as const;
export type Doing = keyof typeof PATHS;
/** Numbers of power are red here, as the blade is. */
const RED: ReadonlySet<Doing> = new Set(['surge']);

interface Told { sign: Doing; n?: string }
const read = (told: string): Told | null => {
  const [sign, ...n] = told.split(' ');
  return sign in PATHS ? { sign: sign as Doing, n: n.join(' ') || undefined } : null;
};
/** `number_now`: of a program, how large what it does is by now. */
export function doingOf({ name, number_now }: { name: string; number_now?: number }): Told[] {
  return ((DOES as Record<string, string[]>)[name] ?? []).flatMap((told, i) => {
    const does = read(told);
    return does ? [i || number_now === undefined ? does : { ...does, n: String(number_now) }] : [];
  });
}
const spelled = (does: readonly Told[]): string => does.map(({ sign, n }) => `[${sign}${n ? ` ${n}` : ''}]`).join(' ');

const GLYPH = 2.3, HIGH = 1.28, plateWide = (n?: string) => GLYPH + (n ? wideOf(n) * (HIGH / 10) + 0.24 : 0);
/** What a workshop comes to; of one that is lost, by how much. */
const leftOf = (n: unknown): string => (typeof n !== 'number' || n > 0 ? `is down to ${n}` : n < 0 ? `comes down, to ${-n} below 0` : 'comes down');
/** What the number beside a workshop hangs on: whether anybody stands in the way, or the end of the turn. */
export type Ahead = 'open' | 'end';
/** `best`: what is left if they stand in the way as well as they can. */
export const aheadOf = (on: Ahead, n: unknown, best?: number | null): string =>
  SAID.ahead[on].replace('{left}', leftOf(n) + (on === 'end' && typeof n === 'number' && n > 0 ? ' or less' : '')) + (on === 'open' && typeof best === 'number' && typeof n === 'number' && best > n ? ` ${SAID.ahead.best.replace('{left}', String(best))}` : '');
/** The number in a ring while an attack stands, in words: of the workshop, or of one that fights. */
export const standsOf = (what: 'workshop' | 'robot', left?: unknown, hits?: unknown): string => SAID.ahead.stands.replace('{what}', [`this ${what}`, [
  hits !== undefined && `hits for ${hits}`, left !== undefined && (what === 'robot' && left === 0 ? 'breaks' : leftOf(left)),
].filter(Boolean).join(' and ')].join(' '));

/** One plate of dark steel, as high as the numbers beside it. A drone's has its rotor on. */
function Plate({ sign, n, rotor, ahead, asleep }: Told & { rotor?: boolean; /** Not before its owner's next turn. */ asleep?: boolean; /** The number is what the move at hand leaves of it. */ ahead?: boolean }) {
  const wide = plateWide(n), high = GLYPH, mid = wide / 2;
  return (
    <svg className="clk-does" data-does={sign} data-asleep={asleep ? '' : undefined} data-ahead={ahead ? '' : undefined} viewBox={`0 0 ${wide} ${high}`} style={{ width: `${wide}em`, height: `${high}em` }} aria-hidden>
      {rotor && <path d={`M${mid} .1V-.34M${mid - 0.95} -.42H${mid + 0.95}`} stroke="#1c1f22" strokeWidth=".3" />}
      {rotor && <path d={`M${mid - 0.88} -.42H${mid + 0.88}`} stroke="#ffd35c" strokeWidth=".14" />}
      <rect x=".04" y=".04" width={wide - 0.08} height={high - 0.08} rx=".34" fill="#2a3338" stroke="#14181a" strokeWidth=".08" />
      <svg x=".34" y=".34" width="1.62" height="1.62" viewBox="0 0 24 24" color="#ffd35c" overflow="visible">{PATHS[sign]}</svg>
      {n && <g transform={`translate(${GLYPH - 0.14 + (wideOf(n) * (HIGH / 10)) / 2} ${high / 2})`}><Digits n={n} high={HIGH} ink={ahead || (RED.has(sign) && n !== '?') ? '#ff9a7a' : '#fff3d8'} /></g>}
    </svg>
  );
}

/** What a card does, side by side; nothing where none of the twelve says it. */
export function Does({ card }: { card: Pick<Card, 'name'> & { number_now?: number } }): ReactNode {
  const does = doingOf(card);
  return does.length ? <span className="clk-few">{does.map((one) => <Plate key={one.sign} {...one} />)}</span> : null;
}

/** Where one takes hold of a part of a robot: a drone that can climb off, a gun that can be moved. */
export const Grip = ({ card, asleep }: { card: Card; asleep?: boolean }): ReactNode => <Plate sign={card.drone ? 'rotor' : 'moves'} rotor={!!card.drone} asleep={asleep} />;

/** What is left in a machine that runs dry; `next`: what the move at hand leaves in it. */
export function Left({ card, next = card.water }: { card: Card; next?: number }): ReactNode {
  return card.water === undefined ? null : <span className="clk-water" role="img" aria-label={`lasts ${card.water} more attacks${next === card.water ? '' : `, would be ${next}`}`}><Plate sign="water" n={String(next)} ahead={next !== card.water} /></span>;
}

/** Of a program that can be run once more: what that costs, and what it does now, in words, for who points at it on the wall. */
export function againOf(card: Card): string | undefined {
  const does = doingOf(card);
  return card.cost_again === undefined ? undefined : `[dial ${card.cost_again}] What running it again costs now${does.length ? `, ${spelled(does)} and what it does` : ''}.`;
}

/** A card's words, with its signs before the sentence that says what they mean. What all drones do is one line under what only this one does, behind
 * the sign of a drone, and is known after the first of them: `announced`, of one that comes, leaves it out. */
export function signed({ drone, ...card }: Card): { text: string; announced?: string } {
  const does = doingOf(card), text = toReader(card) ?? ''; // on a robot of theirs "you" is who reads it
  const mark = does.length ? `${spelled(does)} ` : '', at = drone ? text.indexOf('Drone:') : -1;
  if (at < 0) return { text: mark + text };
  const own = text.slice(0, at).trim() && mark + text.slice(0, at).trim(), all = `[rotor] ${text.slice(at)}`;
  return own ? { text: `${own}\n${all}`, announced: own } : { text: all };
}
const Slot = ({ state }: { state: string }) => (
  <svg className="clk-pips" viewBox="-1.4 -1.4 2.8 2.8">
    <g data-state={state === 'free' || state === 'lost' ? state : 'on'} data-arm={state === 'armour' ? undefined : ''}><path d={state === 'free' || state === 'armour' ? SMALL_HEX : SMALL_SAW} />{state === 'lost' && <path className="clk-slash" d="M-1 .8 1-.8" />}</g>
  </svg>
);
/** The signs that stand on no plate, as a text names them. */
const BARE: Readonly<Record<string, (n: string) => ReactNode>> = {
  blade: (n) => <Sign kind="blade" n={n} />,
  tired: (n) => <Sign kind="blade" n={n} off />,
  nut: (n) => <Sign kind="nut" n={n} />,
  dial: (n) => <Sign kind="dial" n={n} />,
  slot: (state) => <Slot state={state} />,
  locked: () => <Lock />,
  papers: (n) => <Papers n={Number(n)} />,
  crate: (n) => <Crate n={Number(n)} />,
  hours: (n) => <Hours n={n} />,
};
/** `GameModule.signs`: a mark in a text, "[cuts] " or "[surge +2] ", drawn. The word after it stays on its line. */
export const drawn = (text: string): ReactNode => {
  const [first, ...rest] = text.split(/\[(\w+(?: [^\]]+)?)\](?: |$)/);
  if (!rest.length) return text;
  return <>{first}{rest.flatMap((mark, i) => {
    if (i % 2) return [];
    const [sign, ...more] = mark.split(' '), n = more.join(' '), told = read(mark), [, word = '', after = ''] = /^(\S*)([\s\S]*)$/.exec(rest[i + 1]) ?? [];
    return [<Fragment key={i}><span className="clk-inline">{told ? <Plate {...told} rotor={sign === 'rotor'} /> : <span className="clk-mark" data-mark={sign}>{BARE[sign]?.(n)}</span>}{word}</span>{after}</Fragment>];
  })}</>;
};
/** `GameModule.uses`: the signs of a card in the wiki. */
export const uses = ({ name }: { name: string; text: string }): ReactNode => <Does card={{ name }} />;
