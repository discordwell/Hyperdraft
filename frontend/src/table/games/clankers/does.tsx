/**
 * What a part does, as a sign and its number: one sign for one thing, whichever part does it. It stands with the part's
 * power and body wherever those stand; the sentence is told where one points at the part, behind the same sign.
 * (The owner, 2026-12-23: on the page an icon and its number, no sentence beside it; pointing at it explains it.)
 */
import { Fragment, type ReactNode } from 'react';
import { toReader } from '../../kit/sides';
import DOES from './does.json';
import SAID from './said.json';
import { Crate, Digits, Hours, Lock, Papers, Sign, SMALL_HEX, SMALL_SAW, wideOf } from './signs';
import type { Card } from './types';

/** A small saw blade: to attack. */
const BLADE = `M${Array.from({ length: 16 }, (_, i) => [i % 2 ? 8.2 : 12, (i / 16) * Math.PI * 2 + (i % 2 ? 0 : 0.16)]).map(([r, a]) => `${(12 + Math.cos(a) * r).toFixed(1)} ${(12 + Math.sin(a) * r).toFixed(1)}`).join('L')}ZM12 9.2A2.8 2.8 0 1 0 12 14.8 2.8 2.8 0 1 0 12 9.2Z`;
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
  wakes: <path fill="currentColor" d="M15 0 3 13.8H10.2L7.6 24 21 9.4H13.6Z" />,
  /** What comes off the other one is yours. */
  takes: <><path {...line} strokeWidth="5.6" d="M4.8 7V12.6A7.2 7.2 0 0 0 19.2 12.6V7" /><path {...line} stroke="#fff3d8" strokeWidth="5.6" d="M4.8 1V5M19.2 1V5" /></>,
  /** You draw a card. */
  card: <><path {...line} strokeWidth="2.8" d="M4 1.6H20V22.4H4Z" /><path {...line} strokeWidth="3" d="M12 7V17M7 12H17" /></>,
  /** One of its own robot's parts comes off. */
  sheds: <><path fill="currentColor" d="M7.4 0H16.6L21 6.6 16.6 13.2H7.4L3 6.6Z" /><path {...line} strokeWidth="3.6" d="M5 15.6 12 22 19 15.6" /></>,
  /** It rides: it climbs onto a robot, and off again. */
  rotor: <path fill="currentColor" fillRule="evenodd" d="M2 5H22V20H2ZM6 9V14.6H10V9ZM14 9V14.6H18V9Z" />,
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
  /** What held it lies under another part: it holds no more. Grey alone was read as "exhausted" (a new player, 2026-12-28). */
  unlock: <><path {...line} d="M6.6 11V6.4A5.2 5.2 0 0 0-3.8 6.4V9.4" /><path fill="currentColor" fillRule="evenodd" d="M2.6 10.4H21.4V23.4H2.6ZM10.4 14V19.6H13.6V14Z" /></>,
  /** A hit, and how large it is or by how much it is less. */
  hit: <path fill="currentColor" d="M12 0 14.6 6 20.5 3.5 18 9.4 24 12 18 14.6 20.5 20.5 14.6 18 12 24 9.4 18 3.5 20.5 6 14.6 0 12 6 9.4 3.5 3.5 9.4 6Z" />,
  /** Their programs do nothing to it. */
  sealed: <><path {...line} d="M2.4 5 9 11.4 2.4 17.8M11 20.4H22" /><path {...line} stroke="#ff9a7a" d="M21.6 1.6 5 23" /></>,
  /** Mounts, as the small nuts between a robot's numbers count them. */
  mount: <path {...line} strokeWidth="3.6" d="M6.9 3.2H17.1L22 12 17.1 20.8H6.9L2 12Z" />,
  /** Its robot is whole again. */
  repairs: <><path {...line} strokeWidth="5.4" d="M2.6 21.4 13 11" /><path {...line} strokeWidth="4.4" d="M16.6 2.6A5.6 5.6 0 1 0 21.4 7.4" /></>,
  /** Compute next turn: the dial that shows what things cost. */
  gauge: <><circle cx="12" cy="12" r="11.4" fill="url(#clk-brass)" /><circle cx="12" cy="12" r="8" fill="#f8f0dc" /><path stroke="#20292c" strokeWidth="2.6" d="M12 12 16.6 7M12 5V7.4M5 12H7.4M16.6 12H19" /></>,

  // What only a chassis does.
  /** More power for as long as something holds: one arrow, where what is for good has two. */
  surge: <path {...line} strokeWidth="5" d="M2.4 17 12 7.4 21.6 17" />,
  /** Power out of its own body: the arrow in the nut. */
  weighs: <><path fill="currentColor" d="M6.4 1.4H17.6L23.6 12 17.6 22.6H6.4L.4 12Z" /><path fill="none" stroke="#2a3338" strokeWidth="4" d="M6 14.6 12 8.4 18 14.6" /></>,
  /** Power out of every other robot of its side. */
  crowd: <><path {...line} strokeWidth="4" d="M4 10 12 2.2 20 10" /><path fill="currentColor" d="M2.6 12.6H9V17H10.8V24H.8V17H2.6ZM15 12.6H21.4V17H23.2V24H13.2V17H15Z" /></>,
  /** The other robots of its side have that. */
  others: <path fill="currentColor" d="M2.4 3H9.2V10H11.2V21.6H.4V10H2.4ZM14.8 3H21.6V10H23.6V21.6H12.8V10H14.8Z" />,
  /** So many robots more. */
  builds: <path fill="currentColor" fillRule="evenodd" d="M6.4 1H17.6V10.4H21.4V23H2.6V10.4H6.4ZM8.8 4V7.4H11V4ZM13 4V7.4H15.2V4Z" />,
  /** It may stand in the way even when it is exhausted: an eye that never shuts. A shield is who stands in the way now (critic-12b, 2026-12-24). */
  guards: <><path {...line} strokeWidth="3" d="M.6 12C6 3.6 18 3.6 23.4 12 18 20.4 6 20.4 .6 12Z" /><circle cx="12" cy="12" r="4" fill="currentColor" /></>,
  /** It cannot attack: the blade, crossed out. */
  rooted: <><path fill="currentColor" fillRule="evenodd" d={BLADE} /><path stroke="#2a3338" strokeWidth="7" d="M23 1 2 23" /><path stroke="#ff9a7a" strokeWidth="3.4" d="M22.4 1.6 2.6 22.4" /></>,
  /** It attacks in the turn in which it is built. */
  dash: <><g transform="translate(6.4 2.6) scale(.76)"><path fill="currentColor" fillRule="evenodd" d={BLADE} /></g><path {...line} strokeWidth="2.8" d="M0 6H7M0 12H5M0 18H7" /></>,
  /** It hits from where it stands. */
  shoots: <><circle {...line} strokeWidth="3" cx="12" cy="12" r="7.4" /><path {...line} strokeWidth="3" d="M12 0V7M12 17V24M0 12H7M17 12H24" /></>,
  /** Who carries parts cannot stand in its way. */
  slips: <><path fill="currentColor" d="M6 11.4H18C18.6 17.6 16.4 21.6 12 24 7.6 21.6 5.4 17.6 6 11.4Z" /><path {...line} strokeWidth="3" d="M1.4 13C2 1.4 19.4-.8 21.6 8.4M16 7.4 21.8 9.8 24 3.6" /></>,
  /** What comes off it goes into the hand. */
  returns: <><path {...line} strokeWidth="3.2" d="M2 11.4V22.4H22V11.4" /><path {...line} strokeWidth="3.4" d="M12 0V15.6M5.8 9.8 12 16 18.2 9.8" /></>,
  /** Parts out of the yard, for so much. */
  heap: <path fill="currentColor" d="M7.4 1.4H16.6V10.6H7.4ZM1.4 12.6H10.8V22H1.4ZM13.2 12.6H22.6V22H13.2Z" />,
  /** Something costs so much more, or less. */
  price: <path fill="currentColor" fillRule="evenodd" d="M.6 .6H11.4L23.6 12.8 12.8 23.6 .6 11.4ZM6.4 3.8A2.6 2.6 0 1 0 6.4 9 2.6 2.6 0 1 0 6.4 3.8Z" />,
  /** So many attacks it lasts, and then it is empty. */
  water: <><path fill="currentColor" d="M12 0C16.6 6.4 20.4 10.6 20.4 15.6A8.4 8.4 0 0 1 3.6 15.6C3.6 10.6 7.4 6.4 12 0Z" /><path fill="none" stroke="#2a3338" strokeWidth="2.8" strokeLinecap="round" d="M8 15.6A4.2 4.2 0 0 0 12 19.6" /></>,
  /** A program runs once more. */
  again: <><path {...line} strokeWidth="3.2" d="M20.6 7.4A9.6 9.6 0 1 0 21.8 13.4M21.8 1.4V8.2H15" /><path fill="currentColor" d="M9.2 7.4 16.6 12.2 9.2 17Z" /></>,

  // And what a number of a workshop that lies ahead hangs on (`Foreseen.if`).
  /** Nobody stands in the way: the shield of who blocks, crossed out. */
  open: <><path fill="currentColor" d="M2 1.6H22C23 13 18.6 20 12 24 5.4 20 1 13 2 1.6Z" /><path stroke="#2a3338" strokeWidth="7.4" d="M23 1 2 23" /><path stroke="#ff9a7a" strokeWidth="3.4" d="M22.4 1.6 2.6 22.4" /></>,
  /** They all hit back: it comes round, and lands. */
  back: <><path {...line} strokeWidth="3.4" d="M2 4H15.4A6.6 6.6 0 0 1 15.4 17.2H13" /><path fill="currentColor" d="M7 10.4 8.5 13.8 12 12.4 10.6 15.8 14 17.3 10.6 18.8 12 22.2 8.5 20.8 7 24 5.5 20.8 2 22.2 3.4 18.8 0 17.3 3.4 15.8 2 12.4 5.5 13.8Z" /></>,
  /** At the end of the turn: the sand has run down. */
  end: <path fill="currentColor" fillRule="evenodd" d="M3 0H21V3.4H19.4C19.4 8 16.6 10.2 14 12 16.6 13.8 19.4 16 19.4 20.6H21V24H3V20.6H4.6C4.6 16 7.4 13.8 10 12 7.4 10.2 4.6 8 4.6 3.4H3ZM8 3.4C8.2 6 10 7.8 12 9.2 14 7.8 15.8 6 16 3.4Z" />,
} as const;
export type Doing = keyof typeof PATHS;
/** On a small brass disc at the corner of a plate, when it does that: what is always so has none. Affection-Bot and Hum-Swarm Alpha wore one sign side by
 * side, "two robots +1", and only one of them gives it always (a critic, 2026-12-24). A number there is compute to pay. In a box of 24, filled. */
const WHEN = {
  /** A part is welded on. */
  part: <path d="M6 1.4H18L24 12 18 22.6H6L0 12ZM10 6V10H6V14H10V18H14V14H18V10H14V6Z" />,
  /** One comes off. */
  off: <path d="M6 1.4H18L24 12 18 22.6H6L0 12ZM5.6 9.8V14.2H18.4V9.8Z" />,
  /** You run a program: a photograph, as they hang on the wall. */
  program: <path d="M2 0H22V24H2ZM5.4 3.6V16.4H18.6V3.6Z" />,
  /** Its robot attacks. */
  attacks: <path d={BLADE} transform="translate(-2.4 -2.4) scale(1.2)" />,
  /** It trades hits. */
  hit: PATHS.hit,
  /** One of two robots breaks. */
  breaks: <path d="M9.6 1.4H5.4L0 12 5.4 22.6H8.4L12.6 15.4 8.2 11.4ZM13.6 1.4H18.6L24 12 18.6 22.6H12.2L16.6 14.6 12 10.4Z" />,
  /** It gets through to the workshop. */
  shop: PATHS.shop,
  /** You build a robot. */
  builds: PATHS.builds,
  /** There is another robot of yours. */
  others: PATHS.others,
  /** There are parts in the yard. */
  heap: PATHS.heap,
  /** Your turn begins: the sand is still up. */
  start: <g transform="matrix(1 0 0 -1 0 24)">{PATHS.end}</g>,
  /** Your turn ends. */
  end: PATHS.end,
} as const;
type When = keyof typeof WHEN;
/** Numbers of power are red here, as the blade is. */
const RED: ReadonlySet<Doing> = new Set(['grows', 'surge', 'crowd', 'others', 'blocks']);

const table: Readonly<Record<string, string>> = { ...DOES.cores, ...DOES.parts, ...DOES.chassis, ...DOES.built, ...DOES.machines, ...DOES.programs };
interface Told { sign: Doing; n?: string; when?: string }
/** "part:others +1": when a part is welded on it, the others have one more. */
const read = (told: string): Told | null => {
  const [, when, sign, n] = /^(?:(\w+):)?(\w+)(?: (.+))?$/.exec(told) ?? [];
  return sign in PATHS ? { sign: sign as Doing, n, when } : null;
};
/** `number_now`: of a program, how large what it does is by now. */
export function doingOf({ name, water, number_now }: { name: string; water?: number; number_now?: number }): Told | null {
  const told = name in table ? read(table[name]) : null, n = water ?? number_now;
  return told && (n === undefined ? told : { ...told, n: String(n) });
}
const spelled = ({ sign, n, when }: Told): string => `[${when ? `${when}:` : ''}${sign}${n ? ` ${n}` : ''}]`;

const GLYPH = 2.3, HIGH = 1.28, plateWide = (n?: string) => GLYPH + (n ? wideOf(n) * (HIGH / 10) + 0.24 : 0);
/** What a workshop comes to; of one that is lost, by how much. */
const leftOf = (n: unknown): string => (typeof n !== 'number' || n > 0 ? `is down to ${n}` : n < 0 ? `comes down, to ${-n} below 0` : 'comes down');
/** What the number beside a workshop hangs on, as its sign, and in words for who points at it. */
export type Ahead = 'open' | 'back' | 'end' | 'dash';
/** Before it comes to that they can still build, weld and run programs: a number that is the most there will be left. */
export const atMost = (on: Ahead | undefined, n: unknown): boolean => (on === 'back' || on === 'end') && typeof n === 'number' && n > 0;
/** `by`: the card of theirs because of which there is no number. */
export const aheadOf = (sign: Ahead, n: unknown, by?: string | null): string => `[${sign}] ${SAID.ahead[sign].replace('{card}', by ?? 'workshop').replace('{left}', leftOf(n) + (atMost(sign, n) ? ' or less' : ''))}`;
/** The number in a ring while an attack stands, in words: of the workshop, or of one that fights. */
export const standsOf = (what: 'workshop' | 'robot', left?: unknown, hits?: unknown): string => SAID.ahead.stands.replace('{what}', [`this ${what}`, [
  hits !== undefined && `hits for ${hits}`, left !== undefined && (what === 'robot' && left === 0 ? 'breaks' : leftOf(left)),
].filter(Boolean).join(' and ')].join(' '));
export const Hangs = ({ on, n, by }: { on: Ahead; n: unknown; by?: string | null }): ReactNode => <span className="clk-if" role="img" aria-label={aheadOf(on, n, by).replace(/^\S+ /, '')}><Plate sign={on} /></span>;

/** The hall's sign while they attack: the shield of who blocks, asked. */
export const WhoBlocks = (): ReactNode => <span className="clk-guards" aria-hidden><Plate sign="blocks" n="?" /></span>;

/** On one of yours that can stand in the way while they attack. */
export const Wards = (): ReactNode => (
  <span className="clk-ward" role="img" aria-label="It can stand in the way" data-say="It can stand in the way. Drag it in front of a robot that attacks, or touch it and then that robot."><Plate sign="blocks" /></span>
);

/** How wide the sign of a part is, in radii of its numbers. */
export const doesWide = (card: Card): number => {
  const does = doingOf(card);
  return does ? plateWide(does.n) : 0;
};

/** When a plate does what it says. */
const At = ({ when, x = 0, y = 0 }: { when: string; x?: number; y?: number }) => (
  <g transform={`translate(${x} ${y})`} data-when={when}>
    <circle r=".86" fill={when in WHEN ? '#ffd35c' : '#fbf3df'} stroke="#14181a" strokeWidth=".14" />
    {when in WHEN ? <svg x="-.52" y="-.52" width="1.04" height="1.04" viewBox="0 0 24 24" fill="#20292c" fillRule="evenodd" color="#20292c" overflow="visible">{WHEN[when as When]}</svg> : <Digits n={when} high={1.04} ink="#20292c" thick={2.1} />}
  </g>
);

/** One plate of dark steel, as high as the numbers beside it. A drone's has its rotor on. */
function Plate({ sign, n, when: its, rotor, idle, ahead, asleep }: Told & { rotor?: boolean; idle?: boolean; /** It begins with its owner's next turn: dull, under a bright hourglass. Grey alone is read as exhausted (six players). */ asleep?: boolean; /** The number is what the move at hand leaves of it. */ ahead?: boolean }) {
  const when = asleep ? 'start' : its, wide = plateWide(n), high = GLYPH, mid = when ? wide - 0.94 : wide / 2;
  return (
    <svg className="clk-does" data-does={sign} data-idle={idle ? '' : undefined} data-asleep={asleep ? '' : undefined} data-ahead={ahead ? '' : undefined} viewBox={`0 0 ${wide} ${high}`} style={{ width: `${wide}em`, height: `${high}em` }} aria-hidden>
      {rotor && <path d={`M${mid} .1V-.34M${mid - 0.95} -.42H${mid + 0.95}`} stroke="#1c1f22" strokeWidth=".3" />}
      {rotor && <path d={`M${mid - 0.88} -.42H${mid + 0.88}`} stroke="#ffd35c" strokeWidth=".14" />}
      <rect x=".04" y=".04" width={wide - 0.08} height={high - 0.08} rx=".34" fill="#2a3338" stroke="#14181a" strokeWidth=".08" />
      <svg x=".34" y=".34" width="1.62" height="1.62" viewBox="0 0 24 24" color="#ffd35c" overflow="visible">{PATHS[sign]}</svg>
      {n && <g transform={`translate(${GLYPH - 0.14 + (wideOf(n) * (HIGH / 10)) / 2} ${high / 2})`}><Digits n={n} high={HIGH} ink={ahead || (RED.has(sign) && n !== '?') ? '#ff9a7a' : '#fff3d8'} /></g>}
      {when && <At when={when} x={0.3} y={-0.12} />}
    </svg>
  );
}

/** What only a robot that is ready does. */
const AWAKE: ReadonlySet<string> = new Set(['Riot Mortar', 'Vault Chassis']);
const idles = (card: Card, ready: boolean | undefined): boolean =>
  (card.name === 'Containment Lattice' ? !!card.on && !card.outermost : AWAKE.has(card.name) ? ready === false : !!card.can_do?.length && card.can_do.every((a) => a.done_this_turn));

/** Whether what a part does is still to come: it can be used, it will fire, or it holds the robot it is on (and one that has ceased to says that too). Only that stands on a robot at rest: with five
 * parts it was a heap of a dozen signs and numbers, and the figure could not be seen (the film report, 2026-12-29). */
export const stillUsed = (card: Card, ready: boolean | undefined): boolean =>
  (card.name === 'Containment Lattice' ? !!card.on : !idles(card, ready) && (AWAKE.has(card.name) || !!card.can_do?.length));

/** What a card does; nothing for whatever does nothing of its own, and for a robot that did it as it was built. `ready`: its robot is. */
export function Does({ card, ready = card.ready }: { card: Card; ready?: boolean }): ReactNode {
  const does = card.side && card.name in DOES.built ? null : doingOf(card);
  const idle = idles(card, ready);
  return does && <Plate {...does} sign={idle && does.sign === 'lock' ? 'unlock' : does.sign} rotor={!!card.drone} idle={idle} asleep={card.not_yet_this_turn} />;
}

/** What a machine does, and what is left in one that runs dry; `next`: what the move at hand leaves in it. */
export function Left({ card, next = card.water }: { card: Card; next?: number }): ReactNode {
  return card.water === undefined ? <span className="clk-water"><Does card={card} /></span> : <span className="clk-water" role="img" aria-label={`lasts ${card.water} more attacks${next === card.water ? '' : `, would be ${next}`}`}><Plate sign="water" n={String(next)} ahead={next !== card.water} /></span>;
}

/** Of a program that can be run once more: what that costs, and what it does now, in words, for who points at it on the wall. */
export function againOf(card: Card): string | undefined {
  const does = doingOf(card);
  return card.cost_again === undefined ? undefined : `[dial ${card.cost_again}] What running it again costs now${does ? `, ${spelled(does)} and what it does` : ''}.`;
}

/** A card's words, with its sign before the sentence that says what it means. What all drones do is one line under what only this one does, behind
 * the sign of a drone, and is known after the first of them: `announced`, of one that comes, leaves it out. */
export function signed({ drone, ...card }: Card): { text: string; announced?: string } {
  const does = doingOf(card), text = toReader(card) ?? ''; // on a robot of theirs "you" is who reads it
  const mark = does ? `${spelled(does)} ` : '', at = drone ? text.indexOf('Drone:') : -1;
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
  ring: (n) => <Sign kind="nut" n={n.split(' ')[0]} next={n.split(' ')[1]} />,
  slot: (state) => <Slot state={state} />,
  locked: () => <Lock />,
  most: (n) => <Sign kind="nut" n={`≤${n}`} off />,
  unsure: () => <Sign kind="nut" n="?" off />,
  papers: (n) => <Papers n={Number(n)} />,
  crate: (n) => <Crate n={Number(n)} />,
  hours: (n) => <Hours n={n} />,
  at: (when) => <svg className="clk-at" viewBox="-1 -1 2 2"><At when={when} /></svg>,
};
/** `GameModule.signs`: a mark in a text, "[cuts] " or "[grows +2] ", drawn. The word after it stays on its line. */
export const drawn = (text: string): ReactNode => {
  const [first, ...rest] = text.split(/\[((?:\w+:)?\w+(?: [^\]]+)?)\](?: |$)/);
  if (!rest.length) return text;
  return <>{first}{rest.flatMap((mark, i) => {
    if (i % 2) return [];
    const [sign, ...more] = mark.split(' '), n = more.join(' '), told = read(mark), [, word = '', after = ''] = /^(\S*)([\s\S]*)$/.exec(rest[i + 1]) ?? [];
    return [<Fragment key={i}><span className="clk-inline">{told ? <Plate {...told} rotor={sign === 'rotor'} /> : <span className="clk-mark" data-mark={sign}>{BARE[sign]?.(n)}</span>}{word}</span>{after}</Fragment>];
  })}</>;
};
/** `GameModule.uses`: the sign of a card in the wiki, as it stands on it on the table. */
export const uses = ({ name, text }: { name: string; text: string }): ReactNode => {
  const does = doingOf({ name });
  return does && <Plate {...does} rotor={text.includes('Drone:')} />;
};
