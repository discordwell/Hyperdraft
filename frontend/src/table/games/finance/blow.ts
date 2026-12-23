/** How an animal strikes, in numbers: it draws back, drives, holds against what it hits, and goes home. Everything that
 *  belongs to a blow (the light, the bits, what is lost, the sound) goes by `lands`. */
import type { Beat } from '../../types';
import { num, type FinanceBoard } from './types';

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
const WOUND = [115, 135, 165, 200], DRIVE = [95, 100, 110, 120], HOLD = [45, 60, 80, 120], HOME = [230, 250, 270, 320];
const EASY = 500; // ms a beat has at the usual pace: with less, every part of the blow is shorter and none is left out

export function timing(weight: Weight, beatMs: number): Timing {
  const k = Math.max(0.5, Math.min(1.15, beatMs / EASY));
  const wound = WOUND[weight] * k, lands = wound + DRIVE[weight] * k, holds = lands + HOLD[weight] * k;
  return { wound, lands, holds, ms: holds + HOME[weight] * k };
}

/** What a beat of kind `blow` is: how hard, and when it lands. Null for any other beat. */
export function blowOf(beat: Beat | null | undefined, beatMs: number): (Timing & { weight: Weight; dealt: number }) | null {
  if (beat?.kind !== 'blow') return null;
  const dealt = num(beat.dealt) ?? 0, weight = weightOf(dealt, beat.ends === true);
  return { dealt, weight, ...timing(weight, beatMs) };
}

/** When what a beat takes is taken: as its blow lands, or as what a Trader lets fly at them gets there. Null: at once. */
export const landsIn = (beat: Beat | null | undefined, beatMs: number): number | null => blowOf(beat, beatMs)?.lands ?? (beat?.kind === 'hurt' && beat.flies === true ? Math.min(260, beatMs * 0.62) : null);

/** What an order throws has got there after this long at the usual pace. */
export const FLIES_MS = 350;
/** How long a Trader that comes is filled with air, by what it costs; and from when on it hangs there and may act, its way down with it. */
export const fillsMs = (cost: number): number => 430 + 60 * Math.min(7, cost);
export const comesMs = (cost: number): number => 300 + 0.62 * fillsMs(cost);

/** Whether a side is out by what it has lost. */
export const endsIt = (board: FinanceBoard, seat: 'you' | 'foe', lost: number): boolean => board[seat].capital - lost <= 0;

/** The way there and back for a target (x, y) pixels away. `lean`: to which side it strikes when it is there. */
export function path(way: Way, x: number, y: number, t: Timing, lean = Math.sign(x || 1)): Keyframe[] {
  const far = Math.hypot(x, y) || 1, ux = x / far, uy = y / far;
  const to = (k: number, dx = 0, dy = 0) => `${x * k + dx}px ${y * k + dy}px`;
  const back = (px: number, dy = 0) => `${-ux * px}px ${-uy * px + dy}px`;
  const wound = t.wound / t.ms, lands = t.lands / t.ms, holds = t.holds / t.ms, drive = lands - wound;
  const IN = 'cubic-bezier(.55,0,.95,.45)', OUT = 'cubic-bezier(.2,.7,.3,1)', SET = 'cubic-bezier(.3,.7,.4,1)';
  const rest: Keyframe = { translate: '0 0', rotate: '0deg', scale: '1' };
  /** Drawn back, on the way (only some), against it, and still against it: pressed flat. */
  const blow = (drawn: Keyframe, hit: Keyframe, flat: Keyframe, over?: Keyframe): Keyframe[] => [
    { ...rest, easing: OUT }, { ...drawn, offset: wound, easing: over ? 'ease-out' : IN }, ...(over ? [{ ...over, offset: wound + drive * 0.45, easing: IN }] : []),
    { ...hit, offset: lands, easing: 'ease-out' }, { ...hit, ...flat, offset: holds, easing: SET },
    { translate: `${-ux * 9}px ${-uy * 9}px`, rotate: `${-2 * lean}deg`, scale: '1', offset: holds + (1 - holds) * 0.72, easing: 'ease-in-out' }, rest,
  ];
  switch (way) {
    case 'charge': return blow({ translate: back(46, 6), rotate: `${-9 * lean}deg`, scale: '.94 1.05' }, { translate: to(0.86), rotate: `${9 * lean}deg`, scale: '1.08' }, { translate: to(0.88), scale: '.94 1.1' });
    case 'pounce': return blow({ translate: back(16, 18), rotate: '0deg', scale: '1.12 .78' }, { translate: to(0.9), rotate: `${11 * lean}deg`, scale: '1.04' }, { translate: to(0.9, 0, 8), scale: '1.1 .92' }, { translate: to(0.45, 0, -80), rotate: `${-10 * lean}deg`, scale: '.95 1.1' });
    case 'dive': return blow({ translate: back(20, -74), rotate: `${-12 * lean}deg`, scale: '1.12' }, { translate: to(0.9), rotate: `${17 * lean}deg`, scale: '1.02' }, { translate: to(0.92), scale: '.95 1.06' });
    case 'bite': return blow({ translate: back(34), rotate: `${7 * lean}deg`, scale: '.9 1.06' }, { translate: to(0.86), rotate: `${-6 * lean}deg`, scale: '1.26 1.14' }, { translate: to(0.9), rotate: `${7 * lean}deg`, scale: '.94' });
    case 'roll': return blow({ translate: back(40), rotate: `${-70 * lean}deg`, scale: '.94' }, { translate: to(0.88), rotate: `${360 * lean}deg`, scale: '.96' }, { translate: to(0.9), rotate: `${368 * lean}deg`, scale: '1.04 .94' }).map((f, i, all) => (i < all.length - 2 ? f : { ...f, rotate: `${360 * lean}deg` }));
    case 'slam': return blow({ translate: back(12, -58), rotate: `${-6 * lean}deg`, scale: '1.1' }, { translate: to(0.88), rotate: `${4 * lean}deg`, scale: '1.16 1.02' }, { translate: to(0.88, 0, 10), scale: '1.24 .8' }, { translate: to(0.6, 0, -110), rotate: `${-4 * lean}deg`, scale: '1.16' });
    case 'peck': return blow({ translate: back(24), rotate: `${-8 * lean}deg`, scale: '.94' }, { translate: to(0.88), rotate: `${9 * lean}deg`, scale: '1' }, { translate: to(0.8), rotate: `${-3 * lean}deg`, scale: '1' });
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
