/**
 * Where skaters hide things for each other along the road: a wall by the way (drawn by hide.ts), a cross sprayed on it (the map's sign of a
 * Stash), a loose plate lifted off, and the hole behind it with a lamp left burning. What lies in it is no part of the
 * picture: the page stands it there (stash.tsx), since it differs from stop to stop. The hole is told in shares of the
 * picture, so the page finds its floor at every size, and `sill` is how high the stone in front of it is; the middle of it holds at a phone's and at a small desk's crop.
 */
export const HIDE = { w: 1728, h: 890, hole: { left: .172, right: .828, top: .315, floor: .775 }, sill: .092 } as const;

