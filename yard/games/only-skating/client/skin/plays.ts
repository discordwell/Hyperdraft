import { POOL } from '../../mechanics/line/cards.ts';
import { SLAM_LANDS, fallOf, guardOf, leavesBy, ownShape, slamOf, trickOf, type Downed, type Trick } from './tricks.ts';

export { SLAM_LANDS, leavesBy };

/** A boss stands in the angle of the blow, sinks by two knocks and lies: when each is, and how long until the page goes on, ms at Normal. */
export const BOSS_GOES = { knocks: [700, 1100], ms: 1500 } as const;

/** One that is a thing goes over: how long all of it takes, ms at Normal, and from when it goes and when it lies, as shares of that. */
export const TURNS_OVER = { from: .4, lies: .686, ms: 1400 } as const;

/** Anybody else who goes down into a wreck of his own drawn (theatre.tsx `sinking`), from when the blow lets go of him, ms: on his knees, and down on his hands. */
export const WRECKED = { knocks: [230, 460] } as const;

/** Her push as she rides on: the street goes by under it (street.ts). */
export const RIDES_ON = 'ride_on';

/** What is left of the golden hand's moment, run off (theatre.tsx). */
export const FIVE_OVER = 'five_over';

/** A landing's line is done again trick by trick: a card's trick, quick and on the spot, by this name (`Beat.pose`). */
const LINE = 'line/';
export const inLine = (slug: string): string => LINE + slug;

/** The blow of a landing by its name: a 720 or a stomp, and how much of a landing it is in tenths. */
const SLAM = 'slam/', SLAM_720 = 'slam-720/';
export const slam = (seven20: boolean, force: number): string => (seven20 ? SLAM_720 : SLAM) + Math.round(force*10);

/** Her board held up against them for so long, ms at Normal. */
const GUARD = 'guards/';
export const guards = (ms: number): string => GUARD + ms;

/** She rides once round all of them, in so many ms at Normal, and which round of her turn it is (No Brakes). */
const ROUND = 'round/';
export const goesRound = (ms: number, n: number): string => `${ROUND}${ms}/${n}`;
export const whichRound = (name: string): number => Number(name.split('/')[2]);
export const isRound = (name: string): boolean => name.startsWith(ROUND);

/** She is off her board for good, by what the blow that ends her does to her. */
const FALL = 'falls/';
export const fallsBy = (downs: Downed): string => FALL + downs;
export const isFall = (name: string): boolean => name.startsWith(FALL);

/** The trick each card is played with, by the card's art slug, from the symbols it is dealt with; and a landing's own. */
const TRICKS = new Map<string, Trick>();
export function trickFor(slug: string): Trick {
  const known = TRICKS.get(slug);
  if (known) return known;
  const made = slug.startsWith(LINE) ? { ...trickFor(slug.slice(LINE.length)), inLine: true }
    : slug.startsWith(GUARD) ? guardOf(Number(slug.slice(GUARD.length)))
    : isRound(slug) ? { ...trickFor('lap_of_honour'), ms: Number(slug.split('/')[1]) }
    : isFall(slug) ? fallOf(slug.slice(FALL.length) as Downed)
    : slug.startsWith(SLAM) ? slamOf(Number(slug.slice(SLAM.length))/10, false)
    : slug.startsWith(SLAM_720) ? slamOf(Number(slug.slice(SLAM_720.length))/10, true) : null;
  if (made) { TRICKS.set(slug, made); return made; }
  const print = (POOL as Readonly<Record<string, (typeof POOL)[keyof typeof POOL] | undefined>>)[slug]?.symbols?.[0];
  const trick = trickOf(slug, print ? { spin: 0, flip: 0, hands: 0, grind: 0, ...print } : null);
  TRICKS.set(slug, trick);
  return trick;
}

/** Whether she has a trick by this name: every card of the pool has, and so has each moment with a shape of its own. */
export const plays = (name: string): boolean => name in POOL || ownShape(name) || name.startsWith(GUARD) || isRound(name) || isFall(name) || name.startsWith(SLAM) || name.startsWith(SLAM_720) || (name.startsWith(LINE) && plays(name.slice(LINE.length)));
