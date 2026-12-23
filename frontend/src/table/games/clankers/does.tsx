/**
 * What a part does, as a sign and its number: one sign for one thing, whichever part does it. It stands with the part's
 * power and body wherever those stand; the sentence is told where one points at the part, behind the same sign.
 * (The owner, 2026-12-23: on the page an icon and its number, no sentence beside it; pointing at it explains it.)
 */
import type { ReactNode } from 'react';
import DOES from './does.json';
import { Digits, wideOf } from './signs';
import type { Card } from './types';

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 3.4, strokeLinejoin: 'miter' } as const;
/** Each in a box of 24. */
const PATHS = {
  /** More power for good. */
  grows: <path {...line} strokeWidth="4" d="M3 13 12 4.6 21 13M3 22 12 13.6 21 22" />,
  /** A workshop: what the part does there. */
  shop: <path fill="currentColor" fillRule="evenodd" d="M0 12 12 1 24 12H21V23H3V12ZM9 14V23H15V14Z" />,
  /** The outermost part of the other one is cut off. */
  cuts: <><path {...line} strokeWidth="3" d="M8.4 16.2 17.6 1M15.6 16.2 6.4 1" /><circle {...line} strokeWidth="3" cx="6" cy="18.8" r="3.4" /><circle {...line} strokeWidth="3" cx="18" cy="18.8" r="3.4" /></>,
  /** Its robot has current again. */
  ready: <path fill="currentColor" d="M15 0 3 13.8H10.2L7.6 24 21 9.4H13.6Z" />,
  /** What comes off the other one is yours. */
  takes: <><path {...line} strokeWidth="5.6" d="M4.8 7V12.6A7.2 7.2 0 0 0 19.2 12.6V7" /><path {...line} stroke="#fff3d8" strokeWidth="5.6" d="M4.8 1V5M19.2 1V5" /></>,
  /** You draw a card. */
  card: <><path {...line} strokeWidth="2.8" d="M4 1.6H20V22.4H4Z" /><path {...line} strokeWidth="3" d="M12 7V17M7 12H17" /></>,
  /** One of its own robot's parts comes off. */
  sheds: <><path fill="currentColor" d="M7.4 0H16.6L21 6.6 16.6 13.2H7.4L3 6.6Z" /><path {...line} strokeWidth="3.6" d="M5 15.6 12 22 19 15.6" /></>,
  /** It rides: it climbs onto a robot, and off again. */
  drone: <path fill="currentColor" fillRule="evenodd" d="M2 5H22V20H2ZM6 9V14.6H10V9ZM14 9V14.6H18V9Z" />,
  /** It goes to another robot of yours. */
  moves: <path {...line} strokeWidth="3.2" d="M1 7H20M14.6 1 20.6 7 14.6 13M23 17H4M9.4 11 3.4 17 9.4 23" />,
  /** Through the parts, at the chassis. */
  needle: <><path {...line} d="M0 12H20M14 5.4 21 12 14 18.6" /><path {...line} strokeWidth="4" d="M8.6 0V7.4M8.6 16.6V24" /></>,
  /** What is left of the hit goes no further. */
  stops: <><path {...line} d="M0 12H13M7.4 5.4 14.4 12 7.4 18.6" /><path {...line} strokeWidth="5" d="M20.4 0V24" /></>,
  /** While its robot stands in the way. */
  blocks: <path fill="currentColor" d="M2 1.6H22C23 13 18.6 20 12 24 5.4 20 1 13 2 1.6Z" />,
  /** Neither attacks nor blocks. */
  lock: <><path {...line} d="M6.6 11V7.4A5.4 5.4 0 0 1 17.4 7.4V11" /><path fill="currentColor" fillRule="evenodd" d="M2.6 10.4H21.4V23.4H2.6ZM10.4 14V19.6H13.6V14Z" /></>,
  /** A hit, and how large it is or by how much it is less. */
  hit: <path fill="currentColor" d="M12 0 14.6 6 20.5 3.5 18 9.4 24 12 18 14.6 20.5 20.5 14.6 18 12 24 9.4 18 3.5 20.5 6 14.6 0 12 6 9.4 3.5 3.5 9.4 6Z" />,
  /** Their programs do nothing to it. */
  sealed: <><path {...line} d="M2.4 5 9 11.4 2.4 17.8M11 20.4H22" /><path {...line} stroke="#ff9a7a" d="M21.6 1.6 5 23" /></>,
  /** Mounts, as the small nuts between a robot's numbers count them. */
  mount: <path {...line} strokeWidth="3.6" d="M6.9 3.2H17.1L22 12 17.1 20.8H6.9L2 12Z" />,
  /** Its robot is whole again. */
  repairs: <><path {...line} strokeWidth="5.4" d="M2.6 21.4 13 11" /><path {...line} strokeWidth="4.4" d="M16.6 2.6A5.6 5.6 0 1 0 21.4 7.4" /></>,
  /** Compute next turn: the dial that shows what things cost. */
  compute: <><circle cx="12" cy="12" r="11.4" fill="url(#clk-brass)" /><circle cx="12" cy="12" r="8" fill="#f8f0dc" /><path stroke="#20292c" strokeWidth="2.6" d="M12 12 16.6 7M12 5V7.4M5 12H7.4M16.6 12H19" /></>,

  // And what a number of a workshop that lies ahead hangs on (`Foreseen.if`).
  /** Nobody stands in the way: the shield of who blocks, crossed out. */
  open: <><path fill="currentColor" d="M2 1.6H22C23 13 18.6 20 12 24 5.4 20 1 13 2 1.6Z" /><path stroke="#2a3338" strokeWidth="7.4" d="M23 1 2 23" /><path stroke="#ff9a7a" strokeWidth="3.4" d="M22.4 1.6 2.6 22.4" /></>,
  /** They all hit back: it comes round, and lands. */
  back: <><path {...line} strokeWidth="3.4" d="M2 4H15.4A6.6 6.6 0 0 1 15.4 17.2H13" /><path fill="currentColor" d="M7 10.4 8.5 13.8 12 12.4 10.6 15.8 14 17.3 10.6 18.8 12 22.2 8.5 20.8 7 24 5.5 20.8 2 22.2 3.4 18.8 0 17.3 3.4 15.8 2 12.4 5.5 13.8Z" /></>,
  /** At the end of the turn: the sand has run down. */
  end: <path fill="currentColor" fillRule="evenodd" d="M3 0H21V3.4H19.4C19.4 8 16.6 10.2 14 12 16.6 13.8 19.4 16 19.4 20.6H21V24H3V20.6H4.6C4.6 16 7.4 13.8 10 12 7.4 10.2 4.6 8 4.6 3.4H3ZM8 3.4C8.2 6 10 7.8 12 9.2 14 7.8 15.8 6 16 3.4Z" />,
} as const;
export type Doing = keyof typeof PATHS;
/** Numbers of power are red here, as the blade is. */
const RED: ReadonlySet<Doing> = new Set(['grows', 'blocks']);

const table = DOES as Readonly<Record<string, string>>;
export function doingOf({ name }: Pick<Card, 'name'>): { sign: Doing; n?: string } | null {
  const [sign, n] = table[name]?.split(' ') ?? [];
  return sign in PATHS ? { sign: sign as Doing, n } : null;
}

const GLYPH = 2.3, HIGH = 1.28, plateWide = (n?: string) => GLYPH + (n ? wideOf(n) * (HIGH / 10) + 0.24 : 0);
/** What the number beside a workshop hangs on, as its sign, and in words for who points at it. */
export type Ahead = 'open' | 'back' | 'end';
export const aheadOf = (sign: Ahead, n: unknown): string => `[${sign}] ${{ open: 'If nobody blocks', back: 'If every robot over there attacks next turn, and nobody blocks', end: 'At the end of this turn, with all that fires then' }[sign]}, this workshop ${n === 0 ? 'comes down' : `is down to ${n}`}.`;
export const Hangs = ({ on, n }: { on: Ahead; n: unknown }): ReactNode => <span className="clk-if" role="img" aria-label={aheadOf(on, n).replace(/^\S+ /, '')}><Plate sign={on} /></span>;

/** How wide the sign of a part is, in radii of its numbers. */
export const doesWide = (card: Card): number => {
  const does = doingOf(card);
  return does ? plateWide(does.n) : 0;
};

/** One plate of dark steel, as high as the numbers beside it. A drone's has its rotor on. */
function Plate({ sign, n, rotor, idle }: { sign: Doing; n?: string; rotor?: boolean; idle?: boolean }) {
  const wide = plateWide(n), high = GLYPH;
  return (
    <svg className="clk-does" data-does={sign} data-idle={idle ? '' : undefined} viewBox={`0 0 ${wide} ${high}`} style={{ width: `${wide}em`, height: `${high}em` }} aria-hidden>
      {rotor && <path d={`M${wide / 2} .1V-.34M${wide / 2 - 0.95} -.42H${wide / 2 + 0.95}`} stroke="#1c1f22" strokeWidth=".3" />}
      {rotor && <path d={`M${wide / 2 - 0.88} -.42H${wide / 2 + 0.88}`} stroke="#ffd35c" strokeWidth=".14" />}
      <rect x=".04" y=".04" width={wide - 0.08} height={high - 0.08} rx=".34" fill="#2a3338" stroke="#14181a" strokeWidth=".08" />
      <svg x=".34" y=".34" width="1.62" height="1.62" viewBox="0 0 24 24" color="#ffd35c" overflow="visible">{PATHS[sign]}</svg>
      {n && <g transform={`translate(${GLYPH - 0.14 + (wideOf(n) * (HIGH / 10)) / 2} ${high / 2})`}><Digits n={n} high={HIGH} ink={RED.has(sign) ? '#ff9a7a' : '#fff3d8'} /></g>}
    </svg>
  );
}

/** The sign of a part; nothing for whatever does nothing of its own. */
export function Does({ card }: { card: Card }): ReactNode {
  const does = doingOf(card);
  return does && <Plate {...does} rotor={!!card.drone} idle={!!card.on && (card.name === 'Containment Lattice' ? !card.outermost : !!card.can_do?.length && card.can_do.every((a) => a.done_this_turn))} />;
}

/** A card's words, with its sign before the sentence that says what it means. What all drones do comes first, behind the sign of a drone, and is known
 * after the first of them: `announced`, of one that comes, tells what only it does. */
export function signed({ name, text, drone }: Card): { text: string; announced?: string } {
  const mark = table[name] ? `[${table[name]}] ` : '';
  if (!drone) return { text: mark + text };
  const said = text.match(/[^.]+\.?/g)?.map((x) => x.trim()) ?? [], own = said.slice(2).join(' ');
  return own ? { text: `[drone] ${said.slice(0, 2).join(' ')} ${mark}${own}`, announced: mark + own } : { text: `[drone] ${text}`, announced: `[drone] ${said[0] ?? text}` };
}
/** `GameModule.signs`: such a mark in a text, drawn. */
export const drawn = (text: string): ReactNode => text.split(/(\[\w+(?: [-+x]?\d+)?\] )/).map((part, i) => {
  const [, sign, n] = /^\[(\w+) ?(.*)\] $/.exec(part) ?? [];
  return sign && sign in PATHS ? <Plate key={i} sign={sign as Doing} n={n || undefined} rotor={sign === 'drone'} /> : part;
});
