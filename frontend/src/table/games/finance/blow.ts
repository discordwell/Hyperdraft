/** How an animal strikes, in numbers: it draws back, drives, holds against what it hits, and goes home. Everything that
 *  belongs to a blow (the light, the bits, what is lost, the sound) goes by `lands`. */
import type { Beat } from '../../types';
import { num, type FinanceBoard } from './types';

/** A loan of so much is the event of a turn, and has so long to be seen; smaller ones go by quickly, together (`goesOn` in goes.ts). */
export const LARGE_LOAN = 3, LENT_MS = 950;

export type Way = 'charge' | 'pounce' | 'dive' | 'bite' | 'roll' | 'slam' | 'peck';
/** How hard it is: 0 a bump, 1 a blow, 2 a heavy one, 3 the one that ends the match. */
export type Weight = 0 | 1 | 2 | 3;

const WAY: Record<string, Way> = {
  'charging-bull': 'charge', 'bull-calf': 'charge', 'golden-calf': 'charge', stag: 'charge', unicorn: 'charge', 'cash-cow': 'charge', bloodhound: 'charge',
  fox: 'pounce', 'lone-wolf': 'pounce', cheetah: 'pounce', hare: 'pounce', weasel: 'pounce', squirrel: 'pounce', lemming: 'pounce', grasshopper: 'pounce', hyena: 'bite',
  dove: 'dive', hawk: 'dive', 'night-owl': 'dive', 'black-swan': 'dive', vulture: 'dive', magpie: 'dive', phoenix: 'dive', 'golden-goose': 'dive',
  'loan-shark': 'bite', crocodile: 'bite', pike: 'bite', anglerfish: 'bite', 'pilot-fish': 'peck', hummingbird: 'peck', jellyfish: 'peck', 'day-trader': 'peck', groundhog: 'bite',
  hedgehog: 'roll', cockroach: 'roll', 'baby-roach': 'roll',
  elephant: 'slam', grizzly: 'slam', 'bear-cub': 'slam', 'fat-cat': 'slam', landlord: 'slam', whale: 'slam', 'zombie-company': 'slam',
};
export const wayOf = (draw: string | undefined): Way => WAY[draw ?? ''] ?? 'charge';

export const weightOf = (dealt: number, ends = false): Weight => (ends ? 3 : dealt >= 7 ? 2 : dealt >= 4 ? 1 : 0);

export interface Timing {
  /** It has drawn back; it is there; it lets go; it stands where it stood. In ms from the beginning. */
  wound: number;
  lands: number;
  holds: number;
  ms: number;
}
const WOUND = [115, 135, 165, 200], DRIVE = [95, 100, 110, 120], HOLD = [45, 60, 80], HOME = [230, 250, 270, 320];
const EASY = 500; // ms a beat has at the usual pace: with less, every part of the blow is shorter and none is left out
/** One that has breathed in while it waited has drawn back already. */
const POISED = 0.45;
/** To a banner it goes all the way across the street, stays in the cloth long enough to be seen there, and swings home on its string. */
const FAR = { drive: 1.7, hold: 1.7, home: 2 };
/** The blow that ends the match: whoever struck stays in the cloth for so long and nothing moves; then the banner falls, and he goes home (2026-12-24). In ms, at any pace. */
export const BREATH = 480;
/** What never sprang comes out of its envelope when the match is over: so long after the last board is there, for in the breath nothing moves and then all look at the banner. In ms, at any pace. */
export const OPENS_AFTER = 1000, OPENS_MS = 520;

export function timing(weight: Weight, beatMs: number, poised = false, far = false): Timing {
  const k = Math.max(0.5, Math.min(1.15, beatMs / EASY)), { drive, hold, home } = far ? FAR : { drive: 1, hold: 1, home: 1 };
  const wound = WOUND[weight] * k * (poised ? POISED : 1), lands = wound + DRIVE[weight] * drive * k, holds = lands + (weight === 3 ? BREATH : HOLD[weight] * hold * k);
  return { wound, lands, holds, ms: holds + HOME[weight] * home * k };
}

/** What a beat of kind `blow` is: how hard, and when it lands. Null for any other beat. */
export function blowOf(beat: Beat | null | undefined, beatMs: number): (Timing & { weight: Weight; dealt: number }) | null {
  if (beat?.kind !== 'blow') return null;
  const dealt = num(beat.dealt) ?? 0, weight = weightOf(dealt, beat.ends === true);
  return { dealt, weight, ...timing(weight, beatMs, beat.poised === true, beat.struck === 'you' || beat.struck === 'foe') };
}

/** A last loss without a blow, by a card, a bill or the Debt of who dies: so long after its beat has begun it falls, in ms. The banner is in the middle by then, with what is still on it, and what is
 *  owed has flown there (the 0 stood on it before anything had struck it, 2026-12-29). */
export const END_LANDS = 600;
/** When what a beat takes is taken: as its blow lands, or as what a Trader lets fly at them gets there. Null: at once. */
export const landsIn = (beat: Beat | null | undefined, beatMs: number): number | null => blowOf(beat, beatMs)?.lands ?? (beat?.ends === true && (beat.kind === 'bill' || beat.kind === 'capital') ? Math.min(END_LANDS, beatMs * 0.86) : beat?.kind === 'hurt' && beat.flies === true ? Math.min(260, beatMs * 0.62) : null);

/** The board itself holds back what such a beat takes until then (`useStruck`): its numbers do not wait a second time. */
export const holdsBack = ({ beat, beatMs }: { beat: Beat | null; beatMs: number }): boolean => landsIn(beat, beatMs) !== null;

/** One that bursts swells and trembles for so long first. */
export const SWELLS = 110;
/** Two who kill each other go in one bang. More go off like a string of firecrackers: so far apart, and closer where they are many, so that no string is longer
 *  than another; and then the slips of all of them have flown together and are at the banner. */
const PAIR = 70, APART = 200, STRING = 800, GATHER = 270;
export const apartOf = (n: number, pair = false): number => (n < 2 ? 0 : pair ? PAIR : Math.min(APART, STRING / (n - 1)));
export const stringMs = (n: number): number => SWELLS + (n - 1) * apartOf(n) + GATHER;
/** When each of those who burst in this beat goes off, in ms from its beginning: at a faster pace all of it is faster. */
export function bangsOf(beat: Beat | null | undefined, beatMs: number): number[] {
  const n = Array.isArray(beat?.burst) ? beat.burst.length : 0, pair = beat?.pair === true, k = n < 2 || pair ? 1 : Math.min(1, beatMs / stringMs(n));
  return Array.from({ length: n }, (_, i) => (SWELLS + i * apartOf(n, pair)) * k);
}

/** Who is sent back to a hand goes in the water: in the `wave` of somebody who comes down in it, one after another, or in what `rises` at his feet. In ms at the
 *  usual pace: the one who sends them is up, and down again in the water; from then on it takes them, closer together where they are many; and the last is well on his way. */
export type Water = 'wave' | 'rises';
export const HEAVES = 210, CRASHES = 320;
const TAKES = { wave: CRASHES + 50, rises: 300 }, EACH = 105, RUNS = 600, AWAY = 170, PAYS = 240;
const eachOf = (n: number): number => (n < 2 ? 0 : Math.min(EACH, RUNS / (n - 1)));
export const sentMs = (n: number, water: Water | undefined, owes: boolean): number => (water ? TAKES[water] : 60) + (n - 1) * eachOf(n) + (water ? (owes ? PAYS : water === 'wave' ? AWAY : 240) : owes ? 560 : 440);
/** How much faster than that all of it goes in this beat. */
export const hasteOf = (beat: Beat, beatMs: number): number => {
  const n = [beat.targets, beat.burst].reduce<number>((sum, ids) => sum + (Array.isArray(ids) ? ids.length : 0), 0);
  return Math.min(1, beatMs / sentMs(n, beat.water as Water | undefined, Array.isArray(beat.owes) && beat.owes.length > 0));
};
/** When each of those who go back in this beat is taken, in ms from its beginning: from the side on which the one who sends them stands. `at`: where somebody stands, from the left. */
export function takenAt(beat: Beat | null | undefined, beatMs: number, at: (id: string) => number): Map<string, number> {
  if (beat?.kind !== 'home') return new Map();
  const ids = [beat.targets, beat.burst].flatMap((all) => (Array.isArray(all) ? all as string[] : [])).sort((a, b) => at(a) - at(b)), water = beat.water as Water | undefined;
  if (typeof beat.sends === 'string' && ids.length > 1 && at(beat.sends) * 2 > at(ids[0]) + at(ids[ids.length - 1])) ids.reverse();
  const k = hasteOf(beat, beatMs);
  return new Map(ids.map((id, i) => [id, ((water ? TAKES[water] : 60) + i * eachOf(ids.length)) * k]));
}

/** What an order throws has got there after this long at the usual pace. */
export const FLIES_MS = 350;
/** The thumb of a Downgrade: it hangs over his head by then, and comes down on it. */
export const PRESSES_MS = 520;
/** All others are painted looking to the right. */
export const LOOKS_LEFT = /^(hedgehog|bear-cub)$/;

/** How long the page waits for one who is woken, and for one who is told that he may not block; the end of it goes on beside what comes next. */
export const WAKES_MS = 470, BARS_MS = 380;
/** So long the clock rings beside him. */
export const RINGS_MS = 420;
/** How long a Trader that comes is filled with air, by what it costs; and from when on it hangs there and may act, its way down with it. */
export const fillsMs = (cost: number): number => 430 + 60 * Math.min(7, cost);
export const comesMs = (cost: number): number => 300 + 0.62 * fillsMs(cost);

/** Whether a side is out by what it has lost. */
export const endsIt = (board: FinanceBoard, seat: 'you' | 'foe', lost: number): boolean => board[seat].capital - lost <= 0;

/** How far each draws back before it drives, in px, and how it stands then: `turn` against the way it goes. What it does in a blow in a tenth of a second it does slowly while it waits (`Breath.tsx`). */
export const DRAWN: Record<Way, { back: number; up: number; turn: number; wide: number; tall: number }> = {
  charge: { back: 46, up: -6, turn: -9, wide: 0.94, tall: 1.05 }, pounce: { back: 16, up: -18, turn: 0, wide: 1.12, tall: 0.78 }, dive: { back: 20, up: 74, turn: -12, wide: 1.12, tall: 1.12 },
  bite: { back: 34, up: 0, turn: 7, wide: 0.9, tall: 1.06 }, roll: { back: 40, up: 0, turn: -70, wide: 0.94, tall: 0.94 }, slam: { back: 12, up: 58, turn: -6, wide: 1.1, tall: 1.1 }, peck: { back: 24, up: 0, turn: -8, wide: 0.94, tall: 0.94 },
};

/** The way there and back for a target (x, y) pixels away. `lean`: to which side it strikes when it is there. `swings`: it comes home from so far that its string takes it past its place and back. */
export function path(way: Way, x: number, y: number, t: Timing, lean = Math.sign(x || 1), swings = false): Keyframe[] {
  const far = Math.hypot(x, y) || 1, ux = x / far, uy = y / far;
  const to = (k: number, dx = 0, dy = 0) => `${x * k + dx}px ${y * k + dy}px`;
  const wound = t.wound / t.ms, lands = t.lands / t.ms, holds = t.holds / t.ms, drive = lands - wound;
  const IN = 'cubic-bezier(.55,0,.95,.45)', OUT = 'cubic-bezier(.2,.7,.3,1)', SET = 'cubic-bezier(.3,.7,.4,1)';
  const rest: Keyframe = { translate: '0 0', rotate: '0deg', scale: '1' }, from = DRAWN[way];
  const drawn: Keyframe = { translate: `${-ux * from.back}px ${-uy * from.back - from.up}px`, rotate: `${from.turn * lean}deg`, scale: `${from.wide} ${from.tall}` };
  const at = (k: number) => holds + (1 - holds) * k;
  const home: Keyframe[] = swings ? [
    { translate: to(0.3, 0, 26), rotate: `${12 * lean}deg`, scale: '1', offset: at(0.32), easing: 'linear' }, { translate: `${-ux * 42}px ${-uy * 42 - 8}px`, rotate: `${-9 * lean}deg`, scale: '1', offset: at(0.6), easing: 'ease-in-out' },
    { translate: `${ux * 14}px ${uy * 14}px`, rotate: `${4 * lean}deg`, offset: at(0.82), easing: 'ease-in-out' },
  ] : [{ translate: `${-ux * 9}px ${-uy * 9}px`, rotate: `${-2 * lean}deg`, scale: '1', offset: at(0.72), easing: 'ease-in-out' }];
  /** Drawn back, on the way (only some), against it, and still against it: pressed flat. */
  const blow = (hit: Keyframe, flat: Keyframe, over?: Keyframe): Keyframe[] => [
    { ...rest, easing: OUT }, { ...drawn, offset: wound, easing: over ? 'ease-out' : IN }, ...(over ? [{ ...over, offset: wound + drive * 0.45, easing: IN }] : []),
    { ...hit, offset: lands, easing: 'ease-out' }, { ...hit, ...flat, offset: holds, easing: SET },
    ...home, rest,
  ];
  switch (way) {
    case 'charge': return blow({ translate: to(0.86), rotate: `${9 * lean}deg`, scale: '1.08' }, { translate: to(0.88), scale: '.94 1.1' });
    case 'pounce': return blow({ translate: to(0.9), rotate: `${11 * lean}deg`, scale: '1.04' }, { translate: to(0.9, 0, 8), scale: '1.1 .92' }, { translate: to(0.45, 0, -80), rotate: `${-10 * lean}deg`, scale: '.95 1.1' });
    case 'dive': return blow({ translate: to(0.9), rotate: `${17 * lean}deg`, scale: '1.02' }, { translate: to(0.92), scale: '.95 1.06' });
    case 'bite': return blow({ translate: to(0.86), rotate: `${-6 * lean}deg`, scale: '1.26 1.14' }, { translate: to(0.9), rotate: `${7 * lean}deg`, scale: '.94' });
    case 'roll': return blow({ translate: to(0.88), rotate: `${360 * lean}deg`, scale: '.96' }, { translate: to(0.9), rotate: `${368 * lean}deg`, scale: '1.04 .94' }).map((f, i, all) => (i < all.length - 1 - home.length ? f : { ...f, rotate: `${360 * lean + parseFloat(String(f.rotate))}deg` }));
    case 'slam': return blow({ translate: to(0.88), rotate: `${4 * lean}deg`, scale: '1.16 1.02' }, { translate: to(0.88, 0, 10), scale: '1.24 .8' }, { translate: to(0.6, 0, -110), rotate: `${-4 * lean}deg`, scale: '1.16' });
    case 'peck': return blow({ translate: to(0.88), rotate: `${9 * lean}deg`, scale: '1' }, { translate: to(0.8), rotate: `${-3 * lean}deg`, scale: '1' });
  }
}

/** What is hit gives way in the direction of the blow, and swings back on its rope. */
export function gives(x: number, y: number, dealt: number, t: Timing): { frames: Keyframe[]; ms: number } {
  const far = Math.hypot(x, y) || 1, ux = x / far, uy = y / far, lean = Math.sign(x || 1), hard = Math.min(1, 0.25 + dealt / 9), px = 16 + 46 * hard;
  const at = (k: number) => `${ux * px * k}px ${uy * px * k * 0.7}px`, hold = t.holds - t.lands, ms = hold + 420 + 200 * hard;
  return { ms, frames: [
    { translate: '0 0', rotate: '0deg', scale: '1' }, { translate: at(0.16), rotate: `${2 * lean}deg`, scale: '.9 1.07', offset: Math.min(0.2, 18 / ms) }, { translate: at(0.2), rotate: `${2 * lean}deg`, scale: '.88 1.08', offset: hold / ms, easing: 'cubic-bezier(.1,.8,.3,1)' },
    { translate: at(1), rotate: `${(6 + 12 * hard) * lean}deg`, scale: '1.05 .97', offset: (hold + 110) / ms, easing: 'ease-in-out' },
    { translate: at(-0.3), rotate: `${-(2 + 5 * hard) * lean}deg`, scale: '1', offset: (hold + 290) / ms, easing: 'ease-in-out' }, { translate: '0 0', rotate: '0deg', scale: '1' },
  ] };
}

/** When the hand last let go at the pump, where every stroke has been heard and seen already. */
export const pumped = { at: -Infinity };

/** What was let go last, and where its picture was: a card that is aimed at something stays in the hand, and goes from there. */
export const letGo: { draw: string; from?: DOMRect } = { draw: '' };
