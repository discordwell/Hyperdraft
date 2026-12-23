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
type Painting = {
  /** Its name in `art/`, and how many dots it has. */ readonly file: string; readonly size: readonly [w: number, h: number];
  readonly over: Over; readonly round: Round;
  /** What no word and no container may lie over. */ readonly clear: Piece;
  /** The terratos: they hold on to a hand and never stand in it (asked for so, 2026-12-23). */ readonly holds?: true;
};
/** Somebody cut free of the ground. `body`: what room is made for, if that is not all of them; the rest of them reaches out over the page. */
export type Free = Painting & { readonly is: 'free'; readonly body?: Piece; readonly ends?: never };
/** Somebody in their place, painted to all four edges. Mostly it `ends` in the dark, and goes on in the dark of the page; one that is light to its edge is a picture with edges of its own. */
export type Place = Painting & { readonly is: 'place'; readonly ends: 'dark' | 'light'; /** Of a scene: all that has to be seen of it, so that no word lies there and no cut goes through it. */ readonly body?: Piece };
export type Shot = Free | Place;

/** A bust as the first of them are painted: nothing lies over the face. */
const bust = (id: string, w: number, over: Over, [x, y, wide]: Round): Shot => ({ is: 'free', file: `face-${id}`, size: [w, 900], over, round: [x, y, wide], clear: [x - wide * 0.4, y - wide * 0.5, wide * 0.8, wide] });
const BUSTS: Readonly<Record<string, Shot>> = {
  esperanza: bust('esperanza', 565, 'below', [0.488, 0.265, 0.54]), pim: bust('pim', 1044, 'below', [0.496, 0.225, 0.48]), ulla: bust('ulla', 1243, 'below', [0.506, 0.245, 0.34]),
  tam: bust('tam', 676, 'below', [0.484, 0.34, 0.62]), abernathys: bust('abernathys', 1374, 'below left right', [0.468, 0.15, 0.3]), lunt: bust('lunt', 696, 'below left right', [0.503, 0.293, 0.6]),
  ngaire: bust('ngaire', 791, 'below', [0.412, 0.195, 0.44]), agnieszka: bust('agnieszka', 729, 'below left right', [0.515, 0.307, 0.61]), petty: bust('petty', 680, 'below', [0.517, 0.27, 0.52]),
  lucian: bust('lucian', 671, 'below left right', [0.546, 0.262, 0.54]), usher: bust('usher', 700, 'below left right', [0.488, 0.185, 0.4]), fatoumata: bust('fatoumata', 617, 'below', [0.494, 0.4, 0.46]),
  sunny: bust('sunny', 617, 'below left right', [0.542, 0.7, 0.54]), wiebke: bust('wiebke', 660, 'below left right', [0.491, 0.27, 0.54]), junho: bust('junho', 563, 'none', [0.49, 0.2, 0.38]), szabo: bust('szabo', 746, 'below', [0.5, 0.19, 0.42]),
  warden: { is: 'free', file: 'face-warden', size: [1300, 900], over: 'none', holds: true, round: [0.51, 0.175, 0.22], clear: [0.36, 0.08, 0.28, 0.2] },
};
/** Two paintings of one person: as they are `met`, at a dock and as they come aboard, and as they are seen `again`, on her own page and everywhere after. Of whoever has one it is both (asked for so, 2026-12-23). */
export type Shots = { readonly met: Shot; readonly again: Shot };
export type When = keyof Shots;
export const shotOf = (id: string, when: When = 'met'): Shot | null => (SHOTS as Readonly<Record<string, Shots>>)[id]?.[when] ?? BUSTS[id] ?? null;
/** Their painting and the round window over it, wherever they are small: they are aboard then. */
export function paintedFace(id: string): { readonly src: string; readonly head: Round } | null { const shot = shotOf(id, 'again'); return shot === null ? null : { src: url(shot.file), head: shot.round }; }
