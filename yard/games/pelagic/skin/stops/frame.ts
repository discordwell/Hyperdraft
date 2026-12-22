/**
 * A stop's picture (client/stops.tsx): `w` by `h`, filling the page under the bar. A desk narrower than the picture loses its
 * sides, what matters standing between `left` and `right`; a phone held on its side its top and foot, but for `top` to `foot`.
 */
export const frame = { w: 1960, h: 1000, left: 290, right: 1670, top: 100, foot: 910 } as const
/** Where the things that lie in a place lie, as a part of its picture's height (`h`; less than 1000 on a phone, index.ts). */
export const crest = (h: number) => h < 1000 ? .4 : .62
