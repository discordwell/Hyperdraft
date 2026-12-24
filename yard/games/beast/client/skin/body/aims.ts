// What his face goes by that no act of his says (faces.ts), told by the page: whom the player's card is over now, so his
// eyes go there; that something has burst or come in, so his mouth is an oh; and that a door paid much, so he winks into the
// camera, once. One stage is drawn at a time, and it asks for these (theatre.tsx). No three here.

/** A place of the room from where he stands, in his heights: across, and up from the floor. */
export type Place = { readonly across: number; readonly up: number };

let over: string | null = null;
/** The figure the card in the air goes to where the pointer is now, or null. */
export function aimsAt(who: string | null): void { over = who; }
export const aimed = (): string | null => over;

/** Something has burst or come in: which figure, and when, on the page's own clock in ms. */
let start: { readonly who: string | null; readonly at: number } | null = null;
export function startles(now: number, who: string | null = null): void { start = { who, at: now }; }
export const startled = (): typeof start => start;

/** A door paid so much that he winks: when he does, on the same clock. */
let wink: number | null = null;
export function winksAt(when: number): void { wink = when; }
export const winks = (): number | null => wink;

/** How long ago that was, in seconds; null before it, and for none. */
export const since = (at: number | null, now: number): number | null => (at === null || now < at ? null : (now - at) / 1000);
