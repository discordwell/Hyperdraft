// Somebody, large, as their painting wants to be shown (people.ts): they rise out of what is under them, hang down from the upper edge of the page, lean in from its side, float free,
// or are in a picture of their own, and that ends where it ends. The room for them is as wide as that takes (asked for so, 2026-12-23).
import type { CSSProperties, ReactNode } from 'react';
import { painted } from '../client/art.ts';
import { HEADS } from '../client/heads.ts';
import { url } from './art.ts';
import type { Piece, Shot } from './people.ts';
import { shotOf } from './people.ts';

/** A rectangle in a room: from its left edge, and from its foot up to its lower edge. */
export type Lies = { readonly x: number; readonly up: number; readonly w: number; readonly h: number };
/** How somebody stands in a room of their own width: where the whole painting lies. What goes under the ground of the room is not seen, and of a picture with edges of its own not what goes up behind the bar (`cut`). */
export type Stands = { readonly wide: number; readonly pic: Lies; readonly cut: number; /** They come in over this side of the page, so they stand first or last. */ readonly end: 'first' | 'last' | null };
/** The room there is: so high, so far on from there to the upper edge of the page, of which the bar takes so much, and no wider than this. */
export type Room = { readonly high: number; readonly above: number; readonly bar: number; readonly most: number };

/** The edges the figure goes over, one by one. */
export const over = (shot: Shot, edge: 'above' | 'below' | 'left' | 'right'): boolean => shot.over.split(' ').includes(edge);
/** Over both sides: neither side of the page is theirs. */
export const broad = (shot: Shot): boolean => over(shot, 'left') && over(shot, 'right');
/** They come down from the upper edge of the page. */
export const hangs = (shot: Shot): boolean => over(shot, 'above') && !over(shot, 'below');
export function standsAt(shot: Shot, { high, above, bar, most }: Room): Stands {
  const [w, h] = shot.size, tall = h / w, first = !broad(shot) && over(shot, 'left'), last = !broad(shot) && over(shot, 'right'), down = hangs(shot), all = high + above, end = first ? 'first' : last ? 'last' : null;
  if (shot.is === 'place') {
    // Under the bar, and as large as what has to be seen of it has room; an object whole, with a little black round it.
    const roof = all - bar, [, cy, , ch] = shot.whole === true ? [0, 0, 1, tall] : (shot.body ?? shot.clear), k = Math.min(most, ((shot.whole === true ? 0.92 : 0.98) * roof) / ch), pic = { w: k, h: k * tall };
    // What must be seen of them stands in the middle; there is no gap over them and none under them.
    const up = shot.whole === true ? (roof - pic.h) / 2 : down ? roof - pic.h : Math.min(0, Math.max(roof - pic.h, 0.5 * high - (tall - cy - ch / 2) * k));
    return { wide: k, pic: { x: 0, up, ...pic }, cut: Math.max(0, up + pic.h - roof), end };
  }
  // From the upper edge of the page they come down nearly to the ground; whoever floats touches nothing.
  const body: Piece = shot.body ?? [0, 0, 1, tall], sits = over(shot, 'below'), k = Math.min((down ? all - 0.1 * high : sits ? high : 0.94 * high) / body[3], most / body[2]), pic = { w: k, h: k * tall };
  return { wide: body[2] * k, pic: { x: -body[0] * k, up: down ? all - pic.h : sits ? 0 : (high - body[3] * k) / 2 - (tall - body[1] - body[3]) * k, ...pic }, cut: 0, end };
}
/** What stands beside them on the ground, `w` wide, and never before them (asked for so, 2026-12-23): on the side that is not the edge of the page. `x`: where that is, `from`: where their own room begins. */
export function beside({ wide, end }: Stands, w: number): { readonly x: number; readonly from: number; readonly wide: number } { const all = wide + 6 + w; return end === 'last' ? { x: 0, from: w + 6, wide: all } : { x: wide + 6, from: 0, wide: all }; }

/** The painting itself. */
export const Painting = ({ id, shot, style }: { readonly id: string; readonly shot: Shot; readonly style?: CSSProperties }): ReactNode => <img src={url(shot.file)} alt="" draggable={false} decoding="sync" data-who={id} style={style} {...(shot.is === 'place' ? { 'data-place': '' } : { ...(broad(shot) ? { 'data-broad': '' } : {}), ...(shot.over === 'none' ? { 'data-floats': '' } : {}) })} />;
/** Somebody cut free of their ground goes out into the dark where the figure ends, away from that edge of the page. */
export function faded(shot: Shot): string | undefined {
  const to = { above: 'to bottom', below: 'to top', left: 'to right', right: 'to left' } as const, all = shot.is === 'place' ? [] : (['above', 'below', 'left', 'right'] as const).filter((e) => over(shot, e)).map((e) => `linear-gradient(${to[e]}, transparent, #000 16%)`);
  return all.length === 0 ? undefined : all.join(', ');
}
/** Whoever is not painted for this look is shown as a bust out of their old picture. */
const OLD = 0.82;
export function roomFor(id: string, room: Room): Stands {
  const shot = shotOf(id); if (shot !== null) return standsAt(shot, room);
  const w = OLD * room.high; return { wide: w, pic: { x: 0, up: 0, w, h: room.high }, cut: 0, end: null };
}
/** The old picture of somebody, their head as large as those of the new ones, in a room `w` by `h`. */
export function OldBust({ id, w, h }: { readonly id: string; readonly w: number; readonly h: number }) {
  const src = painted(`whole/${id}`), [x, y, wide] = HEADS[id] ?? [0.5, 0.2, 0.5], scale = (0.44 * h) / wide;
  return src === null ? null : <span className="lk-bust"><img src={src} alt="" draggable={false} style={{ width: scale, left: w / 2 - x * scale, top: 0.33 * h - y * scale * 1.35 } as CSSProperties} /></span>;
}
