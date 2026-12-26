// An arm of a kind of its own, after a great ship is broken: twice as strong as the others, and always at what it does (asked for so, 2026-12-23). `content/arms.ts` says what that is.
import type { Painted } from '../client/hold-hand.ts';
import { url } from './art.ts';
import type { InHand } from './hands.tsx';
import { EMPTY } from './holds.ts';

/** What each does with nobody in it: a fist that closes once more, a hand that lies round something, one that has a container up. */
export type Deed = 'squeezes' | 'closes' | 'lifts' | 'open';
const DEEDS: Readonly<Record<string, Deed>> = { nightWatch: 'squeezes', shyOne: 'closes', davit: 'closes', crane: 'lifts', backDoor: 'open', redArm: 'open' };
export const deedOf = (kind: string): Deed => DEEDS[kind] ?? 'open';
/** Its hand with what it has, upright, in one picture; null: it hangs down, and what it has hangs from it. */
export function handAt(deed: Deed): NonNullable<InHand['whole']> | null { return deed === 'lifts' ? null : deed === 'open' ? EMPTY : { hand: GREAT[deed], src: url(`great-${deed}`) }; }
const GREAT = { squeezes: { w: 865, h: 555, wrist: { x: 417, y: 503 }, half: 73, pinch: { x: 468, y: 193 } }, closes: { w: 592, h: 529, wrist: { x: 238, y: 487 }, half: 73, pinch: { x: 296, y: 202 } } } as const satisfies Readonly<Record<string, Painted>>;
