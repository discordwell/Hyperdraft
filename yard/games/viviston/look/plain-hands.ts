// A plain hand of hers in all that it does, by its picture: said apart from what draws it (`high-arms.ts`), for what a page needs is asked for before that is here (`needs.ts`).
import { newBody } from './dress.ts';

/** The bare hands, their forearm coming from the left. `wrist` is where the picture begins, `whole` where it is wholly there: at both the column, the middle and half the width of the forearm. `palm`: the middle of the palm. `wide`: how wide it is over the knuckles as seen straight on them; all of them are drawn so that this is the same (asked for so, 2026-12-23). `hand`: from this column on it is a hand; before that its forearm is drawn in, to be as slender as the arm. */
const PLUM = {
  /* without the veins of the painted ones, for at this size they are noise (`body/calm.py`). Round a hull */ 'bare-grip': { wrist: [127, 187.5, 71.5], whole: [165, 196, 75.5], palm: [300, 230], wide: 225, hand: 240 },
  /* it hangs over a thing from above, the fingers before it */ 'hand-hold': { wrist: [156, 104.5, 52.5], whole: [190, 110, 53.5], palm: [351, 139], wide: 194, hand: 300 },
  /* straight on from its arm, open and at ease: it hangs */ 'hand-rest': { wrist: [26, 224, 57], whole: [74, 227.5, 54.5], palm: [300, 236], wide: 205, hand: 150 },
  /* it strikes */ 'bare-fist': { wrist: [74, 159.5, 72.5], whole: [108, 165.4, 74], palm: [286, 204], wide: 235, hand: 240 }, 'bare-open': { wrist: [41, 253, 56], whole: [89, 257.5, 53.5], palm: [270, 260], wide: 187, hand: 150 }, 'hand-lies': { wrist: [105, 167, 53], whole: [153, 159.5, 58.5], palm: [240, 170], wide: 185, hand: 175 },
  /* it has nothing to do */ 'hand-hang': { wrist: [6, 75.5, 57], whole: [50, 73.5, 53.5], palm: [222, 138], wide: 163, hand: 135 }, /* and with no strength left, grey already */ 'hand-tired': { wrist: [6, 75.5, 58.5], whole: [50, 76.5, 60.5], palm: [250, 130], wide: 163, hand: 135 },
} as const;
type Name = keyof typeof PLUM;
type Row = { readonly wrist: readonly [number, number, number]; readonly whole: readonly [number, number, number]; readonly palm: readonly [number, number]; readonly wide: number; readonly hand: number; readonly ink?: true };
/** The same in ink (`body/hands.py`), from the wrist on; its middle is always here. One picture does for all in which she is open. */
const inked = (palm: number): Row => ({ wrist: [0, 270, 60], whole: [6, 270, 60], palm: [palm, 270], wide: 236, hand: 0, ink: true });
const INK: Readonly<Record<Name, Row & { readonly picture: string }>> = {
  /* what it goes round lies from the roots of its fingers to where they bend away under it */ 'bare-grip': { ...inked(258), picture: 'ink-plain-grip' }, 'hand-hold': { ...inked(176), picture: 'ink-plain-hold' }, 'hand-rest': { ...inked(190), picture: 'ink-plain-bare' }, 'bare-fist': { ...inked(150), picture: 'ink-plain-fist' },
  'bare-open': { ...inked(190), picture: 'ink-plain-bare' }, 'hand-lies': { ...inked(170), picture: 'ink-plain-bare' }, 'hand-hang': { ...inked(190), picture: 'ink-plain-bare' }, 'hand-tired': { ...inked(180), picture: 'ink-plain-tired' },
};
export const HANDS: Readonly<Record<Name, Row>> = newBody ? INK : PLUM;
/** The hands whose thumb is a picture of its own, and that. */
export const THUMBS: Readonly<Partial<Record<Name, string>>> = newBody ? { 'hand-hold': 'ink-plain-hold-thumb' } : { 'bare-grip': 'bare-thumb', 'hand-hold': 'hold-thumb' };
/** The picture of this hand. */
export const fileOf = (hand: Name): string => (newBody ? `grip-${INK[hand].picture}` : hand);
/** The pictures of a plain hand of hers, in all that it does. */
export const handNames = (): readonly string[] => [...new Set([...(Object.keys(HANDS) as Name[]).map(fileOf), ...Object.values(THUMBS).map((n) => (newBody ? `grip-${n}` : n))])];
