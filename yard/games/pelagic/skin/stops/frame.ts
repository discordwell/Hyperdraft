/**
 * A stop's picture (client/stops.tsx): `w` by `h`, filling the page under the bar. A desk narrower than the picture loses its
 * sides, what matters standing between `left` and `right`; a phone held on its side its top and foot, but for `top` to `foot`.
 */
export const frame = { w: 1960, h: 1000, left: 290, right: 1670, top: 100, foot: 910 } as const
/**
 * A den's bed and its yard, from the bed's left to the last hoop's right with some water beside them: wider than `left` to
 * `right`, so a window too narrow for it shows the den a little smaller, and under it the ground its foot ends in, by act.
 */
export const den = { w: 1630, ground: { 1: '#214b3f', 2: '#261b45', 3: '#6c5f7d' } } as const
/** Where the things that lie in a place lie, as a part of its picture's height (`h`; less than 1000 on a phone, index.ts). */
export const crest = (h: number) => h < 1000 ? .4 : .62
/** The same where a hard hunt was won: lower, since who was beaten lies over them, on a bank further back (`bank`), and not behind. */
export const nearer = (h: number) => h < 1000 ? .47 : .68
export const bank = (h: number) => h < 1000 ? .27 : .425
/** On a phone, where the cards of an ordinary hunt stand between Maren and the one she beat: how far in from its edge each stands (of 700 high), and their bank. */
export const besides = { edge: 205, bank: .5 } as const
