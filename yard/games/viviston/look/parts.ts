// The finds that are painted in her hand, hand and thing in one picture, and which find each stands for: by what it does. A find that is not here is held as it was, between the two layers of a hand (`holds.ts`).
// In dots of the picture. `wrist`: where its forearm goes over into the arm, and `half` as wide as it is there; `pinch`: the middle of the thing.
import type { Painted } from '../client/hold-hand.ts';
import { url } from './art.ts';

const PARTS: Readonly<Record<string, Painted & { readonly picture: string }>> = {
  coatHooks: { picture: 'part-hook', w: 249, h: 620, wrist: { x: 172, y: 577 }, half: 53, pinch: { x: 131, y: 146 } },
  readingLamp: { picture: 'part-magnet', w: 333, h: 620, wrist: { x: 219, y: 577 }, half: 83, pinch: { x: 152, y: 160 } },
  frontDoor: { picture: 'part-ram-plate', w: 366, h: 620, wrist: { x: 221, y: 577 }, half: 70, pinch: { x: 181, y: 206 } },
  sorryGun: { picture: 'part-rib-hammer', w: 292, h: 620, wrist: { x: 200, y: 577 }, half: 76, pinch: { x: 133, y: 156 } },
  jackInTheBox: { picture: 'part-ring', w: 369, h: 620, wrist: { x: 188, y: 577 }, half: 70, pinch: { x: 196, y: 142 } },
  goodBoots: { picture: 'part-engine', w: 331, h: 620, wrist: { x: 231, y: 577 }, half: 73, pinch: { x: 167, y: 172 } },
};
/** The hand that has this find, and its picture; null: it has none of its own yet. */
export function partIn(find: string): { readonly hand: Painted; readonly src: string } | null { const p = PARTS[find]; return p === undefined ? null : { hand: p, src: url(p.picture) }; }
