// Where the whole of SCP-3125 hangs, and whether its own place is there now instead of the room (../gives-way.tsx says so,
// every frame): for its limbs to hang from (big/limb.ts), the wall to give way before (containment.ts), and everybody but him
// to be gone (theatre.tsx). One stage is drawn at a time. No three here.
//
// “It also isn't necessarily spiders; in the lore the whole of 3125 is kinda like a giant spider you're perceiving its limbs.
// So you're fighting parts of a giant spider the whole time.” (2026-12-25)

/** A place in the stage's own measure: five high, the stage's middle 0. */
export type Place = { readonly x: number; readonly y: number };
/** The middle of the tear its limbs come out of: in the air of the room, over the workbench and under the ceiling. */
export const THE_TEAR: Place = { x: 0, y: 1.2 };

/** How much of its own place is there, 0 the room to 1 all of it; how near it is (own-place.ts `PHOTOS`), which it is more as the fight goes on; how long this time of it has lasted, in ms; and which time it is. `lit`: whether what is behind the gap can be made out at all. */
export type There = { readonly level: number; readonly near: 0 | 1 | 2; readonly ms: number; readonly nth: number };
const ROOM: There = { level: 0, near: 0, ms: 0, nth: 0 };
let there: There = ROOM;
export const thereIs = (now: There | null): void => { there = now ?? ROOM; };
export const thereNow = (): There => there;

/** What the fight's page says of the room: whether he sees the whole of it (the second fight, until it is beaten), which of its two fights it is. */
export type Room3125 = { readonly seen: boolean; readonly again: boolean; /** Where the hatch is in the side wall, its middle and half its width and height: behind the computer, for Ruth to come in by. */ readonly hatch: { readonly x: number; readonly y: number; readonly w: number; readonly h: number } | null };
let room: Room3125 = { seen: false, again: false, hatch: null };
export const roomIs = (now: Room3125): void => { room = now; };
export const roomNow = (): Room3125 => room;

/** Where each limb hangs from, in the order they come, from the left of the room to its right, so that no arm crosses another: from the left of the tear to its right, and in its own place from over the picture, where nobody sees the end of it. */
const FROM: Readonly<Record<"gap" | 0 | 1 | 2, readonly (readonly [x: number, y: number])[]>> = {
  gap: [[-1.1, 1.2], [-0.55, 1.32], [0, 1.28], [0.55, 1.2], [1.1, 1.08]],
  0: [[-1.9, 3.5], [-1, 3.6], [0, 3.7], [1, 3.6], [1.9, 3.5]],
  1: [[-2.55, 3.5], [-1.35, 3.6], [0, 3.8], [1.35, 3.6], [2.55, 3.5]],
  2: [[-3.4, 3.5], [-1.7, 3.6], [0, 4.4], [1.7, 3.6], [3.4, 3.5]],
};
export const hangsFrom = (who: number): readonly [x: number, y: number] => FROM[there.level > 0.5 ? there.near : "gap"][who % 5]!;
/** Where the arm of the first fight's hand comes from: out of the tear, and in its own place from over the picture. */
export const handFrom = (): readonly [x: number, y: number] => (there.level > 0.5 ? [0.15, 3.9] : [0.1, 1.22]);

/** How far open the hatch in the side wall is, 0 to 1, that Ruth comes in by (ruth.ts), and the room it leads to is seen (containment.ts). */
let hatch = 0;
export const hatchIs = (open: number): void => { hatch = open; };
export const hatchNow = (): number => hatch;

/** Which of its two fights it is, for the sleeping computer (computer.ts); and whether the little window on it is in the corner of its screen this moment, for the page to hear. */
export const lastFight = (): 0 | 1 => (room.again ? 1 : 0);
let inCorner = false;
export const corners = (is: boolean): void => { inCorner = is; };
export const cornerNow = (): boolean => inCorner;
