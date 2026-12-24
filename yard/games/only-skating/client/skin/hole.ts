/**
 * The places by the road where she takes something that stands there, each one picture (hide.ts) with one lamp left
 * burning in it, and what a page needs to know of it: the picture's own size, the room in it as shares of that, and
 * the line its things stand on or hang down to. What is in it is no part of the picture: the page puts it there
 * (standing.tsx), since it differs from stop to stop.
 */
export type Frame = {
  readonly w: number;
  readonly h: number;
  /** The room: its sides, its top, and the ledge under it. */
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly ledge: number;
  /** Its middle, where a window narrower than the picture looks. */
  readonly mid: number;
};
/** A place drawn with nothing in it (hide.ts), by its picture's name. */
export type PlaceFrame = Frame & { readonly key: 'hide' | 'rest' };
const SIZE = { w: 1728, h: 934 } as const;
/** A Stash: a hole in a wall behind a loose plate, where skaters hide things for each other. Things stand on its ledge. */
export const HIDE: PlaceFrame = { key: 'hide', ...SIZE, left: .165, right: .785, top: .22, ledge: .74, mid: .525 };
/** A Rest: a dry drain under the road. Things hang in it from a pipe across its mouth, and the ledge is where they end. */
export const REST: PlaceFrame = { key: 'rest', ...SIZE, left: .1, right: .9, top: .14, ledge: .625, mid: .5 };
/** The pump room, whose picture is a scene's with her and two others in it: things hang from the pipe on the bare wall between Wheels and Nibs, down to her hair. */
export const PUMP: Frame = { w: 1600, h: 900, left: .37, right: .6, top: .09, ledge: .285, mid: .5 };
