// The people who are painted for this look. Each painting is large, and it says how it is shown: the place gives way to it, never the other way round.
// It is what is seen as they come aboard and, smaller, at a dock; a second one, where there is one, on her own page. Whoever has none yet keeps the picture they have (asked for so, 2026-12-23).
import { url } from './art.ts';
import { SHOTS } from './shots.ts';

/** A round window over the painting: its middle from the left and from the top, and how wide it is; all in widths of the painting. Mostly a face, but any detail that says who it is. */
export type Round = readonly [x: number, y: number, wide: number];
/** A piece of the painting, from its upper left corner; all in widths of the painting. */
export type Piece = readonly [x: number, y: number, wide: number, high: number];
type With<Edge extends string, More extends string> = More | (More extends '' ? Edge : `${Edge} ${More}`);
/** The edges of the painting that the figure goes over: there it stands at that edge of the page, or on the ground. Whoever goes over both sides has the page to themselves, or goes out into the dark there. */
export type Over = 'none' | Exclude<With<'above', With<'below', With<'left', With<'right', ''>>>>, ''>;
/** Somebody in a picture painted to all four edges, each in a manner of its own. It is shown as it is and ends where it ends: no page lays a tint, a ground, a frame or a soft edge on it (asked for so, 2026-12-23). */
export type Shot = {
  /** Its name in `art/`, and how many dots it has. */ readonly file: string; readonly size: readonly [w: number, h: number];
  readonly over: Over; readonly round: Round;
  /** What no word and no container may lie over. */ readonly clear: Piece;
  /** All that has to be seen of it, so that no cut goes through it. */ readonly body?: Piece;
  /** It is the picture of an object: nothing is ever cut off it, and it has a little black round it. */ readonly whole?: true;
};

/** Two paintings of one person: as they are `met`, at a dock and as they come aboard, and as they are seen `again`, on her own page and everywhere after. Of whoever has one it is both (asked for so, 2026-12-23). */
export type Shots = { readonly met: Shot; readonly again: Shot };
export type When = keyof Shots;
export const shotOf = (id: string, when: When = 'met'): Shot | null => (SHOTS as Readonly<Record<string, Shots>>)[id]?.[when] ?? null;
/** Their painting and the round window over it, wherever they are small: they are aboard then. */
export function paintedFace(id: string): { readonly src: string; readonly head: Round } | null { const shot = shotOf(id, 'again'); return shot === null ? null : { src: url(shot.file), head: shot.round }; }
