// Where the whole of SCP-3125 hangs, and whether its own place is there now instead of the room (../gives-way.tsx says so,
// every frame): for its limbs to hang from (big/limb.ts), the wall to give way before (containment.ts), and everybody but him
// to be gone (theatre.tsx). One stage is drawn at a time. No three here.
//
// “It also isn't necessarily spiders; in the lore the whole of 3125 is kinda like a giant spider you're perceiving its limbs.
// So you're fighting parts of a giant spider the whole time.” (2026-12-25)

/** Its eye in the stage's own measure (five high, the stage's middle 0), and how far from it its arms begin. */
export type Whole = { readonly x: number; readonly y: number; readonly r: number };
/** High in the dark behind the gap, where no lamp shows it. */
export const BEHIND_THE_GAP: Whole = { x: 0, y: 1.3, r: 1.2 };
/** In its own place: far off, near, and at the glass. It comes nearer as the fight goes on. */
export const NEARER: readonly Whole[] = [{ x: 0, y: 1.15, r: 1.21 }, { x: 0, y: 0.85, r: 2.7 }, { x: 0, y: 0.75, r: 3.8 }];

/** How much of its own place is there, 0 the room to 1 all of it; how near it is (`NEARER`); how long this time of it has lasted, in ms; and which time it is. `lit`: whether what is behind the gap can be made out at all. */
export type There = { readonly level: number; readonly near: 0 | 1 | 2; readonly ms: number; readonly nth: number };
const ROOM: There = { level: 0, near: 0, ms: 0, nth: 0 };
let there: There = ROOM;
export const thereIs = (now: There | null): void => { there = now ?? ROOM; };
export const thereNow = (): There => there;

/** What the fight's page says of the room: whether he sees the whole of it (the second fight, until it is beaten), which of its two fights it is, and where his head is, in the stage's own measure. */
export type Room3125 = { readonly seen: boolean; readonly again: boolean; readonly him: { readonly x: number; readonly y: number; readonly h: number }; /** Where the hatch is in the side wall, its middle and half its width and height: behind the computer, for Ruth to come in by. */ readonly hatch: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null };
let room: Room3125 = { seen: false, again: false, him: { x: -4.6, y: 0.4, h: 2.6 }, hatch: null };
export const roomIs = (now: Room3125): void => { room = now; };
export const roomNow = (): Room3125 => room;

/** Where each limb hangs from, in the order they come, from the left of the room to its right, so that no arm crosses another: round the middle of it, and where it is so near that its lower corners are under the floor, from its upper edge. */
const FROM: Readonly<Record<"gap" | 0 | 1 | 2, readonly (readonly [x: number, y: number])[]>> = {
  gap: [[-0.7, 0.5], [-0.95, 1.6], [0, 2.4], [0.95, 1.6], [0.7, 0.5]],
  0: [[-0.72, 0.2], [-1.1, 1.5], [0, 2.32], [1.1, 1.5], [0.72, 0.2]],
  1: [[-2.55, 1.7], [-1.35, 2.7], [0, 3.6], [1.35, 2.7], [2.55, 1.7]],
  2: [[-3.4, 1.9], [-1.7, 3.2], [0, 4.4], [1.7, 3.2], [3.4, 1.9]],
};
export const hangsFrom = (who: number): readonly [x: number, y: number] => FROM[there.level > 0.5 ? there.near : "gap"][who % 5]!;
/** Where the arm of the first fight's hand goes out of the picture: past its top, through the open ceiling. */
export const OUT_OF_SIGHT: readonly [x: number, y: number] = [0.15, 3.9];

/** How far open the hatch in the side wall is, 0 to 1, that Ruth comes in by (ruth.ts), and the room it leads to is seen (containment.ts). */
let hatch = 0;
export const hatchIs = (open: number): void => { hatch = open; };
export const hatchNow = (): number => hatch;

/** Which of its two fights it is, for the sleeping computer (computer.ts); and whether the little window on it is in the corner of its screen this moment, for the page to hear. */
export const lastFight = (): 0 | 1 => (room.again ? 1 : 0);
let inCorner = false;
export const corners = (is: boolean): void => { inCorner = is; };
export const cornerNow = (): boolean => inCorner;
